import { ArrowLeft } from "lucide-react";
import { AppShell, type AppRoute } from "./components/AppShell";
import { Button } from "./components/ui/button";
import { ChatView } from "./pages/ChatView";
import { ItemView } from "./pages/ItemView";
import { LibraryView } from "./pages/LibraryView";
import { LoginView } from "./pages/LoginView";
import { SettingsView } from "./pages/SettingsView";
import { SharedLibraryView } from "./pages/SharedLibraryView";
import { parseLocation } from "./routing";
import { useWorkspace } from "./useWorkspace";

export default function App() {
  const {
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
  } = useWorkspace();

  const parsed = parseLocation(pathname);

  if (parsed.route === "shared" && parsed.shareToken) {
    return <SharedLibraryView token={parsed.shareToken} onGoHome={() => navigate("/")} />;
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-baseline gap-0.5">
          <span className="text-lg font-semibold tracking-tight">recallr</span>
          <span className="size-1.5 rounded-full bg-foreground" />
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
            onSaveNote={handleSaveNote}
            chat={chat}
          />
        ) : (
          <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4 px-4 pt-8 pb-16">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="-ml-2 gap-1.5 self-start">
              <ArrowLeft className="size-4" />
              Library
            </Button>
            <p className="text-base text-muted-foreground">
              This saved item could not be found. It may have been deleted.
            </p>
          </div>
        ))}

      {activeRoute === "chat" && (
        <ChatView
          chat={chat}
          items={items}
          user={user}
          onOpenChat={(id) => navigate(id ? `/chat/${encodeURIComponent(id)}` : "/chat")}
          onDeleteChat={handleDeleteChat}
          onSaveNote={handleSaveNote}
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
