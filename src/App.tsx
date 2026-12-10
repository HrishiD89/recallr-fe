import React, { useCallback, useEffect, useState } from "react";
import {
  deleteItem,
  fetchItems,
  fetchMe,
  logout,
  regenerateShareLink,
  retryItem,
  revokeShareLink,
  saveLink,
  sendChatMessage,
  signIn,
  signUp,
  updateItemReadState,
} from "./api";
import { AppShell, type AppRoute } from "./components/AppShell";
import { ChatView } from "./components/ChatView";
import { ItemView } from "./components/ItemView";
import { LibraryView } from "./components/LibraryView";
import { LoginView } from "./components/LoginView";
import { SettingsView } from "./components/SettingsView";
import { SharedLibraryView } from "./components/SharedLibraryView";
import type { ChatMessage, SavedItem, UserProfile } from "./types";

interface ParsedLocation {
  route: AppRoute | "login" | "shared";
  itemId?: string;
  shareToken?: string;
}

function parseLocation(pathname: string): ParsedLocation {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/login") return { route: "login" };
  if (clean === "/chat") return { route: "chat" };
  if (clean === "/settings") return { route: "settings" };
  const itemMatch = clean.match(/^\/item\/([^/]+)$/);
  if (itemMatch) return { route: "item", itemId: decodeURIComponent(itemMatch[1]) };
  const shareMatch = clean.match(/^(?:\/u\/[^/]+)?\/(?:shared|share)\/([^/]+)$/);
  if (shareMatch) return { route: "shared", shareToken: decodeURIComponent(shareMatch[1]) };
  return { route: "library" };
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<SavedItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  // Chat history lives client-side only; the backend does not persist conversations.
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [pollingIds, setPollingIds] = useState<string[]>([]);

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
    setMessages([]);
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

  const handleSendChat = async (message: string, focusItemId?: string) => {
    setChatError(null);
    const optimisticUserMsg: ChatMessage = {
      id: `temp_${Date.now()}`,
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setChatSending(true);
    try {
      void focusItemId;
      const res = await sendChatMessage(message);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUserMsg.id),
        res.assistantMessage,
      ]);
      setUser(res.user);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUserMsg.id));
      setChatError(err instanceof Error ? err.message : "Could not reach Recallr assistant.");
    } finally {
      setChatSending(false);
    }
  };

  const handleStudyItem = (item: SavedItem) => {
    navigate("/chat");
    const prompt = `Help me study the key ideas and practical takeaways from "${item.title}".`;
    void handleSendChat(prompt, item.id);
  };

  const handleRevokeShare = async () => {
    const res = await revokeShareLink();
    setUser(res.user);
  };

  const handleRegenerateShare = async () => {
    const res = await regenerateShareLink();
    setUser(res.user);
  };

  const parsed = parseLocation(pathname);

  if (parsed.route === "shared" && parsed.shareToken) {
    return <SharedLibraryView token={parsed.shareToken} onGoHome={() => navigate("/")} />;
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="font-headline-sm text-headline-sm text-on-surface tracking-tight">
          recallr<span className="text-primary-container">.</span>
        </div>
      </div>
    );
  }

  if (!user || parsed.route === "login") {
    return <LoginView onSignIn={handleSignIn} onSignUp={handleSignUp} />;
  }

  const activeRoute: AppRoute =
    parsed.route === "chat"
      ? "chat"
      : parsed.route === "settings"
      ? "settings"
      : parsed.route === "item"
      ? "item"
      : "library";

  const selectedItem =
    parsed.route === "item" && parsed.itemId
      ? items.find((it) => it.id === parsed.itemId)
      : undefined;

  return (
    <AppShell user={user} activeRoute={activeRoute} onNavigate={navigate}>
      {activeRoute === "library" && (
        <LibraryView
          items={items}
          user={user}
          loading={itemsLoading}
          onSaveLink={handleSaveLink}
          onOpenItem={(id) => navigate(`/item/${encodeURIComponent(id)}`)}
          onRetryItem={handleRetryItem}
          onDeleteItem={handleDeleteItem}
        />
      )}

      {activeRoute === "item" &&
        (selectedItem ? (
          <ItemView
            item={selectedItem}
            onBack={() => navigate("/")}
            onToggleRead={handleToggleRead}
            onStudyItem={handleStudyItem}
            onRetryItem={handleRetryItem}
            onDeleteItem={handleDeleteItem}
          />
        ) : (
          <div className="w-full max-w-[780px] mx-auto px-space-lg py-space-xl flex flex-col gap-4">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer w-fit"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span>Library</span>
            </button>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              This saved item could not be found.
            </p>
          </div>
        ))}

      {activeRoute === "chat" && (
        <ChatView
          messages={messages}
          user={user}
          loading={false}
          sending={chatSending}
          error={chatError}
          onSendMessage={(msg) => handleSendChat(msg)}
          onOpenItem={(id) => navigate(`/item/${encodeURIComponent(id)}`)}
        />
      )}

      {activeRoute === "settings" && (
        <SettingsView
          user={user}
          totalSavedCount={items.length}
          onRevokeShare={handleRevokeShare}
          onRegenerateShare={handleRegenerateShare}
          onOpenSharePreview={(token) => navigate(`/shared/${encodeURIComponent(token)}`)}
          onSignOut={handleSignOut}
        />
      )}
    </AppShell>
  );
}
