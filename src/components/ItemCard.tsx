import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { ItemIcon } from "./ItemIcon";
import { ItemMeta } from "./ItemMeta";
import { StatusBadge } from "./StatusBadge";
import { activationProps } from "./itemActivation";
import type { SavedItem } from "../types";
import { Trash2 } from "lucide-react";

interface ItemCardProps {
  item: SavedItem;
  onOpenItem: (itemId: string) => void;
  onRetryItem: (itemId: string) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

export function ItemCard({ item, onOpenItem, onRetryItem, onDeleteItem }: ItemCardProps) {
  return (
    <Card
      {...activationProps(() => onOpenItem(item.id))}
      className="group min-h-[212px] cursor-pointer gap-4 p-4 text-left transition-colors hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <ItemIcon name={item.icon} className="size-4" />
        </div>
        <StatusBadge status={item.status} />
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <h2
          className={`line-clamp-2 text-balance font-semibold leading-snug tracking-tight ${
            item.isRead ? "text-muted-foreground" : "text-foreground"
          }`}
        >
          {item.title}
        </h2>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {item.status === "Failed"
            ? item.errorMessage || "Could not extract page content on initial attempt."
            : item.summary ||
              (item.status === "Pending" || item.status === "Processing"
                ? "Summarizing this link now. Distilled notes will appear once ready."
                : "No summary yet.")}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <p className="min-w-0 truncate text-xs text-muted-foreground">
          <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
        </p>

        {item.status === "Failed" && (
          <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
            {!item.isNote && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2"
                onClick={() => void onRetryItem(item.id)}
              >
                Retry
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground hover:text-destructive"
              aria-label="Delete"
              onClick={() => void onDeleteItem(item.id)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
