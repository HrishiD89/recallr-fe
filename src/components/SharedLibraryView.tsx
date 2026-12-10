import React, { useEffect, useState } from "react";
import { fetchSharedLibrary } from "../api";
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
        setError(err instanceof Error ? err.message : "Shared library unavailable.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <main className="min-h-screen w-full bg-surface flex items-start justify-center p-margin">
      <div className="flex flex-col w-full">
        <div className="w-full max-w-[680px] mx-auto py-12 sm:py-16 px-4 sm:px-0 flex flex-col gap-space-xl">
          <header className="flex items-baseline justify-between gap-space-md">
            <div className="flex items-baseline gap-space-sm">
              <button
                type="button"
                onClick={onGoHome}
                className="font-headline-sm text-headline-sm text-on-surface tracking-tight cursor-pointer"
              >
                recallr<span className="text-primary-container">.</span>
              </button>
              <span className="font-body-sm text-body-sm text-secondary">
                {ownerUsername ? `${ownerUsername}'s shared library` : "shared library"}
              </span>
            </div>
            {!loading && !error && (
              <span className="font-body-sm text-body-sm text-secondary tabular-nums">
                {items.length} saved
              </span>
            )}
          </header>

          {loading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[84px] bg-surface-container-lowest rounded-lg p-5 shadow-sm animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="bg-surface-container-lowest rounded-lg p-8 shadow-sm text-center flex flex-col items-center gap-4">
              <p className="font-body-md text-body-md text-on-surface-variant">{error}</p>
              <button
                type="button"
                onClick={onGoHome}
                className="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors cursor-pointer"
              >
                Open Recallr
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-lg p-8 shadow-sm text-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                No ready links have been shared yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-space-md bg-surface-container-lowest rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  <div className="w-11 h-11 shrink-0 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface-variant group-hover:text-primary-container transition-colors">
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <h2 className="font-title-md text-title-md text-on-surface truncate group-hover:text-primary transition-colors">
                      {item.title}
                    </h2>
                    <p className="font-body-sm text-body-sm text-secondary truncate">
                      {item.author} · {item.domain} · {item.relativeTime}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-secondary group-hover:text-primary-container group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0">
                    north_east
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
