"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Mail, Send } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface NewsletterSignupFormProps {
  source: "footer" | "home-band";
  variant?: "compact" | "prominent";
  testIdPrefix?: string;
}

/**
 * Shared newsletter signup form & validation handler used in BOTH the Footer
 * and the prominent on-page Home Newsletter Signup band.
 */
export function NewsletterSignupForm({
  source,
  variant = "compact",
  testIdPrefix = source,
}: NewsletterSignupFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !EMAIL_PATTERN.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to subscribe right now.");
      }
      setStatus("done");
      setMessage(data.message || "Welcome to the Harvest Dispatch!");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Subscription failed.");
    }
  }

  const isProminent = variant === "prominent";

  return (
    <div>
      <form
        onSubmit={handleSubscribe}
        noValidate
        data-testid={`${testIdPrefix}-newsletter-form`}
        className={
          isProminent
            ? "flex flex-col gap-3 sm:flex-row"
            : "mt-4 flex gap-2"
        }
      >
        <div className="relative flex-1">
          {isProminent && (
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-crema-300/70" />
          )}
          <input
            type="email"
            required
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") {
                setStatus("idle");
                setMessage("");
              }
            }}
            placeholder="you@example.com"
            aria-label="Email address for Coffee Latitudes newsletter"
            data-testid={`${testIdPrefix}-newsletter-input`}
            className={
              isProminent
                ? "min-h-[48px] w-full rounded-full border border-white/25 bg-white/10 py-3 pl-11 pr-4 text-base text-white placeholder:text-crema-200/60 focus:border-crema-300 focus:outline-none focus:ring-2 focus:ring-crema-300/40"
                : "min-h-[44px] w-full rounded-full border border-white/20 bg-white/10 px-4 py-2 text-base text-white placeholder:text-crema-200/60 focus:border-crema-300 focus:outline-none sm:text-sm"
            }
          />
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          aria-label={isProminent ? "Subscribe to Newsletter" : "Sign Up"}
          data-testid={`${testIdPrefix}-newsletter-submit`}
          className={
            isProminent
              ? "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-terracotta-500 px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white shadow-md transition hover:bg-terracotta-400 disabled:opacity-60"
              : "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-terracotta-500 px-4 py-2.5 text-white transition hover:bg-terracotta-400 disabled:opacity-60"
          }
        >
          <Send className="h-4 w-4" />
          {isProminent && (
            <span>{status === "loading" ? "Joining..." : "Join the List"}</span>
          )}
        </button>
      </form>

      {message && (
        <p
          role={status === "error" ? "alert" : "status"}
          data-testid={`${testIdPrefix}-newsletter-message`}
          className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${
            status === "error" ? "text-terracotta-400" : "text-crema-300"
          }`}
        >
          {status === "done" && (
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          )}
          {status === "error" && (
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
          )}
          {message}
        </p>
      )}
    </div>
  );
}
