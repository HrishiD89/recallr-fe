import React, { useState } from "react";
import type { UserProfile } from "../types";

export type AppRoute = "library" | "chat" | "settings" | "item";

interface AppShellProps {
  user: UserProfile;
  activeRoute: AppRoute;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export function AppShell({ user, activeRoute, onNavigate, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const progressPct = Math.min(100, Math.round((user.savedToday / user.bookmarkLimit) * 100));
  const navActive = (route: "library" | "chat" | "settings") =>
    activeRoute === route || (route === "library" && activeRoute === "item");

  // One flag, three consumers: the rail width, the content padding, the header offset.
  const railWidth = collapsed ? "md:w-[64px]" : "md:w-[220px]";
  const contentOffset = collapsed ? "md:pl-[64px]" : "md:pl-[220px]";
  const headerOffset = collapsed ? "md:left-[64px]" : "md:left-[220px]";
  // Labels always show in the mobile drawer; only the collapsed desktop rail hides them.
  const hideLabel = collapsed ? "md:hidden" : "";

  const navClass = (active: boolean) =>
    `h-[34px] px-space-sm rounded-lg flex items-center gap-space-sm font-label-lg text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
      active
        ? "bg-secondary-container text-on-surface"
        : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
    } ${collapsed ? "md:justify-center md:px-0" : ""}`;

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body-md">
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-on-surface/20 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (collapsible rail on desktop, drawer on mobile) */}
      <aside
        className={`fixed left-0 top-0 h-full w-[220px] bg-surface border-r border-outline-variant z-50 flex flex-col justify-between py-space-lg px-space-md transition-[width,transform,padding] duration-200 ${railWidth} ${
          collapsed ? "md:px-space-xs" : ""
        } ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="flex flex-col gap-space-lg">
          <button
            type="button"
            onClick={() => handleNav("/")}
            aria-label="Recallr home"
            className={`px-space-sm flex items-baseline gap-1 text-left cursor-pointer ${
              collapsed ? "md:justify-center" : ""
            }`}
          >
            <span
              className={`font-headline-sm text-headline-sm text-on-surface tracking-tight ${hideLabel}`}
            >
              recallr
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary-container inline-block" />
          </button>

          <nav className="flex flex-col gap-space-xs" aria-label="Primary">
            <button
              type="button"
              onClick={() => handleNav("/")}
              aria-current={navActive("library") ? "page" : undefined}
              aria-label="Library"
              title={collapsed ? "Library" : undefined}
              className={navClass(navActive("library"))}
            >
              <span className="material-symbols-outlined text-[16px]">bookmarks</span>
              <span className={hideLabel}>Library</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav("/chat")}
              aria-current={navActive("chat") ? "page" : undefined}
              aria-label="Chat"
              title={collapsed ? "Chat" : undefined}
              className={navClass(navActive("chat"))}
            >
              <span className="material-symbols-outlined text-[16px]">chat_bubble</span>
              <span className={hideLabel}>Chat</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav("/settings")}
              aria-current={navActive("settings") ? "page" : undefined}
              aria-label="Settings"
              title={collapsed ? "Settings" : undefined}
              className={navClass(navActive("settings"))}
            >
              <span className="material-symbols-outlined text-[16px]">settings</span>
              <span className={hideLabel}>Settings</span>
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-space-md px-space-sm">
          <div className={`flex flex-col gap-1.5 ${hideLabel}`}>
            <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant tabular-nums">
              <span>Today</span>
              <span>{user.savedToday} / {user.bookmarkLimit}</span>
            </div>
            <div className="w-full h-1 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-primary-container transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNav("/settings")}
            title={collapsed ? user.username : undefined}
            className={`flex items-center gap-space-sm pt-space-xs text-left hover:opacity-80 transition-opacity cursor-pointer ${
              collapsed ? "md:justify-center" : ""
            }`}
          >
            <div className="w-6 h-6 rounded-full border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
              <span className="material-symbols-outlined text-[14px]">person</span>
            </div>
            <span
              className={`font-body-sm text-body-sm text-on-surface-variant truncate ${hideLabel}`}
            >
              {user.username}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="hidden md:flex absolute -right-3 top-[76px] w-6 h-6 items-center justify-center rounded-full bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">
            {collapsed ? "chevron_right" : "chevron_left"}
          </span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className={`transition-[padding] duration-200 ${contentOffset}`}>
        <header
          className={`fixed top-0 left-0 right-0 h-14 bg-surface/80 backdrop-blur-xl z-40 flex items-center justify-between md:justify-end px-space-lg transition-[left] duration-200 ${headerOffset}`}
        >
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav("/")}
              className="flex items-baseline gap-1 cursor-pointer"
            >
              <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight">
                recallr
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary-container inline-block" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleNav("/settings")}
            aria-label="Account settings"
            title={user.username}
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </button>
        </header>

        <main className="relative pt-14 bg-surface min-h-screen">
          <div className="flex flex-col w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
