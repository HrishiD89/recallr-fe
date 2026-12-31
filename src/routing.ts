import type { AppRoute } from "./components/AppShell";

export interface ParsedLocation {
  route: AppRoute | "login" | "shared";
  itemId?: string;
  chatId?: string;
  shareToken?: string;
}

export function parseLocation(pathname: string): ParsedLocation {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/login") return { route: "login" };
  const chatMatch = clean.match(/^\/chat(?:\/([^/]+))?$/);
  if (chatMatch) {
    return { route: "chat", chatId: chatMatch[1] && decodeURIComponent(chatMatch[1]) };
  }
  if (clean === "/settings") return { route: "settings" };
  const itemMatch = clean.match(/^\/item\/([^/]+)$/);
  if (itemMatch) return { route: "item", itemId: decodeURIComponent(itemMatch[1]) };
  const shareMatch = clean.match(/^(?:\/u\/[^/]+)?\/(?:shared|share)\/([^/]+)$/);
  if (shareMatch) return { route: "shared", shareToken: decodeURIComponent(shareMatch[1]) };
  return { route: "library" };
}
