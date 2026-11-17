"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export function AdminLoginForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const result = await authClient.signIn.email({ email: String(data.get("email")), password: String(data.get("password")), callbackURL: "/admin" });
      if (result.error) throw new Error(result.error.message || "Sign-in failed.");
      window.location.href = "/admin";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
      setBusy(false);
    }
  }
  return <form className="login-form" onSubmit={submit}>
    <label>Email address<input name="email" type="email" autoComplete="username" required maxLength={254} placeholder="name@company.com" /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required minLength={12} /></label>
    <p className="login-error" role="alert">{error}</p>
    <button className="button button-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}<span aria-hidden="true">↗</span></button>
  </form>;
}
