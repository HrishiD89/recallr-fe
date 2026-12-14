import { AppShell, type AppRoute } from "./components/AppShell";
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
    messages,
    chatSending,
    chatError,
    navigate,
    handleSignIn,
    handleSignUp,
    handleSignOut,
    handleSaveLink,
    handleToggleRead,
    handleRetryItem,
    handleDeleteItem,
    handleSendChat,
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
          <div className="w-full max-w-[780px] mx-auto px-space-lg pt-space-lg pb-space-xl flex flex-col gap-space-md">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-space-sm font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-icon-md">arrow_back</span>
              <span>Library</span>
            </button>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              This saved item could not be found. It may have been deleted.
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
