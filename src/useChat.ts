import { useCallback, useRef, useState } from "react";
import {
  askConversation,
  createConversation,
  deleteConversation,
  fetchChatModels,
  fetchConversation,
  fetchConversations,
  suggestQuestions,
  updateConversation,
} from "./api";
import { errorMessage } from "./errors";
import type { ChatMessage, ChatModel, ChatSettings, Conversation } from "./types";

/** The open chat. A null id is a draft: it is created on the server with its first message. */
export type ChatThread = Omit<Conversation, "id"> & { id: string | null };

const draft = (settings: Partial<ChatSettings> = {}): ChatThread => ({
  id: null,
  title: "New chat",
  mode: "LIBRARY",
  style: "NORMAL",
  modelKey: null,
  contentIds: [],
  relativeTime: "",
  ...settings,
});

/** One open conversation, shared by the chat page and the item page. */
export function useChat(onQuotaUsed: () => Promise<void>, onCreated: (id: string) => void) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [models, setModels] = useState<ChatModel[]>([]);
  const [thread, setThread] = useState<ChatThread>(draft);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasEarlier, setHasEarlier] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** The model the open chat uses. */
  const model =
    models.find((m) => m.key === thread.modelKey) ??
    models.find((m) => m.defaultFor.includes(thread.mode));

  const threadRef = useRef<ChatThread>(thread);
  // Goes up whenever another chat is opened, so late answers for the old one are ignored.
  const visit = useRef(0);

  const show = useCallback((next: ChatThread) => {
    threadRef.current = next;
    setThread(next);
  }, []);

  const open = useCallback(
    (next: ChatThread) => {
      visit.current += 1;
      show(next);
      setMessages([]);
      setHasEarlier(false);
      setSuggestions([]);
      setLoading(false);
      setSending(false);
      setSuggesting(false);
      setError(null);
      return visit.current;
    },
    [show]
  );

  const remember = (c: Conversation) =>
    setConversations((prev) => [c, ...prev.filter((it) => it.id !== c.id)]);

  const refreshList = useCallback(async () => {
    try {
      const [list, available] = await Promise.all([fetchConversations(), fetchChatModels()]);
      setConversations(list);
      setModels(available);
    } catch (err) {
      setError(errorMessage(err, "Couldn't load your chats."));
    }
  }, []);

  const openDraft = useCallback(
    (settings?: Partial<ChatSettings>) => {
      open(draft(settings));
    },
    [open]
  );

  /** Returns whether the chat is now open. */
  const openConversation = useCallback(
    async (id: string, fallback?: Partial<ChatSettings>): Promise<boolean> => {
      if (threadRef.current.id === id) return true;
      const mine = open(draft(fallback));
      setLoading(true);
      try {
        const res = await fetchConversation(id);
        if (visit.current !== mine) return false;
        show(res.conversation);
        setMessages(res.messages);
        setHasEarlier(res.hasEarlier);
        return true;
      } catch (err) {
        if (visit.current === mine) setError(errorMessage(err, "Couldn't open this chat."));
        return false;
      } finally {
        if (visit.current === mine) setLoading(false);
      }
    },
    [open, show]
  );

  /** Reopens the latest chat about just this item, or starts one. */
  const openForItem = useCallback(
    async (itemId: string) => {
      const mine = open(draft({ contentIds: [itemId] }));
      setLoading(true);
      try {
        const [found] = await fetchConversations(itemId);
        if (visit.current !== mine) return;
        if (found) await openConversation(found.id, { contentIds: [itemId] });
      } catch (err) {
        if (visit.current === mine) setError(errorMessage(err, "Couldn't load this item's chat."));
      } finally {
        if (visit.current === mine) setLoading(false);
      }
    },
    [open, openConversation]
  );

  const loadEarlier = async () => {
    const { id } = threadRef.current;
    if (!id || messages.length === 0) return;
    const mine = visit.current;
    const oldest = messages[0].id;
    setLoading(true);
    try {
      const res = await fetchConversation(id, oldest);
      if (visit.current !== mine) return;
      // A double click asks for the same page twice; add it once.
      setMessages((prev) => (prev[0]?.id === oldest ? [...res.messages, ...prev] : prev));
      setHasEarlier(res.hasEarlier);
    } catch (err) {
      if (visit.current === mine) setError(errorMessage(err, "Couldn't load earlier messages."));
    } finally {
      if (visit.current === mine) setLoading(false);
    }
  };

  const ensureCreated = async (mine: number): Promise<string> => {
    const current = threadRef.current;
    if (current.id) return current.id;
    const created = await createConversation(current);
    remember(created);
    if (visit.current === mine) {
      show(created);
      onCreated(created.id);
    }
    return created.id;
  };

  /** Returns whether the question was answered. */
  const send = async (question: string): Promise<boolean> => {
    const mine = visit.current;
    const pending: ChatMessage = {
      id: `temp_${Date.now()}`,
      role: "user",
      content: question,
      createdAt: new Date().toISOString(),
    };
    setError(null);
    setSending(true);
    setMessages((prev) => [...prev, pending]);
    try {
      const id = await ensureCreated(mine);
      const res = await askConversation(id, question);
      remember(res.conversation);
      if (visit.current === mine) {
        show(res.conversation);
        setSuggestions([]);
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== pending.id),
          res.userMessage,
          res.assistantMessage,
        ]);
      }
      return true;
    } catch (err) {
      if (visit.current === mine) {
        setMessages((prev) => prev.filter((m) => m.id !== pending.id));
        setError(errorMessage(err, "Could not reach Recallr assistant."));
      }
      return false;
    } finally {
      if (visit.current === mine) setSending(false);
      // A failed answer can use up a question too.
      void onQuotaUsed();
    }
  };

  const suggest = async () => {
    const mine = visit.current;
    setError(null);
    setSuggesting(true);
    try {
      const id = await ensureCreated(mine);
      const questions = await suggestQuestions(id);
      if (visit.current === mine) setSuggestions(questions);
    } catch (err) {
      if (visit.current === mine) setError(errorMessage(err, "Couldn't suggest questions."));
    } finally {
      if (visit.current === mine) setSuggesting(false);
      void onQuotaUsed();
    }
  };

  const changeSettings = async (patch: Partial<ChatSettings>) => {
    const before = threadRef.current;
    const mine = visit.current;
    setError(null);
    show({ ...before, ...patch });
    if (!before.id) return;
    try {
      const saved = await updateConversation(before.id, patch);
      setConversations((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
      if (visit.current === mine) show(saved);
    } catch (err) {
      if (visit.current !== mine) return;
      show(before);
      setError(errorMessage(err, "Couldn't change this chat."));
    }
  };

  const rename = async (id: string, title: string) => {
    try {
      const saved = await updateConversation(id, { title });
      setConversations((prev) => prev.map((c) => (c.id === id ? saved : c)));
      if (threadRef.current.id === id) show(saved);
    } catch (err) {
      setError(errorMessage(err, "Couldn't rename this chat."));
    }
  };

  const remove = async (id: string): Promise<boolean> => {
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      return true;
    } catch (err) {
      setError(errorMessage(err, "Couldn't delete this chat."));
      return false;
    }
  };

  const reset = () => {
    openDraft();
    setConversations([]);
  };

  return {
    conversations,
    models,
    model,
    thread,
    messages,
    hasEarlier,
    suggestions,
    loading,
    sending,
    suggesting,
    error,
    refreshList,
    openDraft,
    openConversation,
    openForItem,
    loadEarlier,
    send,
    suggest,
    changeSettings,
    rename,
    remove,
    reset,
  };
}

export type Chat = ReturnType<typeof useChat>;
