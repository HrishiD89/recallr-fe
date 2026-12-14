import type { SavedItem } from "../types";
import { ItemMeta } from "./ItemMeta";
import { StatusBadge } from "./StatusBadge";
import { activationProps } from "./itemActivation";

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
      className="h-[76px] w-full bg-surface-container-lowest rounded-xl shadow-sm px-space-md flex items-center gap-space-md hover:shadow-md transition-shadow cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="w-[44px] h-[44px] rounded-lg bg-surface-container-highest shrink-0 flex items-center justify-center text-secondary">
        <span className="material-symbols-outlined text-icon-lg">{item.icon}</span>
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <h2
          className={`font-label-lg text-label-lg truncate ${
            item.isRead ? "text-secondary" : "text-on-surface"
          }`}
        >
          {item.title}
        </h2>
        <p className="font-body-sm text-body-sm text-secondary truncate">
          <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
        </p>
      </div>

      {item.status === "Failed" ? (
        <div
          className="shrink-0 flex items-center gap-space-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => void onRetryItem(item.id)}
            className="font-body-sm text-body-sm text-primary-container hover:text-primary transition-colors cursor-pointer"
          >
            Retry
          </button>
          <button
            type="button"
            aria-label="Delete"
            onClick={() => void onDeleteItem(item.id)}
            className="text-outline hover:text-error transition-colors flex items-center cursor-pointer rounded-sm"
          >
            <span className="material-symbols-outlined text-icon-md">delete</span>
          </button>
          <StatusBadge status={item.status} />
        </div>
      ) : (
        <StatusBadge status={item.status} />
      )}
    </article>
  );
}
