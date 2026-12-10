import React, { useState } from "react";
import type { UserProfile } from "../types";

interface SettingsViewProps {
  user: UserProfile;
  totalSavedCount: number;
  onRevokeShare: () => Promise<void>;
  onRegenerateShare: () => Promise<void>;
  onOpenSharePreview: (token: string) => void;
  onSignOut: () => Promise<void>;
}

export function SettingsView({
  user,
  totalSavedCount,
  onRevokeShare,
  onRegenerateShare,
  onOpenSharePreview,
  onSignOut,
}: SettingsViewProps) {
  const [copied, setCopied] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const shareUrl = `${window.location.origin}/share/${user.shareToken}`;
  const progressPct = Math.min(100, Math.round((user.savedToday / user.bookmarkLimit) * 100));

  const handleCopy = async () => {
    if (user.shareRevoked) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleRevokeOrRegenerate = async () => {
    setShareBusy(true);
    try {
      if (user.shareRevoked) {
        await onRegenerateShare();
      } else {
        await onRevokeShare();
      }
    } finally {
      setShareBusy(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="w-full max-w-[680px] mx-auto px-space-lg py-space-xl">
      <header className="mb-space-xl">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Settings</h1>
      </header>

      <div className="flex flex-col">
        {/* 1) Account row */}
        <section className="py-space-lg flex items-center justify-between gap-space-md">
          <div className="flex flex-col gap-1 min-w-0">
            <h2 className="font-title-md text-title-md text-on-surface">Account</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Personal reading room
            </p>
          </div>
          <div className="flex items-center gap-space-sm shrink-0">
            <span className="font-body-md text-body-md text-on-surface">{user.username}</span>
            <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-label-sm text-label-sm tracking-wide">
              {user.plan}
            </span>
          </div>
        </section>

        <div className="h-px w-full bg-outline-variant/40" />

        {/* 2) Today row */}
        <section className="py-space-lg flex flex-col gap-space-md">
          <div className="flex items-baseline justify-between gap-space-md">
            <h2 className="font-title-md text-title-md text-on-surface">Today</h2>
            <span className="font-body-md text-body-md text-on-surface tabular-nums">
              {user.savedToday} / {user.bookmarkLimit}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
            <div
              className="h-full rounded-full bg-primary-container transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {totalSavedCount} {totalSavedCount === 1 ? "link" : "links"} saved in total across your
            library.
          </p>
        </section>

        <div className="h-px w-full bg-outline-variant/40" />

        {/* 3) Share row */}
        <section className="py-space-lg flex flex-col gap-space-md">
          <div className="flex items-center justify-between gap-space-md">
            <h2 className="font-title-md text-title-md text-on-surface">Share</h2>
            {!user.shareRevoked && (
              <button
                type="button"
                onClick={() => onOpenSharePreview(user.shareToken)}
                className="font-label-md text-label-md text-primary-container hover:text-primary transition-colors cursor-pointer"
              >
                Open shared view
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-space-sm">
            <div className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-surface-container-lowest shadow-sm flex items-center">
              <span
                className={`font-body-sm text-body-sm text-on-surface-variant truncate select-all ${
                  user.shareRevoked ? "line-through opacity-60" : ""
                }`}
              >
                {user.shareRevoked ? "Share link revoked" : shareUrl}
              </span>
            </div>
            <div className="flex items-center gap-space-xs shrink-0">
              <button
                type="button"
                disabled={user.shareRevoked}
                onClick={handleCopy}
                className={`h-9 px-3.5 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors ${
                  user.shareRevoked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                disabled={shareBusy}
                onClick={handleRevokeOrRegenerate}
                className="h-9 px-3.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-60"
              >
                {user.shareRevoked ? "Regenerate" : "Revoke"}
              </button>
            </div>
          </div>

          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {user.shareRevoked
              ? "Your previous share link is no longer active. Regenerate to create a new link."
              : "Anyone with this link can view your shared reading list. Revoking will immediately disable the current URL."}
          </p>
        </section>

        <div className="h-px w-full bg-outline-variant/40" />

        {/* Sign out action */}
        <div className="pt-space-lg flex items-center">
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="font-label-lg text-label-lg text-on-surface-variant hover:text-error transition-colors cursor-pointer disabled:opacity-60"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
    </div>
  );
}
