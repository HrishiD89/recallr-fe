import type {
  AiSettings,
  ChatMessage,
  ChatModel,
  ChatSettings,
  ChatSourceRef,
  Conversation,
  ProviderModel,
  SavedItem,
  SharedItem,
  UserProfile,
} from "./types";

const SESSION_KEY = "recallr_session_token";
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:8080";

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) {
      window.localStorage.setItem(SESSION_KEY, token);
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("We couldn't reach Recallr. Check your connection and try again.");
  }

  if (res.status === 401) {
    // JWT expired or invalid: drop the session so the app falls back to login.
    setStoredToken(null);
    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
  }

  // The backend sends 64-bit ids as bare JSON numbers. They exceed
  // Number.MAX_SAFE_INTEGER, so JSON.parse would silently round them and break
  // /item/:id routes. The reviver keeps the raw source text for unsafe
  // integers so ids and contentId survive as strings.
  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text, (key, value, context?: { source?: string }) =>
      typeof value === "number" && !Number.isSafeInteger(value) && context?.source
        ? context.source
        : value
    );
  } catch {
    data = {};
  }
  if (!res.ok) {
    const body = data as { error?: string; message?: string; detail?: string };
    throw new Error(
      body?.message || body?.error || body?.detail || `Request failed (${res.status})`
    );
  }
  return data as T;
}

// ---- Backend response shapes (Spring backend, /api/v1) ----

interface BackendUser {
  id: number | string;
  username: string;
  tier: "FREE" | "PRO";
  shareToken: string | null;
  bookmarkSavesUsed: number;
  bookmarkLimit: number;
  ragQueriesUsed: number;
  ragLimit: number;
  totalBookmarks: number;
  totalRagQueries: number;
}

interface BackendContent {
  id: number | string;
  url: string | null;
  embedUrl: string | null;
  title: string | null;
  thumbnailUrl: string | null;
  type: "YOUTUBE" | "TWITTER" | "INSTAGRAM" | "ARTICLE" | "OTHER" | "NOTE";
  processingStatus: "PENDING" | "PROCESSING" | "READY" | "FAILED";
  read: boolean;
  createdAt: string;
  author: string | null;
  description: string | null;
  wordCount: number | null;
}

interface BackendRagSource {
  number: number;
  contentId: number | string;
  title: string | null;
  url: string | null;
  chunkIndex: number;
  distance: number;
}

interface BackendConversation {
  id: number | string;
  title: string;
  mode: Conversation["mode"];
  style: Conversation["style"];
  modelKey: string;
  contentIds: (number | string)[];
  updatedAt: string;
}

interface BackendMessage {
  id: number | string;
  role: "USER" | "ASSISTANT";
  content: string;
  sources: BackendRagSource[];
  createdAt: string;
}

// ---- Mappers: backend DTOs -> frontend view models ----

