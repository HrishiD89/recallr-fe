import { MoreHorizontal, Plus } from "lucide-react";
import { MODES } from "./ChatSettingsBar";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { cn } from "../lib/utils";
import type { Conversation } from "../types";

interface ChatHistoryProps {
  conversations: Conversation[];
  openId: string | null;
  /** Null starts a new chat. */
  onOpen: (id: string | null) => void;
  onRename: (id: string, title: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ChatHistory({
  conversations,
  openId,
  onOpen,
  onRename,
  onDelete,
}: ChatHistoryProps) {
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" size="sm" onClick={() => onOpen(null)} className="justify-start">
        <Plus className="size-4" />
        New chat
      </Button>
      {conversations.length === 0 ? (
        <p className="px-2 text-sm text-muted-foreground">Your chats will appear here.</p>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {conversations.map((c) => (
            <li
              key={c.id}
              className={cn(
                "flex items-center rounded-lg transition-colors hover:bg-accent/50",
                c.id === openId && "bg-accent"
              )}
            >
              <button
                type="button"
                onClick={() => onOpen(c.id)}
                aria-current={c.id === openId ? "page" : undefined}
                className="flex min-w-0 flex-1 flex-col rounded-lg px-2 py-1.5 text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="truncate text-sm">{c.title}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {MODES[c.mode]} · {c.relativeTime}
                </span>
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0 text-muted-foreground"
                    aria-label={`Options for ${c.title}`}
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() => {
                      const title = window.prompt("Rename chat", c.title)?.trim().slice(0, 200);
                      if (title) void onRename(c.id, title);
                    }}
                  >
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => {
                      if (window.confirm(`Delete "${c.title}"? This can't be undone.`)) {
                        void onDelete(c.id);
                      }
                    }}
                  >
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
