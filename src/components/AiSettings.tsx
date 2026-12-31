import React, { useEffect, useState } from "react";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import {
  addFavoriteModel,
  deleteAiKey,
  deleteFavoriteModel,
  fetchAiSettings,
  fetchProviderModels,
  saveAiKey,
} from "../api";
import { errorMessage } from "../errors";
import type { AiSettings as Settings, ProviderModel } from "../types";

// Lists can hold hundreds of models; typing narrows them down.
const MAX_SHOWN = 8;

/** The user's own API keys and favorite models. */
export function AiSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [providerKey, setProviderKey] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [models, setModels] = useState<ProviderModel[] | null>(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const provider = settings?.providers.find((p) => p.key === providerKey);
  const hint = provider?.hint;

  const show = (next: Settings) => {
    setSettings(next);
    setProviderKey(
      (current) => current || (next.providers.find((p) => p.hint) ?? next.providers[0])?.key || ""
    );
  };

  useEffect(() => {
    fetchAiSettings().then(show, (err) =>
      setError(errorMessage(err, "Couldn't load your AI settings."))
    );
  }, []);

  // Load the model list whenever a provider with a key is shown.
  useEffect(() => {
    setModels(null);
    setSearch("");
    if (!hint) return;
    let current = true;
    fetchProviderModels(providerKey).then(
      (list) => current && setModels(list),
      (err) => current && setError(errorMessage(err, "Couldn't load the models."))
    );
    return () => {
      current = false;
    };
  }, [providerKey, hint]);

  const run = async (action: () => Promise<Settings>): Promise<boolean> => {
    setError(null);
    setBusy(true);
    try {
      show(await action());
      return true;
    } catch (err) {
      setError(errorMessage(err, "Couldn't save. Try again."));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run(() => saveAiKey(providerKey, apiKey))) setApiKey("");
  };

  const handleRemoveKey = () => {
    if (!provider) return;
    const question = `Remove your ${provider.label} key and its favorite models?`;
    if (window.confirm(question)) void run(() => deleteAiKey(provider.key));
  };

  if (!settings) {
    return (
      <p className="text-sm text-muted-foreground" role={error ? "alert" : "status"}>
        {error ?? "Loading…"}
      </p>
    );
  }

  if (!settings.available) {
    return (
      <p className="text-sm text-muted-foreground">
        Using your own API key isn't set up on this server yet.
      </p>
    );
  }

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = (models ?? []).filter(
    (m) =>
      !settings.favorites.some((f) => f.provider === providerKey && f.model === m.model) &&
      words.every((word) => `${m.label} ${m.model}`.toLowerCase().includes(word))
  );

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        Use your own account with an AI provider for chat. Those questions don't count towards the
        daily limit, and the provider bills you. Your key is stored encrypted and never shown again.
      </p>

      <ToggleGroup
        type="single"
        variant="outline"
        value={providerKey}
        aria-label="AI provider"
        className="flex-wrap"
        onValueChange={(key) => {
          if (!key) return;
          setError(null);
          setApiKey("");
          setProviderKey(key);
        }}
      >
        {settings.providers.map((p) => (
          <ToggleGroupItem key={p.key} value={p.key} className="px-3">
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {provider && (
        <div className="flex flex-col gap-2">
          {hint && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm">
                Your key: <span className="font-mono text-xs">••••{hint}</span>
              </p>
              <Button variant="ghost" size="sm" disabled={busy} onClick={handleRemoveKey}>
                Remove
              </Button>
            </div>
          )}
          <form className="flex items-center gap-2" onSubmit={handleSaveKey}>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hint ? "Paste a new key to replace it" : "Paste your API key"}
              aria-label={`${provider.label} API key`}
              autoComplete="off"
              maxLength={500}
            />
            <Button type="submit" className="shrink-0" disabled={busy || !apiKey.trim()}>
              {busy ? "Checking…" : "Save key"}
            </Button>
          </form>
          <Button variant="link" size="sm" className="h-auto self-start p-0" asChild>
            <a href={provider.keysUrl} target="_blank" rel="noopener noreferrer">
              Get a key from {provider.label}
              <ArrowUpRight className="size-4" />
            </a>
          </Button>
        </div>
      )}

      {hint && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Add favorite models</h3>
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={models ? `Search ${models.length} models…` : "Loading models…"}
            aria-label={`Search ${provider?.label} models`}
            disabled={!models}
          />
          {models && (
            <ul className="flex flex-col">
              {found.slice(0, MAX_SHOWN).map((m) => (
                <li key={m.model} className="flex items-center justify-between gap-3 py-1">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm">{m.label}</span>
                    {m.label !== m.model && (
                      <span className="truncate font-mono text-xs text-muted-foreground">
                        {m.model}
                      </span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    disabled={busy}
                    aria-label={`Add ${m.label} to favorites`}
                    onClick={() => void run(() => addFavoriteModel(providerKey, m))}
                  >
                    <Plus className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {models && found.length === 0 && (
            <p className="text-sm text-muted-foreground">No models match.</p>
          )}
          {found.length > MAX_SHOWN && (
            <p className="text-xs text-muted-foreground">
              {found.length - MAX_SHOWN} more. Search to find them.
            </p>
          )}
        </div>
      )}

      {settings.favorites.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Your favorite models</h3>
          <ul className="flex flex-col">
            {settings.favorites.map((f, i) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm">{f.label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {settings.providers.find((p) => p.key === f.provider)?.label}
                  </span>
                  {i === 0 && <Badge variant="secondary">Default</Badge>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  disabled={busy}
                  aria-label={`Remove ${f.label} from favorites`}
                  onClick={() => void run(() => deleteFavoriteModel(f.id))}
                >
                  <X className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Chats use the first one unless you pick another model in the chat.
          </p>
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
