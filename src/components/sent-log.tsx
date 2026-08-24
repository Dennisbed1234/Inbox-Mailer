"use client";

import { useCallback, useEffect, useState } from "react";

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

export function SentLog({ password }: { password?: string }) {
  const [emails, setEmails] = useState<SentEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);

  const fetchEmails = useCallback(
    async (after?: string) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ limit: "25" });
        if (after) params.set("after", after);
        if (password) params.set("password", password);

        const res = await fetch(`/api/emails?${params.toString()}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load sent emails");
        }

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
    },
    [password]
  );

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  function loadMore() {
    if (emails.length === 0) return;
    const lastId = emails[emails.length - 1]?.id;
    if (lastId) fetchEmails(lastId);
  }

  return (
    <div className="space-y-4">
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
            EVENT_STYLES[event] ||
            "bg-zinc-800 text-zinc-300 border-zinc-700";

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
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${badge}`}
                >
                  {event.replace(/_/g, " ")}
                </span>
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
    </div>
  );
}
