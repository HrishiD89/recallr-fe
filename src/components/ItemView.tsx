import React, { useState } from "react";
import type { SavedItem } from "../types";

interface ItemViewProps {
  item: SavedItem;
  onBack: () => void;
  onToggleRead: (item: SavedItem) => Promise<void>;
  onStudyItem: (item: SavedItem) => void;
  onRetryItem: (itemId: string) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

export function ItemView({
  item,
  onBack,
  onToggleRead,
  onStudyItem,
  onRetryItem,
  onDeleteItem,
}: ItemViewProps) {
  const [busyRead, setBusyRead] = useState(false);
  const [busyDelete, setBusyDelete] = useState(false);
  const [busyRetry, setBusyRetry] = useState(false);

  const handleToggleRead = async () => {
    setBusyRead(true);
    try {
      await onToggleRead(item);
    } finally {
      setBusyRead(false);
    }
  };

  const handleDelete = async () => {
    setBusyDelete(true);
    try {
      await onDeleteItem(item.id);
    } finally {
      setBusyDelete(false);
    }
  };

  const handleRetry = async () => {
    setBusyRetry(true);
    try {
      await onRetryItem(item.id);
    } finally {
      setBusyRetry(false);
    }
  };

  return (
    <div className="w-full max-w-[780px] mx-auto px-space-lg py-space-xl">
      <div className="mb-space-xl">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors group cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-0.5">
            arrow_back
          </span>
          <span>Library</span>
        </button>
      </div>

      <article className="flex flex-col gap-space-lg">
        <header className="flex flex-col gap-space-sm">
          <h1 className="font-headline-lg text-headline-lg text-on-surface">{item.title}</h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-body-sm text-body-sm text-on-surface-variant">
            <span>{item.author}</span>
            <span aria-hidden="true">·</span>
            <span>{item.domain}</span>
            <span aria-hidden="true">·</span>
            <span>{item.relativeTime}</span>
          </div>
        </header>

        {item.status === "Failed" ? (
          <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col gap-3 max-w-[65ch]">
            <p className="font-body-md text-body-md text-error">
              {item.errorMessage || "We couldn't extract a summary from this link yet."}
            </p>
            <div>
              <button
                type="button"
                disabled={busyRetry}
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors cursor-pointer disabled:opacity-60"
              >
                {busyRetry ? "Retrying…" : "Retry processing"}
              </button>
            </div>
          </div>
        ) : item.status === "Pending" || item.status === "Processing" ? (
          <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed max-w-[65ch]">
            {item.summary ||
              "Summarizing this link now. Its distilled notes will appear here as soon as processing completes."}
          </p>
        ) : (
          <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed max-w-[65ch]">
            {item.summary}
          </p>
        )}

        <div className="pt-space-md flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex flex-wrap items-center gap-space-sm">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:bg-surface-container-low transition-colors whitespace-nowrap"
            >
              <span>Open original</span>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                open_in_new
              </span>
            </a>

            <button
              type="button"
              disabled={busyRead}
              onClick={handleToggleRead}
              className={`inline-flex items-center gap-2 px-space-md py-2 rounded-lg font-label-lg text-label-lg shadow-sm transition-colors cursor-pointer whitespace-nowrap ${
                item.isRead
                  ? "bg-secondary-container text-on-secondary-fixed"
                  : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                {item.isRead ? "mark_email_unread" : "mark_email_read"}
              </span>
              <span>{item.isRead ? "Mark unread" : "Mark read"}</span>
            </button>

            <button
              type="button"
              onClick={() => onStudyItem(item)}
              className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">auto_stories</span>
              <span>Study this</span>
            </button>
          </div>

          <button
            type="button"
            disabled={busyDelete}
            onClick={handleDelete}
            aria-label="Delete saved item"
            title="Delete"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface-container-lowest text-on-surface-variant shadow-sm hover:bg-error-container hover:text-on-error-container transition-colors cursor-pointer disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </article>
    </div>
  );
}
