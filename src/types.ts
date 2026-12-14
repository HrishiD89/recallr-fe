export type ItemStatus = "Ready" | "Processing" | "Pending" | "Failed";
export type ItemType = "article" | "video";

export interface SavedItem {
  id: string;
  userId: string;
  title: string;
  url: string;
  embedUrl?: string | null;
  domain: string;
  author: string;
  type: ItemType;
  icon: "article" | "menu_book" | "play_circle" | "web" | "description" | "bookmark";
  status: ItemStatus;
  isRead: boolean;
  summary: string;
  createdAt: string;
  relativeTime: string;
  errorMessage?: string;
}

export interface ChatSourceRef {
  number: number;
  itemId: string;
  title: string;
  domain: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSourceRef[];
  createdAt: string;
}

export interface UserProfile {
  id: string;
  username: string;
  plan: "FREE" | "PRO";
  shareToken: string;
  shareRevoked: boolean;
  savedToday: number;
  bookmarkLimit: number;
  chatToday: number;
  ragLimit: number;
}

export interface SharedItem {
  id: string;
  title: string;
  url: string;
  domain: string;
  author: string;
  type: ItemType;
  icon: "article" | "menu_book" | "play_circle" | "web" | "description" | "bookmark";
  relativeTime: string;
}
