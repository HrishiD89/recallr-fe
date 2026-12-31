interface ItemMetaProps {
  /** Parts are rendered joined by a middot; empty parts are dropped. */
  parts: Array<string | null | undefined>;
  className?: string;
}

// Author, domain and relative time separated by middots. The backend often
// returns an empty author string, so joining blindly leaves an orphan " · ".
export function ItemMeta({ parts, className = "" }: ItemMetaProps) {
  const visible = parts.map((p) => (p ?? "").trim()).filter(Boolean);
  return <span className={`font-mono ${className}`}>{visible.join(" · ")}</span>;
}
