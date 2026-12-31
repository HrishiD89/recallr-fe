import { ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import type { ChatMode, ChatStyle, SavedItem } from "../types";
import type { Chat } from "../useChat";

export const MODES: Record<ChatMode, string> = { LIBRARY: "Library", GENERAL: "General" };

const STYLES: Record<ChatStyle, string> = {
  NORMAL: "Normal",
  EXPLAIN: "Explain simply",
  QUIZ: "Quiz me",
  STUDY_GUIDE: "Study guide",
  CONNECT: "Connect ideas",
};

// The API accepts at most this many chosen items.
const MAX_CHOSEN = 50;

interface PickerProps {
  label: string;
  value: string;
  options: Record<string, string>;
  disabled: boolean;
  onChange: (value: string) => void;
}

function Picker({ label, value, options, disabled, onChange }: PickerProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={`${label}: ${options[value] ?? "loading"}`}
        >
          {options[value] ?? "…"}
          <ChevronDown className="size-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {Object.entries(options).map(([key, text]) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {text}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface ChatSettingsBarProps {
  chat: Chat;
  /** Leave out to hide the sources picker, as on the item page. */
  items?: SavedItem[];
  disabled: boolean;
}

/** Mode, style, sources and model of the open chat. */
export function ChatSettingsBar({ chat, items, disabled }: ChatSettingsBarProps) {
  const { thread, models } = chat;
  const readyItems = (items ?? []).filter((it) => it.status === "Ready");
  const modelKey = chat.model?.key ?? "";

  const toggleItem = (id: string) => {
    // Leaves out items deleted since they were chosen; the API would reject them.
    const chosen = readyItems.map((it) => it.id).filter((it) => thread.contentIds.includes(it));
    void chat.changeSettings({
      contentIds: chosen.includes(id) ? chosen.filter((it) => it !== id) : [...chosen, id],
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Picker
        label="Mode"
        value={thread.mode}
        options={MODES}
        disabled={disabled}
        onChange={(mode) => void chat.changeSettings({ mode: mode as ChatMode })}
      />
      <Picker
        label="Style"
        value={thread.style}
        options={STYLES}
        disabled={disabled}
        onChange={(style) => void chat.changeSettings({ style: style as ChatStyle })}
      />
      {items && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" disabled={disabled}>
              {thread.contentIds.length === 0
                ? "Whole library"
                : `${thread.contentIds.length} ${thread.contentIds.length === 1 ? "item" : "items"}`}
              <ChevronDown className="size-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-80 w-72 overflow-y-auto">
            <DropdownMenuCheckboxItem
              checked={thread.contentIds.length === 0}
              onCheckedChange={() => void chat.changeSettings({ contentIds: [] })}
            >
              Whole library
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            {readyItems.map((it) => {
              const checked = thread.contentIds.includes(it.id);
              return (
                <DropdownMenuCheckboxItem
                  key={it.id}
                  checked={checked}
                  disabled={!checked && thread.contentIds.length >= MAX_CHOSEN}
                  // Stay open so several items can be picked.
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={() => toggleItem(it.id)}
                >
                  <span className="truncate">{it.title}</span>
                </DropdownMenuCheckboxItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <Picker
        label="Model"
        value={modelKey}
        options={Object.fromEntries(models.map((m) => [m.key, m.label]))}
        disabled={disabled}
        onChange={(key) => void chat.changeSettings({ modelKey: key })}
      />
    </div>
  );
}
