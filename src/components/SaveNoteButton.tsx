import { useState } from "react";
import { Check, NotebookPen } from "lucide-react";
import { Button } from "./ui/button";
import { errorMessage } from "../errors";

interface SaveNoteButtonProps {
  messageId: string;
  onSave: (messageId: string) => Promise<void>;
}

/** Saves one answer to the library as a note. */
export function SaveNoteButton({ messageId, onSave }: SaveNoteButtonProps) {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    setState("saving");
    try {
      await onSave(messageId);
      setState("saved");
    } catch (err) {
      setState("idle");
      setError(errorMessage(err, "Couldn't save the note. Try again."));
    }
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 text-muted-foreground"
        disabled={state !== "idle"}
        onClick={() => void save()}
      >
        {state === "saved" ? <Check className="size-4" /> : <NotebookPen className="size-4" />}
        {state === "saved" ? "Saved to library" : state === "saving" ? "Saving…" : "Save as note"}
      </Button>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
