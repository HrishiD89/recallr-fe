import React, { useEffect, useMemo, useRef, useState } from "react";
import type { SavedItem, UserProfile } from "../types";

interface LibraryViewProps {
  items: SavedItem[];
  user: UserProfile;
  loading: boolean;
  onSaveLink: (url: string) => Promise<void>;
  onOpenItem: (itemId: string) => void;
  onRetryItem: (itemId: string) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

type StatusFilter = "all" | "unread" | "read";
type TypeFilter = "all" | "article" | "video";
type ViewMode = "list" | "cards";

const VIEW_MODE_KEY = "recallr_library_view_mode";

const TYPE_OPTIONS: { value: TypeFilter; label: string; icon: string }[] = [
  { value: "all", label: "All types", icon: "layers" },
  { value: "article", label: "Articles", icon: "article" },
  { value: "video", label: "Videos", icon: "play_circle" },
];

export function LibraryView({
  items,
  user,
  loading,
  onSaveLink,
  onOpenItem,
  onRetryItem,
  onDeleteItem,
}: LibraryViewProps) {
  const [linkInput, setLinkInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_MODE_KEY);
      return saved === "cards" ? "cards" : "list";
    } catch {
      return "list";
    }
  });

  const typeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_MODE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

  useEffect(() => {
    if (!typeMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (typeMenuRef.current && !typeMenuRef.current.contains(e.target as Node)) {
        setTypeMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTypeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [typeMenuOpen]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "read" && item.isRead) ||
        (statusFilter === "unread" && !item.isRead);
      const matchesType = typeFilter === "all" || item.type === typeFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q);
      return matchesStatus && matchesType && matchesQuery;
    });
  }, [items, statusFilter, typeFilter, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = linkInput.trim();
    if (!trimmed) {
      setFormError("Paste a link to save it.");
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await onSaveLink(trimmed);
      setLinkInput("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save link.");
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.min(100, Math.round((user.savedToday / user.bookmarkLimit) * 100));
  const selectedTypeOption =
    TYPE_OPTIONS.find((opt) => opt.value === typeFilter) || TYPE_OPTIONS[0];

  const renderStatusBadge = (item: SavedItem) => {
    if (item.status === "Ready") {
      return (
        <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-primary-container font-label-md text-label-md whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
          Ready
        </span>
      );
    }
    if (item.status === "Processing") {
      return (
        <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low text-tertiary font-label-md text-label-md whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
          Processing
        </span>
      );
    }
    if (item.status === "Pending") {
      return (
        <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low text-outline font-label-md text-label-md whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-outline" />
          Pending
        </span>
      );
    }
    return (
      <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container/60 text-error font-label-md text-label-md whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-error" />
        Failed
      </span>
    );
  };

  return (
    <div
      className={`w-full p-6 sm:p-8 flex flex-col transition-[max-width] duration-200 ${
        viewMode === "cards" ? "max-w-[1040px]" : "max-w-[720px]"
      }`}
    >
      <div className="flex items-baseline justify-between">
        <h1 className="font-headline-md text-headline-md text-on-surface">Library</h1>
        <span className="font-body-sm text-body-sm text-outline tabular-nums">
          {items.length} saved
        </span>
      </div>

      <form className="mt-6 flex items-center gap-3" onSubmit={handleSubmit}>
        <div className="relative flex-1 h-[44px] bg-surface-container-lowest rounded-lg shadow-sm flex items-center px-3 gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-outline shrink-0">link</span>
          <input
            type="text"
            inputMode="url"
            value={linkInput}
            onChange={(e) => {
              setLinkInput(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Paste a link to save it…"
            aria-label="Paste a link to save it"
            className="w-full h-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="h-[44px] px-5 bg-primary-container text-on-primary font-label-lg text-label-lg rounded-lg hover:bg-primary transition-colors shrink-0 cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          {submitting ? "Saving…" : "Save"}
        </button>
      </form>

      {formError && (
        <p className="mt-2 font-body-sm text-body-sm text-error" role="alert">
          {formError}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["all", "unread", "read"] as const).map((filterKey) => {
            const active = statusFilter === filterKey;
            const label =
              filterKey === "all" ? "All" : filterKey === "unread" ? "Unread" : "Read";
            return (
              <button
                key={filterKey}
                type="button"
                onClick={() => setStatusFilter(filterKey)}
                className={`h-8 px-3.5 rounded-full font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-on-surface text-surface"
                    : "bg-surface-container-lowest text-outline shadow-sm hover:text-on-surface"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-[165px] sm:w-[190px] h-8 bg-surface-container-lowest rounded-lg shadow-sm flex items-center px-2.5 gap-1.5">
            <span className="material-symbols-outlined text-[15px] text-outline shrink-0">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter…"
              aria-label="Filter saved links"
              className="w-full h-full bg-transparent font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
            />
          </div>

          {/* Custom accessible Type Selector */}
          <div className="relative" ref={typeMenuRef}>
            <button
              type="button"
              onClick={() => setTypeMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={typeMenuOpen}
              aria-label="Filter by type"
              className="h-8 min-w-[114px] px-2.5 bg-surface-container-lowest rounded-lg shadow-sm flex items-center justify-between gap-1.5 font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span>{selectedTypeOption.label}</span>
              <span
                className={`material-symbols-outlined text-[16px] text-outline transition-transform duration-150 ${
                  typeMenuOpen ? "rotate-180" : ""
                }`}
              >
                expand_more
              </span>
            </button>

            {typeMenuOpen && (
              <div
                role="listbox"
                aria-label="Content types"
                className="absolute right-0 mt-1.5 w-40 rounded-xl bg-surface-container-lowest shadow-md border border-outline-variant/40 py-1 z-30"
              >
                {TYPE_OPTIONS.map((option) => {
                  const selected = option.value === typeFilter;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setTypeFilter(option.value);
                        setTypeMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left font-label-md text-label-md transition-colors cursor-pointer ${
                        selected
                          ? "bg-secondary-container/70 text-primary"
                          : "text-on-surface hover:bg-surface-container-low"
                      }`}
                    >
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <span className="material-symbols-outlined text-[16px] opacity-75">
                          {option.icon}
                        </span>
                        <span>{option.label}</span>
                      </span>
                      {selected && (
                        <span className="material-symbols-outlined text-[15px] text-primary">
                          check
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* List / Cards Layout Switcher */}
          <div
            role="group"
            aria-label="Library layout"
            className="h-8 p-0.5 bg-surface-container-lowest rounded-lg shadow-sm flex items-center gap-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              title="List view"
              className={`h-7 px-2 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                viewMode === "list"
                  ? "bg-secondary-container text-on-surface"
                  : "text-outline hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">view_agenda</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-label="Card grid view"
              aria-pressed={viewMode === "cards"}
              title="Cards view"
              className={`h-7 px-2 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-secondary-container text-on-surface"
                  : "text-outline hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">grid_view</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className={
          viewMode === "cards"
            ? "mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            : "mt-6 flex flex-col gap-2"
        }
      >
        {loading && items.length === 0 ? (
          Array.from({ length: viewMode === "cards" ? 6 : 4 }).map((_, i) =>
            viewMode === "cards" ? (
              <div
                key={i}
                className="h-[208px] w-full bg-surface-container-lowest rounded-xl shadow-sm p-5 flex flex-col justify-between animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest" />
                  <div className="w-16 h-6 rounded-full bg-surface-container-low" />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="h-4 w-3/4 rounded bg-surface-container-highest" />
                  <div className="h-3 w-full rounded bg-surface-container-low" />
                  <div className="h-3 w-5/6 rounded bg-surface-container-low" />
                </div>
                <div className="h-3 w-2/3 rounded bg-surface-container-low" />
              </div>
            ) : (
              <div
                key={i}
                className="h-[76px] w-full bg-surface-container-lowest rounded-xl shadow-sm px-4 flex items-center gap-3 animate-pulse"
              >
                <div className="w-[44px] h-[44px] rounded-lg bg-surface-container-highest shrink-0" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-3.5 w-48 rounded bg-surface-container-highest" />
                  <div className="h-3 w-64 rounded bg-surface-container-low" />
                </div>
              </div>
            )
          )
        ) : filteredItems.length === 0 ? (
          <div
            className={`bg-surface-container-lowest rounded-xl shadow-sm p-8 text-center flex flex-col items-center gap-3 ${
              viewMode === "cards" ? "col-span-full" : ""
            }`}
          >
            <p className="font-body-md text-body-md text-on-surface-variant">
              {items.length === 0
                ? "Your library is empty. Paste a link above to save your first read."
                : "No saved links match your current filters."}
            </p>
            {(statusFilter !== "all" || typeFilter !== "all" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  setTypeFilter("all");
                  setSearchQuery("");
                }}
                className="px-3.5 py-1.5 rounded-lg bg-secondary-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : viewMode === "cards" ? (
          filteredItems.map((item) => (
            <article
              key={item.id}
              onClick={() => onOpenItem(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenItem(item.id);
                }
              }}
              tabIndex={0}
              role="button"
              className="group bg-surface-container-lowest rounded-xl shadow-sm p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-primary min-h-[212px]"
            >
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest shrink-0 flex items-center justify-center text-outline group-hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </div>
                  {renderStatusBadge(item)}
                </div>

                <div className="flex flex-col gap-1.5">
                  <h2
                    className={`font-title-md text-title-md line-clamp-2 ${
                      item.isRead
                        ? "text-outline"
                        : "text-on-surface group-hover:text-primary transition-colors"
                    }`}
                  >
                    {item.title}
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                    {item.status === "Failed"
                      ? item.errorMessage || "Could not extract page content on initial attempt."
                      : item.summary ||
                        "Summarizing this link now. Distilled notes will appear once ready."}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant/30 flex items-center justify-between gap-2">
                <p className="font-body-sm text-body-sm text-outline truncate min-w-0">
                  {item.author} · {item.domain} · {item.relativeTime}
                </p>

                {item.status === "Failed" && (
                  <div
                    className="shrink-0 flex items-center gap-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => void onRetryItem(item.id)}
                      className="font-label-md text-label-md text-primary-container hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Retry
                    </button>
                    <button
                      type="button"
                      aria-label="Delete"
                      onClick={() => void onDeleteItem(item.id)}
                      className="text-outline hover:text-error transition-colors flex items-center cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[17px]">delete</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))
        ) : (
          filteredItems.map((item) => (
            <article
              key={item.id}
              onClick={() => onOpenItem(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenItem(item.id);
                }
              }}
              tabIndex={0}
              role="button"
              className="h-[76px] w-full bg-surface-container-lowest rounded-xl shadow-sm px-4 flex items-center gap-3 hover:shadow-md transition-shadow cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="w-[44px] h-[44px] rounded-lg bg-surface-container-highest shrink-0 flex items-center justify-center text-outline">
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <h2
                  className={`font-label-lg text-label-lg truncate ${
                    item.isRead ? "text-outline" : "text-on-surface"
                  }`}
                >
                  {item.title}
                </h2>
                <p className="font-body-sm text-body-sm text-outline truncate">
                  {item.author} · {item.domain} · {item.relativeTime}
                </p>
              </div>

              {item.status === "Failed" ? (
                <div
                  className="shrink-0 flex items-center gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => void onRetryItem(item.id)}
                    className="font-body-sm text-body-sm text-primary-container hover:text-primary transition-colors cursor-pointer"
                  >
                    Retry
                  </button>
                  <button
                    type="button"
                    aria-label="Delete"
                    onClick={() => void onDeleteItem(item.id)}
                    className="text-outline hover:text-error transition-colors flex items-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                  {renderStatusBadge(item)}
                </div>
              ) : (
                renderStatusBadge(item)
              )}
            </article>
          ))
        )}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <span className="font-label-sm text-label-sm text-outline shrink-0 tabular-nums">
          Today {user.savedToday} / {user.bookmarkLimit}
        </span>
        <div className="flex-1 h-1 rounded-full bg-surface-container-highest overflow-hidden">
          <div
            className="h-full rounded-full bg-primary-container transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
