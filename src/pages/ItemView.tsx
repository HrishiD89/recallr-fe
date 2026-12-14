import React, { useState } from "react";
import { ItemMeta } from "../components/ItemMeta";
import { StatusBadge } from "../components/StatusBadge";
import { errorMessage } from "../errors";
import type { SavedItem } from "../types";

interface ItemViewProps {
  item: SavedItem;
  onBack: () => void;
  onToggleRead: (item: SavedItem) => Promise<void>;
  onStudyItem: (item: SavedItem) => void;
  onRetryItem: (itemId: string) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

const BUTTON_BASE =
  "inline-flex items-center gap-space-sm px-space-md py-space-sm rounded-lg font-label-lg text-label-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 disabled:cursor-default";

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
  const [actionError, setActionError] = useState<string | null>(null);

  const runAction = async (
    action: () => Promise<void>,
    setBusy: (busy: boolean) => void,
    fallback: string
  ) => {
    setActionError(null);
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setActionError(errorMessage(err, fallback));
    } finally {
      setBusy(false);
    }
  };

  const isProcessing = item.status === "Pending" || item.status === "Processing";
  const isFailed = item.status === "Failed";

  return (
    <div className="w-full max-w-[780px] mx-auto px-space-lg pt-space-lg pb-space-xl">
      <div className="mb-space-lg">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-space-sm font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors group cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="material-symbols-outlined text-icon-md transition-transform group-hover:-translate-x-0.5">
            arrow_back
          </span>
          <span>Library</span>
        </button>
      </div>

      <article className="flex flex-col gap-space-lg">
        <header className="flex flex-col gap-space-sm">
          <div className="flex flex-wrap items-center gap-space-sm">
            <StatusBadge status={item.status} />
            {item.isRead && !isProcessing && (
              <span className="font-label-md text-label-md text-secondary">Read</span>
            )}
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">{item.title}</h1>
          <div className="font-body-sm text-body-sm text-on-surface-variant">
            <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
          </div>
          {item.type === "video" && item.embedUrl && (
            <div className="mt-space-sm w-full max-w-[560px] aspect-video rounded-xl overflow-hidden bg-surface-container-low">
              <iframe
                src={item.embedUrl}
                title={item.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          )}
        </header>

        {isFailed ? (
          <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col gap-space-md max-w-[65ch]">
            <p className="font-body-md text-body-md text-error" role="alert">
              {item.errorMessage || "We couldn't extract a summary from this link yet."}
            </p>
            <div>
              <button
                type="button"
                disabled={busyRetry}
                onClick={() =>
                  runAction(() => onRetryItem(item.id), setBusyRetry, "Couldn't retry. Try again.")
                }
                className={`${BUTTON_BASE} bg-primary-container text-on-primary hover:bg-primary`}
              >
                {busyRetry ? "Retrying…" : "Retry processing"}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-space-sm max-w-[65ch]">
            {isProcessing && (
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                {item.summary ||
                  "Summarizing this link now. Its distilled notes will appear here as soon as processing completes."}
              </p>
            )}
            {!isProcessing && item.summary && (
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                {item.summary}
              </p>
            )}
            {!isProcessing && !item.summary && (
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                No summary was extracted. Open the original to read it there, or study it from the
                link.
              </p>
            )}
          </div>
        )}

        {actionError && (
          <p className="font-body-sm text-body-sm text-error" role="alert">
            {actionError}
          </p>
        )}

        <div className="pt-space-md border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex flex-wrap items-center gap-space-sm">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${BUTTON_BASE} bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low`}
            >
              <span>Open original</span>
              <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">
                open_in_new
              </span>
            </a>

            <button
              type="button"
              disabled={busyRead}
              onClick={() =>
                runAction(
                  () => onToggleRead(item),
                  setBusyRead,
                  "Couldn't update read state. Try again."
                )
              }
              aria-pressed={item.isRead}
              className={`${BUTTON_BASE} shadow-sm ${
                item.isRead
                  ? "bg-secondary-container text-on-surface hover:bg-surface-container-high"
                  : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">
                {item.isRead ? "mark_email_unread" : "mark_email_read"}
              </span>
              <span>{item.isRead ? "Mark unread" : "Mark read"}</span>
            </button>

            <button
              type="button"
              onClick={() => onStudyItem(item)}
              className={`${BUTTON_BASE} bg-primary-container text-on-primary hover:bg-primary`}
            >
              <span className="material-symbols-outlined text-icon-sm">auto_stories</span>
              <span>Study this</span>
            </button>
          </div>

          <button
            type="button"
            disabled={busyDelete}
            onClick={() =>
              runAction(() => onDeleteItem(item.id), setBusyDelete, "Couldn't delete. Try again.")
            }
            aria-label="Delete saved item"
            className="inline-flex items-center gap-space-sm px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 disabled:cursor-default"
          >
            <span className="material-symbols-outlined text-icon-md">delete</span>
            <span>{busyDelete ? "Deleting…" : "Delete"}</span>
          </button>
        </div>
      </article>
    </div>
  );
}
