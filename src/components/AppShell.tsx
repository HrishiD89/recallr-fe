import React, { useState } from "react";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Menu,
  MessagesSquare,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Sheet, SheetContent, SheetTitle } from "./ui/sheet";
import { cn } from "../lib/utils";
import { isDarkTheme, setDarkTheme } from "../lib/theme";
import type { UserProfile } from "../types";

export type AppRoute = "library" | "chat" | "settings" | "item";

// Sidebar width is the only layout knob: rail, content offset and header all read it.

interface AppShellProps {
  user: UserProfile;
  activeRoute: AppRoute;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const NAV = [
  { path: "/", route: "library", label: "Library", Icon: Bookmark },
  { path: "/chat", route: "chat", label: "Chat", Icon: MessagesSquare },
  { path: "/settings", route: "settings", label: "Settings", Icon: Settings },
] as const;

export function AppShell({ user, activeRoute, onNavigate, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(isDarkTheme);

  const progressPct =
    user.bookmarkLimit > 0
      ? Math.min(100, Math.round((user.savedToday / user.bookmarkLimit) * 100))
      : 0;

  const isActive = (route: string) =>
    activeRoute === route || (route === "library" && activeRoute === "item");

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const navItems = (showLabels: boolean) =>
    NAV.map(({ path, route, label, Icon }) => {
      const active = isActive(route);
      return (
        <button
          key={path}
          type="button"
          onClick={() => handleNav(path)}
          aria-current={active ? "page" : undefined}
          aria-label={label}
          title={showLabels ? undefined : label}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-lg px-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
            active
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-muted-foreground",
            !showLabels && "justify-center px-0"
          )}
        >
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          {showLabels && <span className="truncate">{label}</span>}
        </button>
      );
    });

  const footer = (showLabels: boolean) => (
    <div className={cn("flex flex-col gap-4", showLabels ? "px-1" : "items-center")}>
      {user.plan === "PRO" ? (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-foreground px-2 py-0.5 text-xs font-semibold text-background",
            !showLabels && "size-6 px-0 text-[10px]"
          )}
          title={showLabels ? undefined : "PRO plan"}
        >
          {showLabels ? "PRO" : "P"}
        </span>
      ) : (
        showLabels && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-xs tabular-nums text-muted-foreground">
              <span>Today</span>
              <span>
                {user.savedToday} / {user.bookmarkLimit}
              </span>
            </div>
            <Progress
              value={progressPct}
              aria-label="Links saved today"
              className="h-1"
            />
          </div>
        )
      )}

      <button
        type="button"
        onClick={() => handleNav("/settings")}
        title={showLabels ? undefined : user.username}
        className={cn(
          "flex items-center gap-2 rounded-lg text-left transition-colors hover:opacity-80 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
          !showLabels && "justify-center"
        )}
      >
        <Avatar className="size-7">
          <AvatarFallback className="text-xs uppercase">
            {user.username.slice(0, 1)}
          </AvatarFallback>
        </Avatar>
        {showLabels && (
          <span className="truncate text-sm text-muted-foreground">{user.username}</span>
        )}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-[260px] gap-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-full flex-col justify-between p-3">
            <div className="flex flex-col gap-6">
              <button
                type="button"
                onClick={() => handleNav("/")}
                className="flex items-baseline gap-0.5 px-2 text-left"
              >
                <span className="text-lg font-semibold tracking-tight">recallr</span>
                <span className="size-1.5 rounded-full bg-foreground" />
              </button>
              <nav className="flex flex-col gap-1" aria-label="Primary">
                {navItems(true)}
              </nav>
            </div>
            {footer(true)}
          </div>
        </SheetContent>
      </Sheet>

      <aside
        aria-label="Sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col justify-between border-r bg-sidebar py-3 transition-[width] duration-200 md:flex",
          collapsed ? "w-[64px] px-2" : "w-[220px] px-3"
        )}
      >
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => handleNav("/")}
            aria-label="Recallr home"
            className={cn(
              "flex items-baseline gap-0.5 rounded-lg px-2 text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
              collapsed && "justify-center px-0"
            )}
          >
            {collapsed ? (
              <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-sm font-semibold text-background">
                r
              </span>
            ) : (
              <>
                <span className="text-lg font-semibold tracking-tight">recallr</span>
                <span className="size-1.5 rounded-full bg-foreground" />
              </>
            )}
          </button>

          <nav className="flex flex-col gap-1" aria-label="Primary">
            {navItems(!collapsed)}
          </nav>
        </div>

        {footer(!collapsed)}

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="absolute -right-3 top-[76px] flex size-6 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
        </button>
      </aside>

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200",
          collapsed ? "md:pl-[64px]" : "md:pl-[220px]"
        )}
      >
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/80 px-4 backdrop-blur-xl md:justify-end">
          <div className="flex items-center gap-2 md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle navigation"
            >
              <Menu className="size-4" />
            </Button>
            <button
              type="button"
              onClick={() => handleNav("/")}
              className="flex items-baseline gap-0.5 rounded-lg px-1"
            >
              <span className="text-base font-semibold tracking-tight">recallr</span>
              <span className="size-1.5 rounded-full bg-foreground" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setDark(!dark);
                setDarkTheme(!dark);
              }}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              aria-pressed={dark}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleNav("/settings")}
              aria-label="Account settings"
              title={user.username}
              className="rounded-full"
            >
              <Avatar className="size-7">
                <AvatarFallback className="text-xs uppercase">
                  {user.username.slice(0, 1)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </div>
        </header>

        <main className="flex-1">
          <div className="flex w-full flex-col">{children}</div>
        </main>
      </div>
    </div>
  );
}
