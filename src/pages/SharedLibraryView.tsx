import React, { useEffect, useState } from "react";
import { fetchSharedLibrary } from "../api";
import { ItemMeta } from "../components/ItemMeta";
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
    <main className="min-h-screen w-full bg-surface flex items-start justify-center px-space-lg">
      <div className="flex flex-col w-full">
        <div className="w-full max-w-[680px] mx-auto py-space-xl flex flex-col gap-space-lg">
          <header className="flex items-baseline justify-between gap-space-md">
            <div className="flex items-baseline gap-space-sm">
              <button
                type="button"
                onClick={onGoHome}
                className="font-headline-sm text-headline-sm text-on-surface tracking-tight cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                recallr<span className="text-primary-container">.</span>
              </button>
              <h1 className="font-body-sm text-body-sm text-secondary">
                {ownerUsername ? `${ownerUsername}'s shared library` : "Shared library"}
              </h1>
            </div>
            {!loading && !error && (
              <span className="font-body-sm text-body-sm text-secondary tabular-nums">
                {items.length} saved
              </span>
            )}
          </header>

          {loading ? (
            <div className="flex flex-col gap-space-sm" aria-busy="true" aria-label="Loading shared library">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[76px] bg-surface-container-lowest rounded-xl p-space-md shadow-sm animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div
              className="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm text-center flex flex-col items-center gap-space-md"
              role="alert"
            >
              <span className="material-symbols-outlined text-icon-lg text-outline">link_off</span>
              <p className="font-body-md text-body-md text-on-surface-variant">{error}</p>
              <button
                type="button"
                onClick={onGoHome}
                className="px-space-md py-space-sm rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Open Recallr
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm text-center flex flex-col items-center gap-space-sm">
              <span className="material-symbols-outlined text-icon-lg text-outline">bookmark</span>
              <p className="font-body-md text-body-md text-on-surface-variant">
                No ready links have been shared yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-space-sm">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-space-md bg-surface-container-lowest rounded-xl px-space-md py-space-sm min-h-[76px] shadow-sm hover:bg-surface-container-low transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="w-11 h-11 shrink-0 rounded-lg bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-icon-lg">{item.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-space-xs">
                    <h2 className="font-label-lg text-label-lg text-on-surface truncate group-hover:text-primary transition-colors">
                      {item.title}
                    </h2>
                    <p className="font-body-sm text-body-sm text-secondary truncate">
                      <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-icon-md text-secondary group-hover:text-primary transition-colors shrink-0">
                    arrow_outward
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
