import React, { useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, Check, Mail, Trash2 } from "lucide-react";
import { ItemChat } from "../components/ItemChat";
import { ItemMeta } from "../components/ItemMeta";
import { StatusBadge } from "../components/StatusBadge";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Separator } from "../components/ui/separator";
import { errorMessage } from "../errors";
import type { SavedItem } from "../types";
import type { Chat } from "../useChat";

interface ItemViewProps {
  item: SavedItem;
  onBack: () => void;
  onToggleRead: (item: SavedItem) => Promise<void>;
  onStudyItem: (item: SavedItem) => Promise<void>;
  onRetryItem: (itemId: string) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
  onSaveNote: (messageId: string) => Promise<void>;
  chat: Chat;
}

export function ItemView({
  item,
  onBack,
  onToggleRead,
  onStudyItem,
  onRetryItem,
  onDeleteItem,
  onSaveNote,
  chat,
}: ItemViewProps) {
  const [busyRead, setBusyRead] = useState(false);
  const [busyDelete, setBusyDelete] = useState(false);
  const [busyStudy, setBusyStudy] = useState(false);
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
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-8 px-4 pt-8 pb-16 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10">
      <div>
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 mb-6 gap-1.5">
          <ArrowLeft className="size-4" />
          Library
        </Button>

        <article className="flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={item.status} />
            {item.isRead && !isProcessing && <Badge variant="outline">Read</Badge>}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance">{item.title}</h1>
          <div className="text-sm text-muted-foreground">
            <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
          </div>
          {item.type === "video" && item.embedUrl && (
            <div className="mt-2 aspect-video w-full max-w-[560px] overflow-hidden rounded-xl border bg-muted">
              <iframe
                src={item.embedUrl}
                title={item.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          )}
        </header>

        {isFailed ? (
          <div className="flex max-w-[65ch] flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
            <p className="text-sm text-destructive" role="alert">
              {item.isNote
                ? "This note couldn't be prepared for search. Save it again from the chat."
                : item.errorMessage || "We couldn't extract a summary from this link yet."}
            </p>
            {!item.isNote && (
              <div>
                <Button
                  size="sm"
                  disabled={busyRetry}
                  onClick={() =>
                    runAction(() => onRetryItem(item.id), setBusyRetry, "Couldn't retry. Try again.")
                  }
                >
                  {busyRetry ? "Retrying…" : "Retry processing"}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-[65ch]">
            <p className="text-base leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {isProcessing
                ? item.summary ||
                  "Summarizing this link now. Its distilled notes will appear here as soon as processing completes."
                : item.summary ||
                  "No summary was extracted. Open the original to read it there, or study it from the link."}
            </p>
          </div>
        )}

        {isFailed && item.isNote && (
          <p className="max-w-[65ch] text-base leading-relaxed whitespace-pre-wrap text-muted-foreground">
            {item.summary}
          </p>
        )}

        {actionError && (
          <p className="text-sm text-destructive" role="alert">
            {actionError}
          </p>
        )}

        <Separator />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {!item.isNote && (
              <Button variant="outline" asChild>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  Open original
                  <ArrowUpRight className="size-4" />
                </a>
              </Button>
            )}

            <Button
              variant={item.isRead ? "secondary" : "outline"}
              disabled={busyRead}
              aria-pressed={item.isRead}
              onClick={() =>
                runAction(
                  () => onToggleRead(item),
                  setBusyRead,
                  "Couldn't update read state. Try again."
                )
              }
            >
              {item.isRead ? <Mail className="size-4" /> : <Check className="size-4" />}
              {item.isRead ? "Mark unread" : "Mark read"}
            </Button>

            <Button
              disabled={busyStudy || item.status !== "Ready"}
              onClick={() =>
                runAction(() => onStudyItem(item), setBusyStudy, "Couldn't start a study chat. Try again.")
              }
            >
              <BookOpen className="size-4" />
              Study this
            </Button>
          </div>

          <Button
            variant="ghost"
            disabled={busyDelete}
            aria-label="Delete saved item"
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={() =>
              runAction(() => onDeleteItem(item.id), setBusyDelete, "Couldn't delete. Try again.")
            }
          >
            <Trash2 className="size-4" />
            {busyDelete ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </article>
      </div>

      <ItemChat
        item={item}
        chat={chat}
        onSaveNote={onSaveNote}
      />
    </div>
  );
}
