import React, { useEffect, useMemo, useState } from "react";
import { CirclePlay, FileText, Layers, LayoutGrid, List, Search, X } from "lucide-react";
import { ItemCard } from "../components/ItemCard";
import { ItemRow } from "../components/ItemRow";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Skeleton } from "../components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "../components/ui/toggle-group";
import { errorMessage } from "../errors";
import type { SavedItem } from "../types";

interface LibraryViewProps {
  items: SavedItem[];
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

const TYPE_OPTIONS: { value: TypeFilter; label: string; Icon: typeof Layers }[] = [
  { value: "all", label: "All types", Icon: Layers },
  { value: "article", label: "Articles", Icon: FileText },
  { value: "video", label: "Videos", Icon: CirclePlay },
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
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_MODE_KEY);
      return saved === "cards" ? "cards" : "list";
    } catch {
      return "list";
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_MODE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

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

  const selectedType = TYPE_OPTIONS.find((opt) => opt.value === typeFilter) ?? TYPE_OPTIONS[0];
  const filtersActive =
    statusFilter !== "all" || typeFilter !== "all" || searchQuery.trim() !== "";

  return (
    <div
      className={`mx-auto flex w-full flex-col px-4 pb-16 pt-8 transition-[max-width] duration-200 ${
        viewMode === "cards" ? "max-w-[1040px]" : "max-w-[720px]"
      }`}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Library</h1>
        <p className="font-mono text-xs tabular-nums text-muted-foreground">
          {loading && items.length === 0
            ? "Loading saved links…"
            : filteredItems.length === items.length
              ? `${items.length} saved`
              : `${filteredItems.length} of ${items.length} shown`}
        </p>
      </div>

      <form className="mt-4 flex items-center gap-2" onSubmit={handleSubmit}>
        <Input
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
        />
        <Button type="submit" disabled={submitting} className="shrink-0">
          {submitting ? "Saving…" : "Save"}
        </Button>
      </form>

      {formError && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {formError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={statusFilter}
          onValueChange={(v) => v && setStatusFilter(v as StatusFilter)}
          aria-label="Filter by read state"
        >
          <ToggleGroupItem value="all" className="rounded-l-md rounded-r-none px-3">
            All
          </ToggleGroupItem>
          <ToggleGroupItem value="unread" className="rounded-none border-x-0 px-3">
            Unread
          </ToggleGroupItem>
          <ToggleGroupItem value="read" className="rounded-l-none rounded-r-md px-3">
            Read
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="relative ml-auto w-full min-w-[150px] max-w-[240px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter…"
            aria-label="Filter saved links"
            className="h-8 pl-8 text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear filter"
              className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1.5 px-2 text-xs">
              <selectedType.Icon className="size-3.5" aria-hidden="true" />
              {selectedType.label}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuRadioGroup
              value={typeFilter}
              onValueChange={(v) => setTypeFilter(v as TypeFilter)}
            >
              {TYPE_OPTIONS.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={viewMode}
          onValueChange={(v) => v && setViewMode(v as ViewMode)}
          aria-label="Library layout"
          className="ml-1"
        >
          <ToggleGroupItem
            value="list"
            aria-label="List view"
            className="rounded-l-md rounded-r-none px-2"
          >
            <List className="size-3.5" />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="cards"
            aria-label="Card grid view"
            className="rounded-l-none rounded-r-md border-l-0 px-2"
          >
            <LayoutGrid className="size-3.5" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div
        className={
          viewMode === "cards"
            ? "mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            : "mt-4 flex flex-col gap-2"
        }
      >
        {loading && items.length === 0 ? (
          Array.from({ length: viewMode === "cards" ? 6 : 4 }).map((_, i) =>
            viewMode === "cards" ? (
              <Skeleton key={i} className="h-[212px] w-full rounded-xl" />
            ) : (
              <Skeleton key={i} className="h-[76px] w-full rounded-xl" />
            )
          )
        ) : filteredItems.length === 0 ? (
          <div
            className={`flex flex-col items-center gap-3 rounded-xl border bg-card px-6 py-12 text-center ${
              viewMode === "cards" ? "col-span-full" : ""
            }`}
          >
            <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Search className="size-4" aria-hidden="true" />
            </div>
            <div className="flex max-w-[42ch] flex-col gap-1">
              <p className="font-medium">
                {items.length === 0 ? "Your library is empty" : "No saved links match your filters"}
              </p>
              <p className="text-sm text-muted-foreground">
                {items.length === 0
                  ? "Paste a link above to save your first read."
                  : "Try a different search term, or clear the filters to see everything."}
              </p>
            </div>
            {filtersActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter("all");
                  setTypeFilter("all");
                  setSearchQuery("");
                }}
              >
                Clear filters
              </Button>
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
