import React, { useEffect, useState } from "react";
import { ArrowUpRight, Bookmark, Link2Off } from "lucide-react";
import { fetchSharedLibrary } from "../api";
import { ItemIcon } from "../components/ItemIcon";
import { ItemMeta } from "../components/ItemMeta";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { errorMessage } from "../errors";
import type { SharedItem } from "../types";

interface SharedLibraryViewProps {
  token: string;
  onGoHome: () => void;
}

export function SharedLibraryView({ token, onGoHome }: SharedLibraryViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ownerUsername, setOwnerUsername] = useState<string | null>(null);
  const [items, setItems] = useState<SharedItem[]>([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchSharedLibrary(token)
      .then((data) => {
        if (!active) return;
        setOwnerUsername(data.ownerUsername);
        setItems(data.items);
      })
      .catch((err) => {
        if (!active) return;
        setError(errorMessage(err, "Shared library unavailable."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <main className="flex min-h-screen w-full justify-center bg-muted/40 px-4">
      <div className="mx-auto flex w-full max-w-[680px] flex-col gap-6 py-12">
        <header className="flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <button
              type="button"
              onClick={onGoHome}
              className="flex items-baseline gap-0.5 rounded-lg text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="text-base font-semibold tracking-tight">recallr</span>
              <span className="size-1.5 rounded-full bg-foreground" />
            </button>
            <h1 className="text-xs text-muted-foreground">
              {ownerUsername ? `${ownerUsername}'s shared library` : "Shared library"}
            </h1>
          </div>
          {!loading && !error && (
            <span className="text-xs tabular-nums text-muted-foreground">
              {items.length} saved
            </span>
          )}
        </header>

        {loading ? (
          <div
            className="flex flex-col gap-2"
            aria-busy="true"
            aria-label="Loading shared library"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[76px] w-full rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <div
            className="flex flex-col items-center gap-3 rounded-xl border bg-card px-6 py-12 text-center"
            role="alert"
          >
            <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Link2Off className="size-4" aria-hidden="true" />
            </div>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button onClick={onGoHome}>Open Recallr</Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border bg-card px-6 py-12 text-center">
            <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Bookmark className="size-4" aria-hidden="true" />
            </div>
            <p className="text-sm text-muted-foreground">
              No ready links have been shared yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {items.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[76px] items-center gap-3 rounded-xl border bg-card px-4 py-2 transition-colors hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <ItemIcon name={item.icon} className="size-4" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <h2 className="truncate font-medium">{item.title}</h2>
                  <p className="truncate text-xs text-muted-foreground">
                    <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
                  </p>
                </div>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
