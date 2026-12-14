import React, { useEffect, useState } from "react";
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

  const progressPct = user.bookmarkLimit > 0
    ? Math.min(100, Math.round((user.savedToday / user.bookmarkLimit) * 100))
    : 0;
  const navActive = (route: "library" | "chat" | "settings") =>
    activeRoute === route || (route === "library" && activeRoute === "item");

  // One flag, three consumers: the rail width, the content padding, the header offset.
  const railWidth = collapsed ? "md:w-[64px]" : "md:w-[220px]";
  const contentOffset = collapsed ? "md:pl-[64px]" : "md:pl-[220px]";
  const headerOffset = collapsed ? "md:left-[64px]" : "md:left-[220px]";
  // Labels always show in the mobile drawer; only the collapsed desktop rail hides them.
  const hideLabel = collapsed ? "md:hidden" : "";

  const navClass = (active: boolean) =>
    `h-[34px] px-space-sm rounded-lg flex items-center gap-space-sm font-label-lg text-label-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${active
      ? "bg-secondary-container text-on-surface"
      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
    } ${collapsed ? "md:justify-center md:px-0" : ""}`;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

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
        aria-label="Sidebar"
        className={`fixed left-0 top-0 h-full w-[220px] bg-surface border-r border-outline-variant z-50 flex flex-col justify-between py-space-lg px-space-md transition-[width,transform,padding] duration-200 ${railWidth} ${collapsed ? "md:px-space-xs" : ""
          } ${mobileMenuOpen ? "visible translate-x-0" : "invisible -translate-x-full md:visible md:translate-x-0"}`}
      >
        <div className="flex flex-col gap-space-lg">
          <button
            type="button"
            onClick={() => handleNav("/")}
            aria-label="Recallr home"
            className={`px-space-sm flex items-baseline gap-space-xs text-left cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${collapsed ? "md:justify-center" : ""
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
              <span className="material-symbols-outlined text-icon-sm">bookmarks</span>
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
              <span className="material-symbols-outlined text-icon-sm">chat_bubble</span>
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
              <span className="material-symbols-outlined text-icon-sm">settings</span>
              <span className={hideLabel}>Settings</span>
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-space-md px-space-sm">
          <div
            className={`flex ${hideLabel} ${
              user.plan === "PRO"
                ? "relative isolate items-center justify-center overflow-hidden rounded-lg p-space-sm"
                : "flex-col gap-space-sm"
            }`}
          >
            {user.plan === "PRO" ? (
              <>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 700 700"
                  preserveAspectRatio="xMidYMid slice"
                >
              <defs>
                <linearGradient
                  gradientTransform="rotate(-150, 0.5, 0.5)"
                  x1="50%"
                  y1="0%"
                  x2="50%"
                  y2="100%"
                  id="sidebar-gradient-blue"
                >
                  <stop stopColor="hsl(194, 83%, 49%)" stopOpacity="1" offset="-0%" />
                  <stop stopColor="rgba(255,255,255,0)" stopOpacity="0" offset="100%" />
                </linearGradient>
                <linearGradient
                  gradientTransform="rotate(150, 0.5, 0.5)"
                  x1="50%"
                  y1="0%"
                  x2="50%"
                  y2="100%"
                  id="sidebar-gradient-purple"
                >
                  <stop stopColor="hsl(227, 100%, 50%)" stopOpacity="1" />
                  <stop stopColor="rgba(255,255,255,0)" stopOpacity="0" offset="100%" />
                </linearGradient>
                <filter
                  id="sidebar-gradient-grain"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                  filterUnits="objectBoundingBox"
                  primitiveUnits="userSpaceOnUse"
                  colorInterpolationFilters="sRGB"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.55"
                    numOctaves="2"
                    seed="63"
                    stitchTiles="stitch"
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    result="turbulence"
                  />
                  <feColorMatrix
                    type="saturate"
                    values="0"
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    in="turbulence"
                    result="colormatrix"
                  />
                  <feComponentTransfer
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    in="colormatrix"
                    result="componentTransfer"
                  >
                    <feFuncR type="linear" slope="3" />
                    <feFuncG type="linear" slope="3" />
                    <feFuncB type="linear" slope="3" />
                  </feComponentTransfer>
                  <feColorMatrix
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    in="componentTransfer"
                    result="colormatrix2"
                    type="matrix"
                    values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 19 -11"
                  />
                </filter>
              </defs>
              <g>
                <rect width="100%" height="100%" fill="hsl(0, 100%, 60%)" />
                <rect width="100%" height="100%" fill="url(#sidebar-gradient-purple)" />
                <rect width="100%" height="100%" fill="url(#sidebar-gradient-blue)" />
                <rect
                  width="100%"
                  height="100%"
                  fill="transparent"
                  filter="url(#sidebar-gradient-grain)"
                  opacity="1"
                  style={{ mixBlendMode: "soft-light" }}
                />
              </g>
                </svg>
                <span className="relative z-10 rounded-lg bg-on-surface/70 px-space-sm font-label-lg text-label-lg text-on-primary">
                  PRO
                </span>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                  <span>Today</span>
                  <span>{user.savedToday} / {user.bookmarkLimit}</span>
                </div>
                <div className="w-full h-1 rounded-full bg-surface-container-highest overflow-hidden"
                  role="progressbar"
                  aria-label="Links saved today"
                  aria-valuemin={0}
                  aria-valuemax={user.bookmarkLimit}
                  aria-valuenow={user.savedToday}
                >
                  <div
                    className="h-full rounded-full bg-primary-container transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </>
            )}
          </div>



          <button
            type="button"
            onClick={() => handleNav("/settings")}
            title={collapsed ? user.username : undefined}
            className={`flex items-center gap-space-sm pt-space-xs text-left hover:opacity-80 transition-opacity cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${collapsed ? "md:justify-center" : ""
              }`}
          >
            <div className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0">
              <span className="material-symbols-outlined text-icon-sm">person</span>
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
          className="hidden md:flex absolute -right-3 top-[76px] w-6 h-6 items-center justify-center rounded-full bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="material-symbols-outlined text-icon-sm">
            {collapsed ? "chevron_right" : "chevron_left"}
          </span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className={`transition-[padding] duration-200 ${contentOffset}`}>
        <header
          className={`fixed top-0 left-0 right-0 h-14 bg-surface/80 backdrop-blur-xl z-40 flex items-center justify-between md:justify-end px-space-lg transition-[left] duration-200 ${headerOffset}`}
        >
          <div className="flex items-center gap-space-sm md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-icon-lg">menu</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav("/")}
              className="flex items-baseline gap-space-xs cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-on-primary text-icon-md">person</span>
          </button>
        </header>

        <main className="relative pt-14 bg-surface min-h-screen">
          <div className="flex flex-col w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
