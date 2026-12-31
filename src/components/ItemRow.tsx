import { Button } from "../components/ui/button";
import { ItemIcon } from "./ItemIcon";
import { ItemMeta } from "./ItemMeta";
import { StatusBadge } from "./StatusBadge";
import { activationProps } from "./itemActivation";
import type { SavedItem } from "../types";
import { Trash2 } from "lucide-react";

interface ItemRowProps {
  item: SavedItem;
  onOpenItem: (itemId: string) => void;
  onRetryItem: (itemId: string) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

export function ItemRow({ item, onOpenItem, onRetryItem, onDeleteItem }: ItemRowProps) {
  return (
    <article
      {...activationProps(() => onOpenItem(item.id))}
      className="flex h-[76px] w-full cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 text-left transition-colors hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <ItemIcon name={item.icon} className="size-4" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
        <h2
          className={`truncate font-medium ${
            item.isRead ? "text-muted-foreground" : "text-foreground"
          }`}
        >
          {item.title}
        </h2>
        <p className="truncate text-xs text-muted-foreground">
          <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
        </p>
      </div>

      {item.status === "Failed" ? (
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
          <StatusBadge status={item.status} />
        </div>
      ) : (
        <StatusBadge status={item.status} />
      )}
    </article>
  );
}
