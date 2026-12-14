import type { SavedItem } from "../types";
import { ItemMeta } from "./ItemMeta";
import { StatusBadge } from "./StatusBadge";
import { activationProps } from "./itemActivation";

interface ItemCardProps {
  item: SavedItem;
  onOpenItem: (itemId: string) => void;
  onRetryItem: (itemId: string) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

export function ItemCard({ item, onOpenItem, onRetryItem, onDeleteItem }: ItemCardProps) {
  return (
    <article
      {...activationProps(() => onOpenItem(item.id))}
      className="group bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col justify-between gap-space-md hover:shadow-md transition-shadow cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary min-h-[212px]"
    >
      <div className="flex flex-col gap-space-sm">
        <div className="flex items-center justify-between gap-space-sm">
          <div className="w-10 h-10 rounded-lg bg-surface-container-highest shrink-0 flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
            <span className="material-symbols-outlined text-icon-lg">{item.icon}</span>
          </div>
          <StatusBadge status={item.status} />
        </div>

        <div className="flex flex-col gap-space-sm">
          <h2
            className={`font-title-md text-title-md line-clamp-2 ${
              item.isRead
                ? "text-secondary"
                : "text-on-surface group-hover:text-primary transition-colors"
            }`}
          >
            {item.title}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 leading-relaxed">
            {item.status === "Failed"
              ? item.errorMessage || "Could not extract page content on initial attempt."
              : item.summary ||
                (item.status === "Pending" || item.status === "Processing"
                  ? "Summarizing this link now. Distilled notes will appear once ready."
                  : "No summary yet.")}
          </p>
        </div>
      </div>

      <div className="pt-space-sm border-t border-outline-variant/30 flex items-center justify-between gap-space-sm">
        <p className="font-body-sm text-body-sm text-secondary truncate min-w-0">
          <ItemMeta parts={[item.author, item.domain, item.relativeTime]} />
        </p>

        {item.status === "Failed" && (
          <div
            className="shrink-0 flex items-center gap-space-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => void onRetryItem(item.id)}
              className="font-label-md text-label-md text-primary-container hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              Retry
            </button>
            <button
              type="button"
              aria-label="Delete"
              onClick={() => void onDeleteItem(item.id)}
              className="text-outline hover:text-error transition-colors flex items-center cursor-pointer rounded-sm"
            >
              <span className="material-symbols-outlined text-icon-sm">delete</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
