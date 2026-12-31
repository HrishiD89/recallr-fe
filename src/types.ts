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
  /** Saved from a chat answer: has no url. */
  isNote: boolean;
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

/** LIBRARY answers only from saved items; GENERAL adds the model's own knowledge. */
export type ChatMode = "LIBRARY" | "GENERAL";
export type ChatStyle = "NORMAL" | "EXPLAIN" | "QUIZ" | "STUDY_GUIDE" | "CONNECT";

export interface ChatSettings {
  title: string;
  mode: ChatMode;
  style: ChatStyle;
  /** Null uses the mode's default model. */
  modelKey: string | null;
  /** Empty searches the whole library. */
  contentIds: string[];
}

export interface Conversation extends ChatSettings {
  id: string;
  relativeTime: string;
}

export interface ChatModel {
  key: string;
  label: string;
  defaultFor: ChatMode[];
  /** Runs on the user's own API key, outside the daily limit. */
  ownKey: boolean;
}

export interface AiSettings {
  /** False when the server isn't set up to store keys. */
  available: boolean;
  /** hint is the end of the saved key, or null without one. */
  providers: { key: string; label: string; keysUrl: string; hint: string | null }[];
  favorites: { id: string; provider: string; model: string; label: string }[];
}

export interface ProviderModel {
  model: string;
  label: string;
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
