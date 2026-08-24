"use client";

import { useState } from "react";

const DEFAULT_HTML = `<div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111;">
  <h1 style="font-size: 22px; margin-bottom: 16px;">Hello</h1>
  <p style="line-height: 1.6; color: #333;">Write your message here.</p>
  <p style="margin-top: 32px; font-size: 14px; color: #666;">— InboxMailer</p>
</div>`;

type Mode = "html" | "welcome" | "notification" | "otp";

export default function Home() {
  const [mode, setMode] = useState<Mode>("html");
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [password, setPassword] = useState("");

  // Template fields
  const [name, setName] = useState("");
  const [actionUrl, setActionUrl] = useState("https://example.com");
  const [title, setTitle] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [meta, setMeta] = useState("");
  const [code, setCode] = useState("");

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    const payload: Record<string, any> = {
      to,
      subject,
      password: password || undefined,
    };

    if (mode === "html") {
      payload.html = html;
    } else {
      payload.template = mode;
      if (mode === "welcome") {
        payload.name = name || undefined;
        payload.actionUrl = actionUrl || undefined;
      } else if (mode === "notification") {
        payload.title = title;
        payload.message = messageBody;
        payload.meta = meta || undefined;
      } else if (mode === "otp") {
        payload.code = code;
      }
    }

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send");
      }

      setStatus("success");
      setMessage(`Email sent successfully (ID: ${data.id})`);
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message || "Something went wrong");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">InboxMailer</h1>
          <p className="mt-2 text-zinc-400">
            Simple, reliable transactional email that lands in the inbox.
          </p>
        </header>

        {/* Mode selector */}
        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              { id: "html", label: "Raw HTML" },
              { id: "welcome", label: "Welcome" },
              { id: "notification", label: "Notification" },
              { id: "otp", label: "OTP / Code" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                mode === item.id
                  ? "bg-violet-600 text-white"
                  : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              To
            </label>
            <input
              type="email"
              required
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="recipient@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Your subject line"
              className={inputClass}
            />
          </div>

          {/* Template-specific fields */}
          {mode === "html" && (
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                HTML Body
              </label>
              <textarea
                required
                rows={12}
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                className={`${inputClass} font-mono`}
              />
            </div>
          )}

          {mode === "welcome" && (
            <>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Name (optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Action URL
                </label>
                <input
                  type="url"
                  value={actionUrl}
                  onChange={(e) => setActionUrl(e.target.value)}
                  placeholder="https://example.com/dashboard"
                  className={inputClass}
                />
              </div>
            </>
          )}

          {mode === "notification" && (
            <>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Something happened"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Details about the event…"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Meta (optional)
                </label>
                <input
                  type="text"
                  value={meta}
                  onChange={(e) => setMeta(e.target.value)}
                  placeholder="2026-08-24 19:00 UTC"
                  className={inputClass}
                />
              </div>
            </>
          )}

          {mode === "otp" && (
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                Verification Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="482910"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Password (if protected)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave empty if no password set"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
          >
            {status === "loading" ? "Sending…" : "Send Email"}
          </button>
        </form>

        {message && (
          <div
            className={`mt-6 rounded-lg px-4 py-3 text-sm ${
              status === "success"
                ? "bg-emerald-950/50 text-emerald-300 border border-emerald-800"
                : "bg-red-950/50 text-red-300 border border-red-800"
            }`}
          >
            {message}
          </div>
        )}

        <footer className="mt-16 border-t border-zinc-800 pt-8 text-center text-xs text-zinc-500">
          Powered by Resend + React Email · Domain authentication required for
          production inbox delivery
          <br />
          <span className="mt-1 inline-block">
            Preview templates: <code className="text-zinc-400">npm run email</code>
          </span>
        </footer>
      </div>
    </div>
  );
}