function domainOf(url: string | null): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function relativeTime(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const mins = Math.floor((Date.now() - t) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const STATUS_MAP = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  READY: "Ready",
  FAILED: "Failed",
} as const;

function iconFor(type: BackendContent["type"]): SavedItem["icon"] {
  switch (type) {
    case "YOUTUBE":
      return "play_circle";
    case "TWITTER":
    case "INSTAGRAM":
      return "web";
    case "NOTE":
      return "description";
    case "ARTICLE":
      return "article";
    default:
      return "bookmark";
  }
}

function mapContent(c: BackendContent): SavedItem {
  return {
    id: String(c.id),
    userId: "",
    title: c.title || domainOf(c.url) || c.url || "Untitled",
    url: c.url ?? "",
    domain: c.type === "NOTE" ? "Note" : domainOf(c.url),
    author: c.author ?? "",
    type: c.type === "YOUTUBE" ? "video" : "article",
    isNote: c.type === "NOTE",
    icon: iconFor(c.type),
    status: STATUS_MAP[c.processingStatus],
    isRead: c.read,
    summary: c.description ?? "",
    createdAt: c.createdAt,
    relativeTime: relativeTime(c.createdAt),
    embedUrl: c.embedUrl,
  };
}

function mapShared(c: BackendContent): SharedItem {
  return {
    id: String(c.id),
    title: c.title || domainOf(c.url) || c.url || "Untitled",
    url: c.url ?? "",
    domain: c.type === "NOTE" ? "Note" : domainOf(c.url),
    author: c.author ?? "",
    type: c.type === "YOUTUBE" ? "video" : "article",
    icon: iconFor(c.type),
    relativeTime: relativeTime(c.createdAt),
  };
}

function mapUser(u: BackendUser): UserProfile {
  return {
    id: String(u.id),
    username: u.username,
    plan: u.tier,
    shareToken: u.shareToken ?? "",
    shareRevoked: !u.shareToken,
    savedToday: u.bookmarkSavesUsed,
    chatToday: u.ragQueriesUsed,
    bookmarkLimit: u.bookmarkLimit,
    ragLimit: u.ragLimit,
  };
}

// ---- API calls ----

export async function fetchMe(noAuto = false): Promise<{ user: UserProfile | null }> {
  try {
    const data = await apiFetch<BackendUser>("/api/v1/me", {
      headers: noAuto ? { "x-recallr-no-auto": "1" } : undefined,
    });
    return { user: mapUser(data) };
  } catch {
    return { user: null };
  }
}

export async function signIn(username: string, password: string): Promise<UserProfile> {
  const data = await apiFetch<{ token: string }>("/api/v1/signin", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  setStoredToken(data.token);
  const { user } = await fetchMe();
  if (!user) throw new Error("Session expired");
  return user!;
}

export async function signUp(username: string, password: string): Promise<UserProfile> {
  const data = await apiFetch<{ token: string }>("/api/v1/signup", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  setStoredToken(data.token);
  const { user } = await fetchMe();
  if (!user) throw new Error("Session expired");
  return user!;
}

export async function logout(): Promise<void> {
  // Backend is stateless JWT: sign-out is purely client-side.
  setStoredToken(null);
}

export async function fetchItems(): Promise<{ items: SavedItem[]; user: UserProfile }> {
  const [items, me] = await Promise.all([
    apiFetch<BackendContent[]>("/api/v1/content"),
    fetchMe(),
  ]);
  return { items: items.map(mapContent), user: me.user! };
}

export async function saveLink(url: string): Promise<{ item: SavedItem; user: UserProfile }> {
  const item = mapContent(
    await apiFetch<BackendContent>("/api/v1/content", {
      method: "POST",
      body: JSON.stringify({ url }),
    })
  );
  const { user } = await fetchMe();
  if (!user) throw new Error("Session expired");
  return { item, user };
}

export async function updateItemReadState(id: string, _isRead: boolean): Promise<{ item: SavedItem }> {
  // Backend toggles read state; the desired value is ignored.
  void _isRead;
  const item = mapContent(
    await apiFetch<BackendContent>(`/api/v1/content/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    })
  );
  return { item };
}

// Retry = re-POST the same URL; the backend dedupes by URL and re-runs
// processing for items that are not READY.
export async function retryItem(id: string, url: string): Promise<{ item: SavedItem }> {
  void id;
  const item = mapContent(
    await apiFetch<BackendContent>("/api/v1/content", {
      method: "POST",
      body: JSON.stringify({ url }),
    })
  );
  return { item };
}

export async function deleteItem(id: string): Promise<void> {
  await apiFetch<void>(`/api/v1/content/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ---- Chat ----

function mapConversation(c: BackendConversation): Conversation {
  return {
    id: String(c.id),
    title: c.title,
    mode: c.mode,
    style: c.style,
    modelKey: c.modelKey,
    contentIds: c.contentIds.map(String),
    relativeTime: relativeTime(c.updatedAt),
  };
}

// Inline [n] markers in an answer refer to each source's number.
function mapMessage(m: BackendMessage): ChatMessage {
  return {
    id: String(m.id),
    role: m.role === "USER" ? "user" : "assistant",
    content: m.content,
    sources: m.sources.map(
      (s): ChatSourceRef => ({
        number: s.number,
        itemId: String(s.contentId),
        title: s.title || domainOf(s.url) || s.url || "Untitled",
        domain: s.url ? domainOf(s.url) : "Note",
      })
    ),
    createdAt: m.createdAt,
  };
}

const AI = "/api/v1/ai";

export async function fetchAiSettings(): Promise<AiSettings> {
  return apiFetch<AiSettings>(`${AI}/settings`);
}

export async function saveAiKey(provider: string, apiKey: string): Promise<AiSettings> {
  return apiFetch<AiSettings>(`${AI}/keys/${encodeURIComponent(provider)}`, {
    method: "PUT",
    body: JSON.stringify({ apiKey }),
  });
}

export async function deleteAiKey(provider: string): Promise<AiSettings> {
  return apiFetch<AiSettings>(`${AI}/keys/${encodeURIComponent(provider)}`, { method: "DELETE" });
}

export async function fetchProviderModels(provider: string): Promise<ProviderModel[]> {
  return apiFetch<ProviderModel[]>(`${AI}/providers/${encodeURIComponent(provider)}/models`);
}

export async function addFavoriteModel(
  provider: string,
  { model, label }: ProviderModel
): Promise<AiSettings> {
  return apiFetch<AiSettings>(`${AI}/favorites`, {
    method: "POST",
    body: JSON.stringify({ provider, model, label }),
  });
}

export async function deleteFavoriteModel(id: string): Promise<AiSettings> {
  return apiFetch<AiSettings>(`${AI}/favorites/${encodeURIComponent(id)}`, { method: "DELETE" });
}

const CHATS = "/api/v1/chat/conversations";

export async function fetchChatModels(): Promise<ChatModel[]> {
  return apiFetch<ChatModel[]>("/api/v1/chat/models");
}

// Pass itemId to get only the chats limited to exactly that item.
export async function fetchConversations(itemId?: string): Promise<Conversation[]> {
  const query = itemId ? `?contentId=${encodeURIComponent(itemId)}` : "";
  return (await apiFetch<BackendConversation[]>(`${CHATS}${query}`)).map(mapConversation);
}

export async function createConversation(settings: ChatSettings): Promise<Conversation> {
  const { title, mode, style, modelKey, contentIds } = settings;
  return mapConversation(
    await apiFetch<BackendConversation>(CHATS, {
      method: "POST",
      body: JSON.stringify({ title, mode, style, modelKey, contentIds }),
    })
  );
}

export async function updateConversation(
  id: string,
  changes: Partial<ChatSettings>
): Promise<Conversation> {
  return mapConversation(
    await apiFetch<BackendConversation>(`${CHATS}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    })
  );
}

export async function deleteConversation(id: string): Promise<void> {
  await apiFetch<void>(`${CHATS}/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function fetchConversation(
  id: string,
  before?: string
): Promise<{ conversation: Conversation; messages: ChatMessage[]; hasEarlier: boolean }> {
  const query = before ? `?before=${encodeURIComponent(before)}` : "";
  const data = await apiFetch<{
    conversation: BackendConversation;
    messages: BackendMessage[];
    hasEarlier: boolean;
  }>(`${CHATS}/${encodeURIComponent(id)}${query}`);
  return {
    conversation: mapConversation(data.conversation),
    messages: data.messages.map(mapMessage),
    hasEarlier: data.hasEarlier,
  };
}

export async function askConversation(
  id: string,
  question: string
): Promise<{ conversation: Conversation; userMessage: ChatMessage; assistantMessage: ChatMessage }> {
  const data = await apiFetch<{
    conversation: BackendConversation;
    userMessage: BackendMessage;
    assistantMessage: BackendMessage;
  }>(`${CHATS}/${encodeURIComponent(id)}/messages`, {
    method: "POST",
    body: JSON.stringify({ question }),
  });
  return {
    conversation: mapConversation(data.conversation),
    userMessage: mapMessage(data.userMessage),
    assistantMessage: mapMessage(data.assistantMessage),
  };
}

export async function suggestQuestions(id: string): Promise<string[]> {
  return apiFetch<string[]>(`${CHATS}/${encodeURIComponent(id)}/suggestions`, { method: "POST" });
}

export async function saveAnswerAsNote(messageId: string): Promise<SavedItem> {
  return mapContent(
    await apiFetch<BackendContent>(`/api/v1/chat/messages/${encodeURIComponent(messageId)}/note`, {
      method: "POST",
    })
  );
}

export async function revokeShareLink(): Promise<{ user: UserProfile }> {
  await apiFetch<{ message: string }>("/api/v1/share/revoke", { method: "DELETE" });
  const { user } = await fetchMe();
  if (!user) throw new Error("Session expired");
  return { user };
}

export async function regenerateShareLink(): Promise<{ user: UserProfile }> {
  await apiFetch<{ shareUrl: string }>("/api/v1/share/generate", { method: "POST" });
  const { user } = await fetchMe();
  if (!user) throw new Error("Session expired");
  return { user };
}

export async function fetchSharedLibrary(
  token: string
): Promise<{ ownerUsername: string | null; items: SharedItem[] }> {
  const items = await apiFetch<BackendContent[]>(`/api/v1/share/${encodeURIComponent(token)}`);
  // Backend does not expose the owner's username on the public endpoint.
  return { ownerUsername: null, items: items.map(mapShared) };
}
