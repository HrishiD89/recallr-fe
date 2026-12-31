import { Badge } from "../components/ui/badge";
import type { SavedItem } from "../types";

export function StatusBadge({ status }: { status: SavedItem["status"] }) {
  if (status === "Ready") {
    return (
      <Badge variant="secondary" className="gap-1.5 font-medium">
        <span className="size-1.5 rounded-full bg-foreground/50" aria-hidden="true" />
        Ready
      </Badge>
    );
  }
  if (status === "Processing") {
    return (
      <Badge variant="outline" className="gap-1.5 font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-foreground/40 animate-pulse" aria-hidden="true" />
        Processing
      </Badge>
    );
  }
  if (status === "Pending") {
    return (
      <Badge variant="outline" className="gap-1.5 font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-border" aria-hidden="true" />
        Pending
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="gap-1.5 border-destructive/40 font-medium text-destructive">
      <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />
      Failed
    </Badge>
  );
}
