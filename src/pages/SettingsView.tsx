import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { AiSettings } from "../components/AiSettings";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Progress } from "../components/ui/progress";
import { Separator } from "../components/ui/separator";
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
    <div className="mx-auto w-full max-w-[680px] px-4 pt-8 pb-16">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Account</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">Personal reading room</p>
          <div className="flex items-center gap-2">
            <span className="text-sm">{user.username}</span>
            <Badge variant="secondary">{user.plan}</Badge>
          </div>
        </CardContent>

        <Separator />

        <div className="flex items-baseline justify-between gap-4 px-6">
          <h2 className="text-sm font-medium">Today</h2>
          <span className="font-mono text-sm tabular-nums">
            {user.plan === "PRO" ? "Unlimited" : `${user.savedToday} / ${user.bookmarkLimit}`}
          </span>
        </div>
        <CardContent className="flex flex-col gap-3">
          <Progress value={progressPct} aria-label="Links saved today" />
          <p className="text-sm text-muted-foreground">
            {totalSavedCount} {totalSavedCount === 1 ? "link" : "links"} saved in total across your
            library.
          </p>
        </CardContent>

        <Separator />

        <div className="px-6">
          <h2 className="text-sm font-medium">AI models</h2>
        </div>
        <CardContent>
          <AiSettings />
        </CardContent>

        <Separator />

        <div className="flex items-center justify-between gap-4 px-6">
          <h2 className="text-sm font-medium">Share</h2>
          {!user.shareRevoked && (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0"
              onClick={() => onOpenSharePreview(user.shareToken)}
            >
              Open shared view
            </Button>
          )}
        </div>
        <CardContent className="flex flex-col gap-3">
          {!user.shareRevoked ? (
            <div className="flex items-center gap-2">
              <Input readOnly value={shareUrl} className="font-mono text-xs" />
              <Button onClick={handleCopy} className="shrink-0">
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="outline"
                disabled={shareBusy}
                onClick={handleRevokeOrRegenerate}
                className="shrink-0"
              >
                {shareBusy ? "Revoking…" : "Revoke"}
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="flex-1 min-w-0 text-sm text-muted-foreground">No active link</span>
              <Button
                variant="outline"
                disabled={shareBusy}
                onClick={handleRevokeOrRegenerate}
                className="shrink-0"
              >
                {shareBusy ? "Creating…" : "Create share link"}
              </Button>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            {user.shareRevoked
              ? "Your previous share link is no longer active. Create a new link to share your reading list again."
              : "Anyone with this link can view your shared reading list. Revoking will immediately disable the current URL."}
          </p>
        </CardContent>

        <Separator />

        <CardContent className="flex flex-col gap-3">
          {actionError && (
            <p className="text-sm text-destructive" role="alert">
              {actionError}
            </p>
          )}
          <div>
            <Button
              variant="ghost"
              size="sm"
              disabled={signingOut}
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-destructive"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <span className="sr-only" role="status">
        {copied ? "Share link copied to clipboard" : ""}
      </span>
    </div>
  );
}
