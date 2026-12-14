import React, { useState } from "react";
import { Eye, EyeOff } from 'lucide-react';
import { errorMessage } from "../errors";


interface LoginViewProps {
  onSignIn: (username: string, password: string) => Promise<void>;
  onSignUp: (username: string, password: string) => Promise<void>;
}

export function LoginView({ onSignIn, onSignUp }: LoginViewProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const isSignIn = mode === "signin";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isSignIn) {
        await onSignIn(username, password);
      } else {
        await onSignUp(username, password);
      }
    } catch (err) {
      setError(errorMessage(err, "Authentication failed."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-surface flex items-center justify-center p-margin">
      <div className="flex flex-col w-full items-center justify-center">
        <div className="w-full max-w-sm bg-surface-container-lowest rounded-xl shadow-sm p-space-xl flex flex-col gap-space-lg">
          <div className="flex flex-col gap-space-md">
            <div className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              recallr<span className="text-primary-container">.</span>
            </div>

            <div
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-space-xs bg-surface-container-low p-space-xs rounded-lg"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isSignIn}
                onClick={() => {
                  setMode("signin");
                  setError(null);
                }}
                className={`py-space-sm px-space-sm rounded-lg font-label-lg text-label-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isSignIn
                    ? "bg-surface-container-lowest text-on-surface shadow-sm"
                    : "text-secondary hover:text-on-surface"
                  }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isSignIn}
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className={`py-space-sm px-space-sm rounded-lg font-label-lg text-label-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${!isSignIn
                    ? "bg-surface-container-lowest text-on-surface shadow-sm"
                    : "text-secondary hover:text-on-surface"
                  }`}
              >
                Sign up
              </button>
            </div>
          </div>

          <form className="flex flex-col gap-space-md" onSubmit={handleSubmit}>
            <div className="relative flex flex-col gap-space-xs">
              <label
                className="font-label-md text-label-md text-on-surface-variant"
                htmlFor="username"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="reader"
                className="w-full min-h-[44px] bg-surface-container-low text-on-surface placeholder:text-secondary font-body-md text-body-md rounded-lg px-space-md py-space-sm focus:bg-surface-container transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <label
                className="font-label-md text-label-md text-on-surface-variant"
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignIn ? "current-password" : "new-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] bg-surface-container-low text-on-surface placeholder:text-secondary font-body-md text-body-md rounded-lg pl-space-md pr-space-xl py-space-sm focus:bg-surface-container transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center px-space-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="font-body-sm text-body-sm text-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary-container text-on-primary font-label-lg text-label-lg rounded-lg py-space-sm px-space-md hover:bg-primary transition-colors cursor-pointer mt-space-xs disabled:opacity-60 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {submitting
                ? isSignIn
                  ? "Signing in…"
                  : "Creating account…"
                : isSignIn
                  ? "Sign in"
                  : "Create account"}
            </button>

            <p className="font-body-sm text-body-sm text-secondary text-center text-pretty">
              {isSignIn
                ? "Enter your username and password to open your library."
                : "Choose a username and password to start your library."}
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
