"use client";

import { useState, useRef } from "react";
import { SentLog } from "@/components/sent-log";
import { AppNav } from "@/components/nav";
import { AuthGate } from "@/components/auth-gate";
import { authFetch, getMailerPassword } from "@/lib/auth-client";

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
  const [html, setHtml] = useState("");
  const [showPreview, setShowPreview] = useState(true);

  const [name, setName] = useState("");
  const [actionUrl, setActionUrl] = useState("https://cryptobyt.online");
  const [actionLabel, setActionLabel] = useState("Get started");
  const [title, setTitle] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [meta, setMeta] = useState("");
  const [code, setCode] = useState("");

  const [brandName, setBrandName] = useState("CryptoByt");
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#c7ff45");
  const [footerText, setFooterText] = useState("CryptoByt · invest wisely");
  const [supportUrl, setSupportUrl] = useState("https://cryptobyt.online");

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
      password: getMailerPassword() || undefined,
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
      const res = await authFetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      setStatus("success");
      setMessage(`Email sent successfully (ID: ${data.id})`);
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message || "Something went wrong");
    }
  }

  const inputClass = "input";

  return (
    <AuthGate>
      <div className="shell">
        <AppNav />
        <header style={{ marginBottom: 24 }}>
          <h1 className="page-title">Compose</h1>
          <p className="page-subtitle">
            Send transactional mail for CryptoByt · Resend handles opens & delivery
          </p>
        </header>

        <div style={{ display: "flex", gap: 8, marginBottom: 20, padding: 6, borderRadius: 12, border: "1px solid var(--border)", background: "var(--bg1)" }}>
          {([
            { id: "compose", label: "Compose" },
            { id: "sent", label: "Sent log" },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={tab === item.id ? "btn-primary" : "btn-secondary"}
              style={{ flex: 1, justifyContent: "center" }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "sent" ? (
          <SentLog />
        ) : (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {([
                { id: "html", label: "Raw HTML" },
                { id: "welcome", label: "Welcome" },
                { id: "notification", label: "Notification" },
                { id: "otp", label: "OTP / Code" },
              ] as const).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={mode === item.id ? "btn-primary" : "btn-secondary"}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="card" style={{ display: "grid", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>To</label>
                <input type="email" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="recipient@example.com" className={inputClass} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Subject</label>
                <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Your subject line" className={inputClass} />
              </div>

              {mode === "html" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <label style={{ fontSize: 12, color: "var(--muted)" }}>HTML Body</label>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: "6px 10px", fontSize: 12 }}
                      onClick={() => setShowPreview((v) => !v)}
                    >
                      {showPreview ? "Hide preview" : "Show preview"}
                    </button>
                  </div>
                  <textarea
                    required
                    rows={12}
                    value={html}
                    onChange={(e) => setHtml(e.target.value)}
                    placeholder="Paste or write your HTML email here…"
                    className={inputClass}
                    style={{ fontFamily: "ui-monospace, monospace" }}
                  />
                  {showPreview && (
                    <div style={{ marginTop: 12 }}>
                      <p style={{ margin: "0 0 8px", fontSize: 12, color: "var(--muted)" }}>Live preview</p>
                      <div
                        style={{
                          border: "1px solid var(--border)",
                          borderRadius: 12,
                          overflow: "hidden",
                          background: "#fff",
                          minHeight: 180,
                        }}
                      >
                        {html.trim() ? (
                          <iframe
                            title="HTML preview"
                            srcDoc={html}
                            sandbox=""
                            style={{ width: "100%", height: 360, border: 0 }}
                          />
                        ) : (
                          <p style={{ padding: 24, margin: 0, color: "#888", fontSize: 14 }}>
                            Preview appears here when you add HTML.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {mode === "welcome" && (
                <>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Name (optional)</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Action URL</label>
                    <input type="url" value={actionUrl} onChange={(e) => setActionUrl(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Button label</label>
                    <input type="text" value={actionLabel} onChange={(e) => setActionLabel(e.target.value)} className={inputClass} />
                  </div>
                </>
              )}

              {mode === "notification" && (
                <>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Title</label>
                    <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Message</label>
                    <textarea required rows={4} value={messageBody} onChange={(e) => setMessageBody(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Meta (optional)</label>
                    <input type="text" value={meta} onChange={(e) => setMeta(e.target.value)} className={inputClass} />
                  </div>
                </>
              )}

              {mode === "otp" && (
                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Verification Code</label>
                  <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} className={inputClass} />
                </div>
              )}

              {mode !== "html" && (
                <div style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 14 }}>
                  <button type="button" onClick={() => setShowBrand(!showBrand)} className="btn-secondary" style={{ width: "100%", justifyContent: "space-between" }}>
                    <span>Branding</span>
                    <span>{showBrand ? "−" : "+"}</span>
                  </button>
                  {showBrand && (
                    <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
                      <input className="input" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Brand name" />
                      <input className="input" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} placeholder="#c7ff45" />
                      <input className="input" type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="Logo URL" />
                      <input className="input" value={footerText} onChange={(e) => setFooterText(e.target.value)} placeholder="Footer text" />
                      <input className="input" type="url" value={supportUrl} onChange={(e) => setSupportUrl(e.target.value)} placeholder="Support URL" />
                    </div>
                  )}
                </div>
              )}

              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Attachments (max 5)</label>
                <input ref={fileInputRef} type="file" multiple style={{ display: "none" }} onChange={(e) => handleFiles(e.target.files)} />
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={attachments.length >= 5} className="btn-secondary" style={{ width: "100%", justifyContent: "center" }}>
                  + Add files
                </button>
                {attachments.length > 0 && (
                  <ul style={{ marginTop: 10, padding: 0, listStyle: "none", display: "grid", gap: 6 }}>
                    {attachments.map((a, i) => (
                      <li key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", background: "var(--bg1)", borderRadius: 10, fontSize: 13 }}>
                        <span>{a.filename}</span>
                        <button type="button" onClick={() => removeAttachment(i)} style={{ color: "var(--danger)", background: "none", border: 0, cursor: "pointer" }}>Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button type="submit" disabled={status === "loading"} className="btn-primary" style={{ width: "100%" }}>
                {status === "loading" ? "Sending…" : "Send Email"}
              </button>
            </form>

            {message && (
              <div className={status === "success" ? "card" : "err"} style={{ marginTop: 16, color: status === "success" ? "var(--ok)" : undefined }}>
                {message}
              </div>
            )}
          </>
        )}

        <footer style={{ marginTop: 40, borderTop: "1px solid var(--border)", paddingTop: 20, textAlign: "center", fontSize: 12, color: "var(--muted)" }}>
          CryptoByt Mailer · Resend delivery tracking · no extra open pixels
        </footer>
      </div>
    </AuthGate>
  );
}
