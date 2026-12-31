import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Plus } from "lucide-react";
import { AnswerText } from "./AnswerText";
import { ChatSettingsBar } from "./ChatSettingsBar";
import { SaveNoteButton } from "./SaveNoteButton";
import { SuggestedQuestions } from "./SuggestedQuestions";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import type { ChatMessage, ChatSourceRef, SavedItem } from "../types";
import type { Chat } from "../useChat";

interface ItemChatProps {
  item: SavedItem;
  chat: Chat;
  onSaveNote: (messageId: string) => Promise<void>;
}

export function ItemChat({ item, chat, onSaveNote }: ItemChatProps) {
  const { thread, messages, loading, sending, suggesting, error } = chat;
  const ready = item.status === "Ready";
  const [input, setInput] = useState("");
  const busy = loading || sending || suggesting || !ready;
  const lastId = messages[messages.length - 1]?.id;
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [lastId, sending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || busy) return;
    setInput("");
    if (!(await chat.send(trimmed))) setInput((typed) => typed || trimmed);
  };

  const renderAnswer = (msg: ChatMessage) => (
    <div className="flex flex-col gap-2">
      <AnswerText text={msg.content} sources={msg.sources ?? []} className="text-sm" />

      {msg.sources && msg.sources.length > 0 && (
        <div className="flex flex-col gap-1">
          {msg.sources.map((src: ChatSourceRef) => (
            <span
              key={src.number}
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <span className="flex size-4 shrink-0 items-center justify-center rounded-sm bg-muted font-mono text-[10px] tabular-nums">
                {src.number}
              </span>
              This item
            </span>
          ))}
        </div>
      )}

      <SaveNoteButton messageId={msg.id} onSave={onSaveNote} />
    </div>
  );

  return (
    <section
      aria-label="Ask about this item"
      className="flex max-h-[calc(100vh-8rem)] flex-col rounded-xl border bg-card lg:sticky lg:top-20"
    >
      <div className="flex items-start justify-between gap-2 border-b px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-medium tracking-tight">Ask about this item</h2>
          <p className="text-xs text-muted-foreground">
            {thread.mode === "LIBRARY"
              ? "Answers come only from this item."
              : "Answers also use the model's own knowledge, so check important facts."}
          </p>
        </div>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="-mr-2 shrink-0"
            disabled={busy}
            onClick={() => chat.openDraft({ contentIds: [item.id] })}
          >
            <Plus className="size-4" />
            New chat
          </Button>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4" aria-live="polite">
        {chat.hasEarlier && (
          <Button
            variant="outline"
            size="sm"
            className="self-center"
            disabled={busy}
            onClick={() => void chat.loadEarlier()}
          >
            Load earlier messages
          </Button>
        )}

        {loading && messages.length === 0 ? (
          <p className="text-sm text-muted-foreground" role="status">
            Loading this item's chat…
          </p>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm font-medium">Nothing asked yet</p>
            <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
              {ready
                ? "Ask what it argues, or for the detail behind a point it makes."
                : "You can ask about this item once it is ready."}
            </p>
            <SuggestedQuestions chat={chat} disabled={busy} available={ready} />
          </div>
        ) : (
          messages.map((msg) =>
            msg.role === "user" ? (
              <p
                key={msg.id}
                className="self-end rounded-xl rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-foreground"
              >
                {msg.content}
              </p>
            ) : (
              <div key={msg.id}>{renderAnswer(msg)}</div>
            )
          )
        )}

        {sending && (
          <div className="flex flex-col gap-2" role="status">
            <span className="text-xs text-muted-foreground">{thread.mode === "LIBRARY" ? "Reading this item…" : "Thinking…"}</span>
            <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-3 w-3/5 animate-pulse rounded bg-muted" />
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="flex flex-col gap-3 border-t p-3">
        <ChatSettingsBar chat={chat} disabled={busy} />
        <form className="flex items-center gap-2" onSubmit={handleSubmit}>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question…"
          aria-label={`Ask a question about ${item.title}`}
          className="h-9 text-sm disabled:opacity-40"
          disabled={busy}
          maxLength={4000}
        />
        <Button
          type="submit"
          size="icon"
          disabled={busy || !input.trim()}
          aria-label="Send question"
          className="size-9 shrink-0 rounded-lg"
        >
          <ArrowUp className="size-4" />
        </Button>
        </form>
      </div>
    </section>
  );
}
