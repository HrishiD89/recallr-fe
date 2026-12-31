import type { ChatSourceRef } from "../types";

interface AnswerTextProps {
  text: string;
  sources: ChatSourceRef[];
  className: string;
  /** Makes the [n] markers clickable. */
  onCite?: (sourceNumber: number) => void;
}

const CHIP =
  "mx-0.5 inline-flex size-4 items-center justify-center rounded-sm bg-foreground align-middle text-[10px] font-semibold text-background";

/** An answer with its [n] citation markers drawn as chips. */
export function AnswerText({ text, sources, className, onCite }: AnswerTextProps) {
  // shortcut: model markdown emphasis is dropped, not styled; add a renderer when formatting matters
  const parts = text.replace(/\*\*/g, "").split(/(\[\d+\])/g);

  return (
    <p className={`leading-relaxed whitespace-pre-wrap ${className}`}>
      {parts.map((part, index) => {
        const sourceNumber = Number(part.match(/^\[(\d+)\]$/)?.[1]);
        // Without a source of that number it is ordinary text, like arr[0].
        if (!sources.some((source) => source.number === sourceNumber)) return part;

        if (!onCite) {
          return (
            <span key={index} className={CHIP}>
              {sourceNumber}
            </span>
          );
        }
        return (
          <button
            key={index}
            type="button"
            onClick={() => onCite(sourceNumber)}
            aria-label={`Show source ${sourceNumber}`}
            className={`${CHIP} transition-opacity hover:opacity-80 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none`}
          >
            {sourceNumber}
          </button>
        );
      })}
    </p>
  );
}
