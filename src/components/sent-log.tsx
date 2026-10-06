"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authFetch } from "@/lib/auth-client";

interface SentEmail {
  id: string;
  to: string[];
  from: string;
  subject: string;
  created_at: string;
  last_event: string | null;
  message_id?: string | null;
}

const EVENT_STYLES: Record<string, string> = {
  delivered: "bg-emerald-950/60 text-emerald-300 border-emerald-800",
  opened: "bg-sky-950/60 text-sky-300 border-sky-800",
  clicked: "bg-violet-950/60 text-violet-300 border-violet-800",
  bounced: "bg-red-950/60 text-red-300 border-red-800",
  complained: "bg-orange-950/60 text-orange-300 border-orange-800",
  delivery_delayed: "bg-amber-950/60 text-amber-300 border-amber-800",
  sent: "bg-zinc-800 text-zinc-300 border-zinc-700",
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function SentLog() {
  const [emails, setEmails] = useState<SentEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewMeta, setPreviewMeta] = useState<SentEmail | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  const fetchEmails = useCallback(async (after?: string) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ limit: "25" });
      if (after) params.set("after", after);
      const res = await authFetch(`/api/emails?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load sent emails");

      if (after) {
        setEmails((prev) => [...prev, ...(data.emails || [])]);
      } else {
        setEmails(data.emails || []);
      }
      setHasMore(Boolean(data.has_more));
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  const counts = useMemo(() => {
    let sent = 0;
    let delivered = 0;
    let opened = 0;
    let clicked = 0;
    for (const e of emails) {
      const ev = (e.last_event || "sent").toLowerCase();
      sent += 1;
      if (ev === "delivered" || ev === "opened" || ev === "clicked") delivered += 1;
      if (ev === "opened" || ev === "clicked") opened += 1;
      if (ev === "clicked") clicked += 1;
    }
    return { sent, delivered, opened, clicked };
  }, [emails]);

  function loadMore() {
    if (emails.length === 0) return;
    const lastId = emails[emails.length - 1]?.id;
    if (lastId) fetchEmails(lastId);
  }

  async function openPreview(email: SentEmail) {
    setPreviewId(email.id);
    setPreviewMeta(email);
    setPreviewHtml(null);
    setPreviewError("");
    setPreviewLoading(true);
    try {
      const res = await authFetch(`/api/emails/${email.id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load content");
      setPreviewHtml(
        data.html ||
          data.text ||
          "<p style='padding:16px;color:#666'>No HTML body stored for this message.</p>"
      );
    } catch (err: any) {
      setPreviewError(err.message || "Preview failed");
    } finally {
      setPreviewLoading(false);
    }
  }

  function closePreview() {
    setPreviewId(null);
    setPreviewHtml(null);
    setPreviewMeta(null);
    setPreviewError("");
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
          <div className="text-2xl font-semibold text-zinc-100">{counts.sent}</div>
          <div className="text-xs text-zinc-500">Sent</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
          <div className="text-2xl font-semibold text-emerald-300">{counts.delivered}</div>
          <div className="text-xs text-zinc-500">Delivered</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
          <div className="text-2xl font-semibold text-sky-300">{counts.opened}</div>
          <div className="text-xs text-zinc-500">Opened</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
          <div className="text-2xl font-semibold text-violet-300">{counts.clicked}</div>
          <div className="text-xs text-zinc-500">Clicked</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-100">Sent emails</h2>
        <button
          type="button"
          onClick={() => fetchEmails()}
          disabled={loading}
          className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && emails.length === 0 && !error && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-6 py-12 text-center text-sm text-zinc-500">
          No sent emails yet. Send your first one from the Compose tab.
        </div>
      )}

      <ul className="space-y-3">
        {emails.map((email) => {
          const event = (email.last_event || "sent").toLowerCase();
          const badge =
            EVENT_STYLES[event] || "bg-zinc-800 text-zinc-300 border-zinc-700";

          return (
            <li
              key={email.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-zinc-100">
                    {email.subject || "(no subject)"}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-zinc-400">
                    To: {email.to?.join(", ") || "—"}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {formatDate(email.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${badge}`}
                  >
                    {event.replace(/_/g, " ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => openPreview(email)}
                    className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:border-violet-500 hover:text-violet-300"
                  >
                    View content
                  </button>
                </div>
              </div>
              <p className="mt-2 truncate font-mono text-[11px] text-zinc-600">
                {email.id}
              </p>
            </li>
          );
        })}
      </ul>

      {hasMore && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loading}
          className="w-full rounded-lg border border-zinc-700 py-2.5 text-sm text-zinc-400 hover:border-violet-500 hover:text-violet-300 disabled:opacity-50"
        >
          {loading ? "Loading…" : "Load more"}
        </button>
      )}

      {previewId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={closePreview}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-zinc-100">
                  {previewMeta?.subject || "(no subject)"}
                </p>
                <p className="truncate text-xs text-zinc-500">
                  To: {previewMeta?.to?.join(", ") || "—"} ·{" "}
                  {previewMeta ? formatDate(previewMeta.created_at) : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={closePreview}
                className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700"
              >
                Close
              </button>
            </div>
            <div className="min-h-[280px] flex-1 overflow-auto bg-white">
              {previewLoading && (
                <p className="p-6 text-sm text-zinc-500">Loading content…</p>
              )}
              {previewError && (
                <p className="p-6 text-sm text-red-500">{previewError}</p>
              )}
              {!previewLoading && !previewError && previewHtml && (
                <iframe
                  title="Email preview"
                  srcDoc={previewHtml}
                  sandbox=""
                  className="h-[70vh] w-full border-0"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
