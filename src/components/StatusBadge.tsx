import type { SavedItem } from "../types";

export function StatusBadge({ status }: { status: SavedItem["status"] }) {
  if (status === "Ready") {
    return (
      <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-primary-container font-label-md text-label-md whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
        Ready
      </span>
    );
  }
  if (status === "Processing") {
    return (
      <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low text-tertiary font-label-md text-label-md whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
        Processing
      </span>
    );
  }
  if (status === "Pending") {
    return (
      <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-outline" />
        Pending
      </span>
    );
  }
  return (
    <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container/60 text-error font-label-md text-label-md whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-error" />
      Failed
    </span>
  );
}
