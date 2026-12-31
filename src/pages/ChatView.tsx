import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  History,
  MessagesSquare,
} from "lucide-react";
import { AnswerText } from "../components/AnswerText";
import { ChatHistory } from "../components/ChatHistory";
import { ChatSettingsBar } from "../components/ChatSettingsBar";
import { SaveNoteButton } from "../components/SaveNoteButton";
import { SuggestedQuestions } from "../components/SuggestedQuestions";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "../components/ui/sheet";
import { Skeleton } from "../components/ui/skeleton";
import type { ChatMessage, ChatSourceRef, SavedItem, UserProfile } from "../types";
import type { Chat } from "../useChat";

interface ChatViewProps {
  chat: Chat;
  items: SavedItem[];
  user: UserProfile;
  /** Null starts a new chat. */
  onOpenChat: (id: string | null) => void;
  onDeleteChat: (id: string) => Promise<void>;
  onSaveNote: (messageId: string) => Promise<void>;
  onOpenItem: (itemId: string) => void;
}

export function ChatView({
  chat,
  items,
  user,
  onOpenChat,
  onDeleteChat,
  onSaveNote,
  onOpenItem,
}: ChatViewProps) {
  const { thread, messages, loading, sending, suggesting, error } = chat;
  const [historyOpen, setHistoryOpen] = useState(false);
  const busy = loading || sending || suggesting;
  const lastId = messages[messages.length - 1]?.id;
  const [input, setInput] = useState("");
  const [highlightedSourceKey, setHighlightedSourceKey] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const sourceRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lastId, sending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || busy) return;
    setInput("");
    if (!(await chat.send(trimmed))) setInput((typed) => typed || trimmed);
  };

  const hasReadyItems = items.some((item) => item.status === "Ready");

  const openChat = (id: string | null) => {
    setHistoryOpen(false);
    // On an empty /chat the URL doesn't change, so clear the draft here.
    if (id === null) chat.openDraft();
    onOpenChat(id);
  };

  const history = (
    <ChatHistory
      conversations={chat.conversations}
      openId={thread.id}
      onOpen={openChat}
      onRename={chat.rename}
      onDelete={onDeleteChat}
    />
  );

  const handleCitationClick = (msgId: string, citeNumber: number) => {
    const key = `${msgId}-${citeNumber}`;
    const el = sourceRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setHighlightedSourceKey(key);
      window.setTimeout(() => {
        setHighlightedSourceKey((curr) => (curr === key ? null : curr));
      }, 900);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
      <aside
        aria-label="Chat history"
        className="hidden pt-8 lg:sticky lg:top-14 lg:block lg:max-h-[calc(100vh-3.5rem)] lg:self-start lg:overflow-y-auto lg:pb-6"
      >
        {history}
      </aside>

      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent side="left" className="w-[300px] overflow-y-auto p-4">
          <SheetTitle className="text-sm font-medium">Chats</SheetTitle>
          {history}
        </SheetContent>
      </Sheet>

      <div className="flex min-h-[calc(100vh-3.5rem)] w-full max-w-[720px] flex-col pt-8">
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-6">
            <div className="flex min-w-0 items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="-ml-2 shrink-0 lg:hidden"
                aria-label="Chat history"
                onClick={() => setHistoryOpen(true)}
              >
                <History className="size-4" />
              </Button>
              <h1 className="truncate text-2xl font-semibold tracking-tight">
                {thread.id ? thread.title : "Chat"}
              </h1>
            </div>
            <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
              {chat.model?.ownKey
                ? "Your API key"
                : user.plan === "PRO"
                ? "Unlimited"
                : `${user.chatToday} / ${user.ragLimit} today`}
            </span>
          </div>

          <div
            className="flex flex-col gap-10 py-2"
            id="chat-thread"
            aria-live="polite"
            aria-busy={sending}
          >
            {chat.hasEarlier && (
              <Button
                variant="outline"
                size="sm"
                className="self-center"
                disabled={busy}
                onClick={() => void chat.loadEarlier()}
              >
                Load earlier messages
              </Button>
            )}

            {loading && messages.length === 0 ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-12 w-64 self-end rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-16 text-center">
                <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <MessagesSquare className="size-4" aria-hidden="true" />
                </div>
                <p className="text-base">
                  {thread.mode === "LIBRARY"
                    ? "Ask anything across what you've saved."
                    : "Learn about any topic, connected to what you've saved."}
                </p>
                <p className="max-w-[46ch] text-sm text-muted-foreground">
                  {thread.mode === "LIBRARY"
                    ? "Answers come only from your saved items and cite them."
                    : "Answers use the model's own knowledge, so check important facts. Saved items are cited where they help."}
                </p>
                <div className="flex w-full flex-col items-center pt-4">
                  <SuggestedQuestions chat={chat} disabled={busy} available={hasReadyItems} />
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === "user" ? (
                  <div
                    key={msg.id}
                    className="max-w-[82%] self-end rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground"
                  >
                    <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ) : (
                  <div key={msg.id} className="flex flex-col gap-4">
                    <AnswerText
                      text={msg.content}
                      sources={msg.sources ?? []}
                      className="text-base"
                      onCite={(sourceNumber) => handleCitationClick(msg.id, sourceNumber)}
                    />

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-col gap-1.5">
                        {msg.sources.map((src: ChatSourceRef) => {
                          const sourceKey = `${msg.id}-${src.number}`;
                          const isHighlighted = highlightedSourceKey === sourceKey;
                          return (
                            <button
                              key={sourceKey}
                              ref={(el) => {
                                sourceRefs.current[sourceKey] = el;
                              }}
                              type="button"
                              onClick={() => onOpenItem(src.itemId)}
                              className={`group flex items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none ${
                                isHighlighted ? "bg-accent/70" : "bg-card"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold tabular-nums">
                                  {src.number}
                                </span>
                                <div className="flex min-w-0 flex-col">
                                  <span className="truncate text-sm font-medium">{src.title}</span>
                                  <span className="truncate text-xs text-muted-foreground">
                                    {src.domain}
                                  </span>
                                </div>
                              </div>
                              <ArrowUpRight
                                className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <SaveNoteButton messageId={msg.id} onSave={onSaveNote} />
                  </div>
                )
              )
            )}

            {sending && (
              <div className="flex flex-col gap-2" role="status">
                <span className="text-xs text-muted-foreground">
                  {thread.mode === "LIBRARY" ? "Reading your library…" : "Thinking…"}
                </span>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            )}

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        <div className="sticky bottom-0 bg-background/95 pb-6 pt-4 backdrop-blur-sm">
          <ChatSettingsBar chat={chat} items={items} disabled={busy} />
          <form className="flex items-center gap-2 pt-3" onSubmit={handleSubmit}>
            <Input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                thread.mode === "LIBRARY" ? "Ask about what you've saved…" : "Ask about any topic…"
              }
              aria-label="Your question"
              maxLength={4000}
              className="h-11"
            />
            <Button
              type="submit"
              size="icon"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="size-11 shrink-0 rounded-lg"
            >
              <ArrowUp className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
