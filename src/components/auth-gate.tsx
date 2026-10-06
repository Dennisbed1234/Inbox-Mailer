"use client";

import { useEffect, useState } from "react";
import {
  getMailerPassword,
  setMailerPassword,
  clearMailerPassword,
} from "@/lib/auth-client";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [required, setRequired] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth");
        const data = await res.json();
        const needs = Boolean(data.passwordRequired);
        setRequired(needs);
        if (!needs) {
          setAuthed(true);
          setReady(true);
          return;
        }
        const saved = getMailerPassword();
        if (saved) {
          const check = await fetch("/api/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: saved }),
          });
          if (check.ok) {
            setAuthed(true);
          } else {
            clearMailerPassword();
          }
        }
      } catch {
        /* ignore */
      } finally {
        setReady(true);
      }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Invalid password");
      }
      setMailerPassword(password);
      setAuthed(true);
    } catch (err: any) {
      setError(err.message || "Invalid password");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <div className="shell" style={{ paddingTop: 80, textAlign: "center", color: "var(--muted)" }}>
        Loading…
      </div>
    );
  }

  if (!authed && required) {
    return (
      <div className="shell" style={{ maxWidth: 420, paddingTop: 80 }}>
        <div className="card" style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--lemon)", fontWeight: 700 }}>
            CryptoByt Mailer
          </p>
          <h1 className="page-title" style={{ marginTop: 12, fontSize: "1.4rem" }}>
            Enter password
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 20 }}>
            Protects compose, analytics, contacts, and leads
          </p>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, textAlign: "left" }}>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mailer password"
              autoFocus
              required
            />
            {error ? <div className="err">{error}</div> : null}
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Checking…" : "Unlock"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
