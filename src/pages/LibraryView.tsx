import React, { useEffect, useMemo, useRef, useState } from "react";
import { ItemCard } from "../components/ItemCard";
import { ItemRow } from "../components/ItemRow";
import { errorMessage } from "../errors";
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
      setFormError(errorMessage(err, "Could not save link."));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTypeOption =
    TYPE_OPTIONS.find((opt) => opt.value === typeFilter) || TYPE_OPTIONS[0];

  return (
    <div
      className={`w-full mx-auto px-space-lg pt-space-lg pb-space-xl flex flex-col transition-[max-width] duration-200 ${
        viewMode === "cards" ? "max-w-[1040px]" : "max-w-[720px]"
      }`}
    >
      <div className="flex flex-col gap-space-md pb-space-md border-b border-outline-variant/30 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-space-xs min-w-0">
          <h1 className="font-headline-md text-headline-md text-on-surface">Library</h1>
          <p className="font-body-sm text-body-sm text-outline tabular-nums">
            {loading && items.length === 0
              ? "Loading saved links…"
              : filteredItems.length === items.length
                ? `${items.length} saved`
                : `${filteredItems.length} of ${items.length} shown`}
          </p>
        </div>

        <form
          className="flex items-start gap-space-sm w-full lg:w-[400px] lg:max-w-[400px] lg:shrink-0"
          onSubmit={handleSubmit}
        >
          <div className="flex-1 min-w-0 h-[44px] bg-surface-container-lowest rounded-lg shadow-sm flex items-center px-space-md gap-space-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
            <span className="material-symbols-outlined text-icon-md text-outline shrink-0">link</span>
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
              aria-invalid={formError ? true : undefined}
              className="w-full h-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-secondary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="h-[44px] px-space-md bg-primary-container text-on-primary font-label-lg text-label-lg rounded-lg hover:bg-primary transition-colors shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-default whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {submitting ? "Saving…" : "Save"}
          </button>
        </form>
      </div>

      {formError && (
        <p className="mt-space-sm font-body-sm text-body-sm text-error" role="alert">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-space-sm pt-space-md pb-space-md">
        <div
          role="group"
          aria-label="Filter by read state"
          className="flex items-center gap-space-xs shrink-0"
        >
          {(["all", "unread", "read"] as const).map((filterKey) => {
            const active = statusFilter === filterKey;
            const label = filterKey === "all" ? "All" : filterKey === "unread" ? "Unread" : "Read";
            return (
              <button
                key={filterKey}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(filterKey)}
                className={`h-8 px-space-md rounded-full font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? "bg-secondary-container text-on-surface"
                    : "text-outline hover:bg-surface-container-low hover:text-on-surface"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-space-sm">
          <div className="relative h-8 flex-1 min-w-[150px] max-w-[240px] bg-surface-container-lowest rounded-lg shadow-sm flex items-center px-space-sm gap-space-xs focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
            <span className="material-symbols-outlined text-icon-sm text-outline shrink-0">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter…"
              aria-label="Filter saved links"
              className="w-full h-full min-w-0 bg-transparent font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear filter"
                className="text-outline hover:text-on-surface transition-colors cursor-pointer shrink-0 rounded-sm"
              >
                <span className="material-symbols-outlined text-icon-sm">close</span>
              </button>
            )}
          </div>
          <div className="relative shrink-0" ref={typeMenuRef}>
            <button
              type="button"
              onClick={() => setTypeMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={typeMenuOpen}
              aria-label="Filter by type"
              className={"h-8 px-space-sm bg-surface-container-lowest rounded-lg shadow-sm flex items-center gap-space-xs font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"}
            >
              <span className="material-symbols-outlined text-icon-sm shrink-0">
                {selectedTypeOption.icon}
              </span>
              <span>{selectedTypeOption.label}</span>
              <span
                className={`material-symbols-outlined text-icon-sm text-outline transition-transform duration-150 ${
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
                className="absolute right-0 mt-space-xs w-40 rounded-xl bg-surface-container-lowest border border-outline-variant/50 py-space-xs z-30"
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
                      className={`w-full px-space-sm py-space-sm flex items-center justify-between gap-space-sm text-left font-label-md text-label-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
                        selected
                          ? "bg-secondary-container text-on-surface"
                          : "text-on-surface hover:bg-surface-container-low"
                      }`}
                    >
                      <span className="flex items-center gap-space-sm whitespace-nowrap">
                        <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">
                          {option.icon}
                        </span>
                        <span>{option.label}</span>
                      </span>
                      {selected && (
                        <span className="material-symbols-outlined text-icon-sm text-on-surface">check</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div
            role="group"
            aria-label="Library layout"
            className="ml-space-sm h-8 shrink-0 flex items-center gap-space-xs"
          >
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              title="List view"
              className={`h-8 w-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                viewMode === "list"
                  ? "bg-secondary-container text-on-surface"
                  : "text-outline hover:bg-surface-container-low hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-icon-sm">view_agenda</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-label="Card grid view"
              aria-pressed={viewMode === "cards"}
              title="Cards view"
              className={`h-8 w-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                viewMode === "cards"
                  ? "bg-secondary-container text-on-surface"
                  : "text-outline hover:bg-surface-container-low hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-icon-sm">grid_view</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className={`pt-space-sm ${
          viewMode === "cards"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-md"
            : "flex flex-col gap-space-sm"
        }`}
      >
        {loading && items.length === 0 ? (
          Array.from({ length: viewMode === "cards" ? 6 : 4 }).map((_, i) =>
            viewMode === "cards" ? (
              <div
                key={i}
                className="min-h-[212px] w-full bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col justify-between animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest" />
                  <div className="w-16 h-6 rounded-full bg-surface-container-low" />
                </div>
                <div className="flex flex-col gap-space-sm">
                  <div className="h-4 w-3/4 rounded bg-surface-container-highest" />
                  <div className="h-3 w-full rounded bg-surface-container-low" />
                  <div className="h-3 w-5/6 rounded bg-surface-container-low" />
                </div>
                <div className="h-3 w-2/3 rounded bg-surface-container-low" />
              </div>
            ) : (
              <div
                key={i}
                className="h-[76px] w-full bg-surface-container-lowest rounded-xl shadow-sm px-space-md flex items-center gap-space-sm animate-pulse"
              >
                <div className="w-[44px] h-[44px] rounded-lg bg-surface-container-highest shrink-0" />
                <div className="flex-1 flex flex-col gap-space-sm">
                  <div className="h-3.5 w-48 rounded bg-surface-container-highest" />
                  <div className="h-3 w-64 rounded bg-surface-container-low" />
                </div>
              </div>
            )
          )
        ) : filteredItems.length === 0 ? (
          <div
            className={`bg-surface-container-lowest rounded-xl shadow-sm p-space-xl text-center flex flex-col items-center gap-space-md ${
              viewMode === "cards" ? "col-span-full" : ""
            }`}
          >
            <span className="material-symbols-outlined text-icon-lg text-outline">
              {items.length === 0 ? "bookmark_add" : "search_off"}
            </span>
            <div className="flex flex-col gap-space-xs max-w-[42ch]">
              <p className="font-body-md text-body-md text-on-surface">
                {items.length === 0 ? "Your library is empty" : "No saved links match your filters"}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {items.length === 0
                  ? "Paste a link above to save your first read."
                  : "Try a different search term, or clear the filters to see everything."}
              </p>
            </div>
            {(statusFilter !== "all" || typeFilter !== "all" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  setTypeFilter("all");
                  setSearchQuery("");
                }}
                className="px-space-md py-space-sm rounded-lg bg-secondary-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : viewMode === "cards" ? (
          filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onOpenItem={onOpenItem}
              onRetryItem={onRetryItem}
              onDeleteItem={onDeleteItem}
            />
          ))
        ) : (
          filteredItems.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onOpenItem={onOpenItem}
              onRetryItem={onRetryItem}
              onDeleteItem={onDeleteItem}
            />
          ))
        )}
      </div>
    </div>
  );
}
