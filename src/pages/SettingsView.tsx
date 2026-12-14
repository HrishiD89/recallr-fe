import React, { useState } from "react";
import { errorMessage } from "../errors";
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
  const [actionError, setActionError] = useState<string | null>(null);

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
    setActionError(null);
    setShareBusy(true);
    try {
      if (user.shareRevoked) {
        await onRegenerateShare();
      } else {
        await onRevokeShare();
      }
    } catch (err) {
      setActionError(errorMessage(err, "Couldn't update the share link. Try again."));
    } finally {
      setShareBusy(false);
    }
  };

  const handleSignOut = async () => {
    setActionError(null);
    setSigningOut(true);
    try {
      await onSignOut();
    } catch (err) {
      setActionError(errorMessage(err, "Couldn't sign out. Try again."));
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="w-full max-w-[680px] mx-auto px-space-lg pt-space-lg pb-space-xl">
      <header className="mb-space-xl">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Settings</h1>
      </header>

      <div className="flex flex-col">
        {/* 1) Account row */}
        <section className="py-space-lg flex items-center justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs min-w-0">
            <h2 className="font-title-md text-title-md text-on-surface">Account</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Personal reading room
            </p>
          </div>
          <div className="flex items-center gap-space-sm shrink-0">
            <span className="font-body-md text-body-md text-on-surface">{user.username}</span>
            <span className="px-space-sm py-0.5 rounded bg-secondary-container text-on-secondary-container font-label-sm text-label-sm tracking-wide">
              {user.plan}
            </span>
          </div>
        </section>

        <div className="h-px w-full bg-outline-variant/30" />

        {/* 2) Today row */}
        <section className="py-space-lg flex flex-col gap-space-md">
          <div className="flex items-baseline justify-between gap-space-md">
            <h2 className="font-title-md text-title-md text-on-surface">Today</h2>
            <span className="font-body-md text-body-md text-on-surface tabular-nums">
              {user.savedToday} / {user.bookmarkLimit}
            </span>
          </div>
          <div
            className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden"
            role="progressbar"
            aria-label="Links saved today"
            aria-valuemin={0}
            aria-valuemax={user.bookmarkLimit}
            aria-valuenow={user.savedToday}
          >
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

        <div className="h-px w-full bg-outline-variant/30" />

        {/* 3) Share row */}
        <section className="py-space-lg flex flex-col gap-space-md">
          <div className="flex items-center justify-between gap-space-md">
            <h2 className="font-title-md text-title-md text-on-surface">Share</h2>
            {!user.shareRevoked && (
              <button
                type="button"
                onClick={() => onOpenSharePreview(user.shareToken)}
                className="font-label-md text-label-md text-primary-container hover:text-primary transition-colors cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Open shared view
              </button>
            )}
          </div>

          {!user.shareRevoked ? (
            <div className="flex items-center justify-between gap-space-sm">
              <div className="flex-1 min-w-0 px-space-sm py-space-sm rounded-lg bg-surface-container-lowest shadow-sm flex items-center">
                <span className="font-body-sm text-body-sm text-on-surface-variant truncate select-all">
                  {shareUrl}
                </span>
              </div>
              <div className="flex items-center gap-space-xs shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="h-9 px-space-md rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  disabled={shareBusy}
                  onClick={handleRevokeOrRegenerate}
                  className="h-9 px-space-md rounded-lg bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:bg-surface-container-high transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {shareBusy ? "Revoking…" : "Revoke"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-space-sm">
              <span className="flex-1 min-w-0 font-body-sm text-body-sm text-on-surface-variant">
                No active link
              </span>
              <button
                type="button"
                disabled={shareBusy}
                onClick={handleRevokeOrRegenerate}
                className="h-9 px-space-md rounded-lg bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:bg-surface-container-high transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {shareBusy ? "Creating…" : "Create share link"}
              </button>
            </div>
          )}

          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {user.shareRevoked
              ? "Your previous share link is no longer active. Create a new link to share your reading list again."
              : "Anyone with this link can view your shared reading list. Revoking will immediately disable the current URL."}
          </p>
        </section>

        <div className="h-px w-full bg-outline-variant/30" />

        {/* Sign out action */}
        <div className="pt-space-lg flex flex-col gap-space-sm">
          {actionError && (
            <p className="font-body-sm text-body-sm text-error" role="alert">
              {actionError}
            </p>
          )}
          <div>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="font-label-lg text-label-lg text-on-surface-variant hover:text-error transition-colors cursor-pointer rounded-lg px-space-sm py-space-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 disabled:cursor-default"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </div>
      <span className="sr-only" role="status">
        {copied ? "Share link copied to clipboard" : ""}
      </span>
    </div>
  );
}
