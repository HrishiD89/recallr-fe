import React, { useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatSourceRef, UserProfile } from "../types";

interface ChatViewProps {
  messages: ChatMessage[];
  user: UserProfile;
  loading: boolean;
  sending: boolean;
  error: string | null;
  onSendMessage: (message: string) => Promise<void>;
  onOpenItem: (itemId: string) => void;
}

export function ChatView({
  messages,
  user,
  loading,
  sending,
  error,
  onSendMessage,
  onOpenItem,
}: ChatViewProps) {
  const [input, setInput] = useState("");
  const [highlightedSourceKey, setHighlightedSourceKey] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const sourceRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, sending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setInput("");
    await onSendMessage(trimmed);
  };

  const handleCitationClick = (msgId: string, citeNumber: number) => {
    const key = `${msgId}-${citeNumber}`;
    const el = sourceRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setHighlightedSourceKey(key);
      window.setTimeout(() => {
        setHighlightedSourceKey((curr) => (curr === key ? null : curr));
      }, 900);
    }
  };

  const renderProseWithCitations = (msg: ChatMessage) => {
    const parts = msg.content.split(/(\[\d+\])/g);
    return (
      <p className="font-body-lg text-body-lg text-on-surface leading-relaxed">
        {parts.map((part, idx) => {
          const match = part.match(/^\[(\d+)\]$/);
          if (!match) {
            return <React.Fragment key={idx}>{part}</React.Fragment>;
          }
          const num = Number(match[1]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCitationClick(msg.id, num)}
              className="inline-flex items-center justify-center w-5 h-5 rounded bg-primary-container text-on-primary font-label-sm text-label-sm align-middle mx-space-xs hover:bg-primary transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {num}
            </button>
          );
        })}
      </p>
    );
  };

  return (
    <div className="w-full max-w-[720px] mx-auto px-space-lg pt-space-lg flex flex-col justify-between min-h-[calc(100vh-3.5rem)]">
      <div className="flex flex-col">
        <div className="flex items-baseline justify-between pb-space-lg">
          <h1 className="font-headline-md text-headline-md text-on-surface">Chat</h1>
          <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
            {user.chatToday} / {user.ragLimit} today
          </span>
        </div>

        <div
          className="flex flex-col gap-space-xl py-space-md"
          id="chat-thread"
          aria-live="polite"
          aria-busy={sending}
        >
          {loading && messages.length === 0 ? (
            <div className="flex flex-col gap-space-md animate-pulse">
              <div className="self-end h-12 w-64 bg-surface-container-low rounded-xl" />
              <div className="h-28 w-full bg-surface-container-low rounded-xl" />
            </div>
          ) : messages.length === 0 ? (
            <div className="py-space-xl flex flex-col items-center gap-space-sm text-center">
              <span className="material-symbols-outlined text-icon-lg text-outline">
                forum
              </span>
              <p className="font-body-lg text-body-lg text-on-surface">
                Ask anything across the articles and videos in your library.
              </p>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[46ch]">
                Answers cite the saved items they draw from, so you can jump back to the source.
              </p>
            </div>
          ) : (
            messages.map((msg) =>
              msg.role === "user" ? (
                <div
                  key={msg.id}
                  className="self-end max-w-[82%] bg-surface-container-low text-on-surface rounded-xl px-space-lg py-space-md"
                >
                  <p className="font-body-lg text-body-lg text-on-surface">{msg.content}</p>
                </div>
              ) : (
                <div key={msg.id} className="flex flex-col gap-space-lg">
                  {renderProseWithCitations(msg)}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-col gap-space-sm pt-space-xs">
                      {msg.sources.map((src: ChatSourceRef) => {
                        const sourceKey = `${msg.id}-${src.number}`;
                        const isHighlighted = highlightedSourceKey === sourceKey;
                        return (
                          <button
                            key={sourceKey}
                            ref={(el) => {
                              sourceRefs.current[sourceKey] = el;
                            }}
                            type="button"
                            onClick={() => onOpenItem(src.itemId)}
                            className={`group shadow-sm rounded-xl p-space-md flex items-center justify-between gap-space-md hover:bg-surface-container-low transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                              isHighlighted
                                ? "bg-surface-container-low"
                                : "bg-surface-container-lowest"
                            }`}
                          >
                            <div className="flex items-center gap-space-md min-w-0">
                              <span className="w-7 h-7 rounded-lg bg-secondary-container text-primary-container font-label-md text-label-md flex items-center justify-center shrink-0 tabular-nums">
                                {src.number}
                              </span>
                              <div className="flex flex-col min-w-0">
                                <span className="font-title-md text-title-md text-on-surface truncate">
                                  {src.title}
                                </span>
                                <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                                  {src.domain}
                                </span>
                              </div>
                            </div>
                            <span className="material-symbols-outlined text-icon-md text-on-surface-variant group-hover:text-primary transition-colors shrink-0">
                              arrow_outward
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )
            )
          )}

          {sending && (
            <div className="flex flex-col gap-space-sm" role="status">
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Reading your library…
              </span>
              <div className="h-4 w-3/4 rounded bg-surface-container-low animate-pulse" />
              <div className="h-4 w-5/6 rounded bg-surface-container-low animate-pulse" />
              <div className="h-4 w-2/3 rounded bg-surface-container-low animate-pulse" />
            </div>
          )}

          {error && (
            <p className="font-body-sm text-body-sm text-error" role="alert">
              {error}
            </p>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      <div className="sticky bottom-0 pb-space-lg pt-space-md bg-surface/95 backdrop-blur-sm">
        <form className="flex items-center gap-space-sm" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about what you've saved…"
            aria-label="Ask anything about what you've saved"
            className="flex-1 min-h-[44px] bg-surface-container-lowest shadow-sm rounded-xl px-space-md py-space-sm font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="w-11 h-11 rounded-xl bg-primary-container text-on-primary flex items-center justify-center hover:bg-primary transition-colors shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-icon-lg">arrow_upward</span>
          </button>
        </form>
      </div>
    </div>
  );
}
