"use client";

import { useState, useRef } from "react";
import { SentLog } from "@/components/sent-log";

const DEFAULT_HTML = `<div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111;">
  <h1 style="font-size: 22px; margin-bottom: 16px;">Hello</h1>
  <p style="line-height: 1.6; color: #333;">Write your message here.</p>
  <p style="margin-top: 32px; font-size: 14px; color: #666;">— InboxMailer</p>
</div>`;

type Mode = "html" | "welcome" | "notification" | "otp";
type Tab = "compose" | "sent";

interface Attachment {
  filename: string;
  content: string;
  contentType?: string;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("compose");
  const [mode, setMode] = useState<Mode>("html");
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [actionUrl, setActionUrl] = useState("https://example.com");
  const [actionLabel, setActionLabel] = useState("Get started");
  const [title, setTitle] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [meta, setMeta] = useState("");
  const [code, setCode] = useState("");

  const [brandName, setBrandName] = useState("InboxMailer");
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#7c3aed");
  const [footerText, setFooterText] = useState("Reliable delivery");
  const [supportUrl, setSupportUrl] = useState("");

  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [showBrand, setShowBrand] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const list = Array.from(files).slice(0, 5 - attachments.length);

    const converted = await Promise.all(
      list.map(
        (file) =>
          new Promise<Attachment>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const result = reader.result as string;
              const base64 = result.split(",")[1];
              resolve({
                filename: file.name,
                content: base64,
                contentType: file.type || undefined,
              });
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
      )
    );

    setAttachments((prev) => [...prev, ...converted].slice(0, 5));
  }

  function removeAttachment(index: number) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    const payload: Record<string, any> = {
      to,
      subject,
      password: password || undefined,
      brandName: brandName || undefined,
      logoUrl: logoUrl || undefined,
      primaryColor: primaryColor || undefined,
      footerText: footerText || undefined,
      supportUrl: supportUrl || undefined,
      attachments: attachments.length ? attachments : undefined,
    };

    if (mode === "html") {
      payload.html = html;
    } else {
      payload.template = mode;
      if (mode === "welcome") {
        payload.name = name || undefined;
        payload.actionUrl = actionUrl || undefined;
        payload.actionLabel = actionLabel || undefined;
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
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">InboxMailer</h1>
          <p className="mt-2 text-zinc-400">
            Simple, reliable transactional email that lands in the inbox.
          </p>
        </header>

        {/* Top tabs: Compose | Sent */}
        <div className="mb-8 flex gap-1 rounded-xl bg-zinc-900 p-1">
          {(
            [
              { id: "compose", label: "Compose" },
              { id: "sent", label: "Sent log" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === item.id
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "sent" ? (
          <SentLog password={password || undefined} />
        ) : (
          <>
            {/* Template mode selector */}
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
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">To</label>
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
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Your subject line"
                  className={inputClass}
                />
              </div>

              {mode === "html" && (
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">HTML Body</label>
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
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Name (optional)</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Action URL</label>
                    <input type="url" value={actionUrl} onChange={(e) => setActionUrl(e.target.value)} placeholder="https://example.com/dashboard" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Button label</label>
                    <input type="text" value={actionLabel} onChange={(e) => setActionLabel(e.target.value)} placeholder="Get started" className={inputClass} />
                  </div>
                </>
              )}

              {mode === "notification" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Title</label>
                    <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Something happened" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Message</label>
                    <textarea required rows={4} value={messageBody} onChange={(e) => setMessageBody(e.target.value)} placeholder="Details about the event…" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Meta (optional)</label>
                    <input type="text" value={meta} onChange={(e) => setMeta(e.target.value)} placeholder="2026-08-24 19:00 UTC" className={inputClass} />
                  </div>
                </>
              )}

              {mode === "otp" && (
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">Verification Code</label>
                  <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="482910" className={inputClass} />
                </div>
              )}

              {mode !== "html" && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <button
                    type="button"
                    onClick={() => setShowBrand(!showBrand)}
                    className="flex w-full items-center justify-between text-sm font-medium text-zinc-300"
                  >
                    <span>Branding & customization</span>
                    <span className="text-zinc-500">{showBrand ? "−" : "+"}</span>
                  </button>

                  {showBrand && (
                    <div className="mt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Brand name</label>
                          <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} className={inputClass} />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Primary color</label>
                          <div className="flex gap-2">
                            <input
                              type="color"
                              value={primaryColor}
                              onChange={(e) => setPrimaryColor(e.target.value)}
                              className="h-10 w-12 cursor-pointer rounded border border-zinc-700 bg-zinc-900"
                            />
                            <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className={inputClass} />
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Logo URL (optional)</label>
                        <input type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Footer text</label>
                        <input type="text" value={footerText} onChange={(e) => setFooterText(e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Support URL (optional)</label>
                        <input type="url" value={supportUrl} onChange={(e) => setSupportUrl(e.target.value)} placeholder="https://..." className={inputClass} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Attachments <span className="text-zinc-500">(max 5)</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={attachments.length >= 5}
                  className="w-full rounded-lg border border-dashed border-zinc-700 px-4 py-3 text-sm text-zinc-400 transition hover:border-violet-500 hover:text-violet-300 disabled:opacity-40"
                >
                  + Add files
                </button>

                {attachments.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {attachments.map((a, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between rounded-lg bg-zinc-900 px-3 py-2 text-sm"
                      >
                        <span className="truncate text-zinc-300">{a.filename}</span>
                        <button
                          type="button"
                          onClick={() => removeAttachment(i)}
                          className="ml-3 text-zinc-500 hover:text-red-400"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">Password (if protected)</label>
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
          </>
        )}

        <footer className="mt-16 border-t border-zinc-800 pt-8 text-center text-xs text-zinc-500">
          Powered by Resend + React Email · Domain authentication required for production inbox delivery
          <br />
          <span className="mt-1 inline-block">
            Preview templates: <code className="text-zinc-400">npm run email</code>
          </span>
        </footer>
      </div>
    </div>
  );
}
