import { Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import type { Chat } from "../useChat";

interface SuggestedQuestionsProps {
  chat: Chat;
  disabled: boolean;
  /** False when nothing is ready to suggest questions about. */
  available: boolean;
}

/** A button that asks for ideas, then the ideas themselves. */
export function SuggestedQuestions({ chat, disabled, available }: SuggestedQuestionsProps) {
  if (chat.suggestions.length === 0) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled={disabled || !available}
        title={chat.model?.ownKey ? undefined : "Uses one of today's questions"}
        onClick={() => void chat.suggest()}
      >
        <Sparkles className="size-4" />
        {chat.suggesting ? "Thinking of questions…" : "Suggest questions"}
      </Button>
    );
  }

  return (
    <div className="flex w-full max-w-[52ch] flex-col gap-2">
      {chat.suggestions.map((question) => (
        <Button
          key={question}
          variant="outline"
          disabled={disabled}
          className="h-auto justify-start py-2 text-left whitespace-normal"
          onClick={() => void chat.send(question)}
        >
          {question}
        </Button>
      ))}
    </div>
  );
}
