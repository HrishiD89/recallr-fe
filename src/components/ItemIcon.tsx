import {
  BookOpen,
  Bookmark,
  CirclePlay,
  FileText,
  Globe,
  type LucideIcon,
} from "lucide-react";
import type { SavedItem } from "../types";

// The backend sends Material Symbols ligature names; map them onto lucide.
const ICONS: Record<SavedItem["icon"], LucideIcon> = {
  article: FileText,
  description: FileText,
  menu_book: BookOpen,
  play_circle: CirclePlay,
  web: Globe,
  bookmark: Bookmark,
};

export function ItemIcon({ name, className }: { name: SavedItem["icon"]; className?: string }) {
  const Icon = ICONS[name] ?? FileText;
  return <Icon className={className} aria-hidden="true" />;
}
