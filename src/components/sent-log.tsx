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
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0, fontSize: 16, color: "var(--lemon)" }}>Sent emails</h2>
        <button type="button" onClick={() => fetchEmails()} disabled={loading} className="btn-secondary">
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && <div className="err">{error}</div>}

      {!loading && emails.length === 0 && !error && (
        <div className="empty">No sent emails yet. Send your first one from Compose.</div>
      )}

      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
        {emails.map((email) => {
          const event = (email.last_event || "sent").toLowerCase();
          return (
            <li key={email.id} className="card" style={{ padding: 14 }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>{email.subject || "(no subject)"}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--muted)" }}>
                    To: {email.to?.join(", ") || "—"}
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--muted)" }}>
                    {formatDate(email.created_at)}
                  </p>
                </div>
                <span className={`badge ${event}`}>{event.replace(/_/g, " ")}</span>
              </div>
              <p style={{ margin: "8px 0 0", fontFamily: "ui-monospace, monospace", fontSize: 11, color: "var(--muted)" }}>
                {email.id}
              </p>
            </li>
          );
        })}
      </ul>

      {hasMore && (
        <button type="button" onClick={loadMore} disabled={loading} className="btn-secondary" style={{ width: "100%", justifyContent: "center" }}>
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
