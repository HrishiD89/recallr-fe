import { useCallback, useEffect, useState } from "react";
import {
  createConversation,
  deleteItem,
  fetchItems,
  fetchMe,
  logout,
  regenerateShareLink,
  retryItem,
  revokeShareLink,
  saveAnswerAsNote,
  saveLink,
  signIn,
  signUp,
  updateItemReadState,
} from "./api";
import { parseLocation } from "./routing";
import type { SavedItem, UserProfile } from "./types";
import { useChat } from "./useChat";

export function useWorkspace() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<SavedItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [pollingIds, setPollingIds] = useState<string[]>([]);

  const refreshUser = useCallback(async () => {
    const { user: current } = await fetchMe();
    if (current) setUser(current);
  }, []);

  // A draft became a real chat: put its id in the URL.
  const showChatUrl = (id: string) => {
    if (parseLocation(window.location.pathname).route !== "chat") return;
    window.history.replaceState({}, "", `/chat/${id}`);
    setPathname(`/chat/${id}`);
  };

  const chat = useChat(refreshUser, showChatUrl);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    setItemsLoading(true);
    try {
      const itemsRes = await fetchItems();
      setItems(itemsRes.items);
      setUser(itemsRes.user);
    } finally {
      setItemsLoading(false);
    }
  }, []);

  // Initial session hydration
  useEffect(() => {
    let active = true;
    const parsed = parseLocation(window.location.pathname);
    if (parsed.route === "shared") {
      setAuthChecked(true);
      return;
    }
    fetchMe(parsed.route === "login")
      .then(async ({ user: currentUser }) => {
        if (!active) return;
        if (currentUser) {
          setUser(currentUser);
          await loadWorkspaceData();
          if (parsed.route === "login") {
            navigate("/");
          }
        } else {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [loadWorkspaceData, navigate]);

  // Open the chat the URL points at.
  const { openConversation, openDraft, openForItem, refreshList } = chat;
  const signedIn = user !== null;
  const { route, chatId, itemId } = parseLocation(pathname);
  useEffect(() => {
    if (!signedIn) return;
    if (route === "chat") {
      if (chatId) void openConversation(chatId);
      else openDraft();
    } else if (route === "item" && itemId) {
      void openForItem(itemId);
    }
  }, [signedIn, route, chatId, itemId, openConversation, openDraft, openForItem]);

  useEffect(() => {
    if (signedIn && (route === "chat" || route === "item")) void refreshList();
  }, [signedIn, route, refreshList]);

  // Poll actively saved / retried items until they settle into Ready or Failed
  useEffect(() => {
    if (pollingIds.length === 0 || !user) return;
    const interval = window.setInterval(async () => {
      try {
        const res = await fetchItems();
        setItems(res.items);
        setUser(res.user);
        const stillActive = pollingIds.filter((id) => {
          const found = res.items.find((it) => it.id === id);
          return found && (found.status === "Pending" || found.status === "Processing");
        });
        if (stillActive.length !== pollingIds.length) {
          setPollingIds(stillActive);
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 1500);
    return () => window.clearInterval(interval);
  }, [pollingIds, user]);

  const handleSignIn = async (username: string, password: string) => {
    const loggedUser = await signIn(username, password);
    setUser(loggedUser);
    await loadWorkspaceData();
    navigate("/");
  };

  const handleSignUp = async (username: string, password: string) => {
    const createdUser = await signUp(username, password);
    setUser(createdUser);
    await loadWorkspaceData();
    navigate("/");
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setItems([]);
    chat.reset();
    setPollingIds([]);
    navigate("/login");
  };

  const handleSaveLink = async (url: string) => {
    const res = await saveLink(url);
    setItems((prev) => [res.item, ...prev]);
    setUser(res.user);
    setPollingIds((prev) => [...prev, res.item.id]);
  };

  const handleToggleRead = async (item: SavedItem) => {
    const res = await updateItemReadState(item.id, !item.isRead);
    setItems((prev) => prev.map((it) => (it.id === item.id ? res.item : it)));
  };

  const handleRetryItem = async (itemId: string) => {
    const item = items.find((it) => it.id === itemId);
    if (!item) return;
    const res = await retryItem(itemId, item.url);
    setItems((prev) => prev.map((it) => (it.id === itemId ? res.item : it)));
    setPollingIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
  };

  const handleDeleteItem = async (itemId: string) => {
    await deleteItem(itemId);
    setItems((prev) => prev.filter((it) => it.id !== itemId));
    if (parseLocation(pathname).route === "item") {
      navigate("/");
    }
  };

  const handleDeleteChat = async (id: string) => {
    const wasOpen = parseLocation(pathname).chatId === id;
    if ((await chat.remove(id)) && wasOpen) navigate("/chat");
  };

  const handleSaveNote = async (messageId: string) => {
    const note = await saveAnswerAsNote(messageId);
    setItems((prev) => [note, ...prev]);
    setPollingIds((prev) => [...prev, note.id]);
    await refreshUser();
  };

  const handleStudyItem = async (item: SavedItem) => {
    const created = await createConversation({
      title: `Study: ${item.title}`.slice(0, 200),
      mode: "LIBRARY",
      style: "STUDY_GUIDE",
      modelKey: null,
      contentIds: [item.id],
    });
    const opened = await chat.openConversation(created.id);
    navigate(`/chat/${created.id}`);
    void chat.refreshList();
    if (opened) void chat.send("Help me study the key ideas and practical takeaways.");
  };

  const handleRevokeShare = async () => {
    const res = await revokeShareLink();
    setUser(res.user);
  };

  const handleRegenerateShare = async () => {
    const res = await regenerateShareLink();
    setUser(res.user);
  };

  return {
    pathname,
    authChecked,
    user,
    items,
    itemsLoading,
    chat,
    navigate,
    handleSignIn,
    handleSignUp,
    handleSignOut,
    handleSaveLink,
    handleToggleRead,
    handleRetryItem,
    handleDeleteItem,
    handleDeleteChat,
    handleSaveNote,
    handleStudyItem,
    handleRevokeShare,
    handleRegenerateShare,
  };
}
