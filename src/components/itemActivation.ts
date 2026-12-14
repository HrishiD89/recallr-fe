import type { KeyboardEvent } from "react";

// Makes a non-button container behave like a button for mouse and keyboard users.
export function activationProps(onActivate: () => void) {
  return {
    onClick: onActivate,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActivate();
      }
    },
    tabIndex: 0,
    role: "button" as const,
  };
}
