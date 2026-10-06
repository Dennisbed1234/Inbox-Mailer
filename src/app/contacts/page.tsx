"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppNav } from "@/components/nav";
import { AuthGate } from "@/components/auth-gate";
import { authFetch } from "@/lib/auth-client";

type Contact = {
  email: string;
  sendCount: number;
  lastSentAt: string;
  lastSubject: string;
  lastEvent: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await authFetch("/api/contacts?limit=10000");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setContacts(data.contacts || []);
    } catch (e: any) {
      setError(e.message || "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.email.includes(q) ||
        (c.lastSubject || "").toLowerCase().includes(q) ||
        (c.lastEvent || "").toLowerCase().includes(q)
    );
  }, [contacts, query]);

  const exportCsv = () => {
    if (!filtered.length) return;
    const headers = ["Email", "Send count", "Last subject", "Last event", "Last sent"];
    const rows = filtered.map((c) => [
      c.email,
      c.sendCount,
      c.lastSubject || "",
      c.lastEvent || "",
      c.lastSentAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contacts_export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AuthGate>
    <div className="shell">
      <AppNav />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end", justifyContent: "space-between", marginBottom: 22 }}>
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="page-subtitle">
            Unique recipients from Resend conversations
            {!loading ? ` · ${filtered.length.toLocaleString()} of ${contacts.length.toLocaleString()}` : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/analytics" className="btn-secondary">Analytics</Link>
          <Link href="/leads" className="btn-secondary">Leads</Link>
          <button type="button" className="btn-secondary" onClick={load}>Refresh</button>
          <button type="button" className="btn-secondary" onClick={exportCsv} disabled={!filtered.length}>Export CSV</button>
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 16 }}>
        <div className="stat"><strong>{contacts.length}</strong><span>Unique contacts</span></div>
        <div className="stat"><strong>{contacts.reduce((s, c) => s + c.sendCount, 0)}</strong><span>Total sends</span></div>
        <div className="stat"><strong>{filtered.length}</strong><span>Showing</span></div>
      </div>

      {error ? <div className="err" style={{ marginBottom: 16 }}>{error}</div> : null}

      <div style={{ marginBottom: 14 }}>
        <input
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search email, subject, status…"
        />
      </div>

      <div className="table-wrap">
        {loading ? (
          <div className="empty">Loading contacts…</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            {contacts.length === 0
              ? "No contacts yet. Send emails and they appear here from Resend."
              : "No matches for this search."}
          </div>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>Email</th>
                <th>Sends</th>
                <th>Last subject</th>
                <th>Status</th>
                <th>Last sent</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.email}>
                  <td style={{ fontFamily: "ui-monospace, monospace", color: "var(--lemon)", fontSize: 12 }}>{c.email}</td>
                  <td>{c.sendCount}</td>
                  <td style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--muted)" }}>
                    {c.lastSubject || "—"}
                  </td>
                  <td>
                    <span className={`badge ${(c.lastEvent || "").toLowerCase()}`}>
                      {(c.lastEvent || "sent").toLowerCase()}
                    </span>
                  </td>
                  <td style={{ whiteSpace: "nowrap", color: "var(--muted)", fontSize: 12 }}>
                    {new Date(c.lastSentAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
    </AuthGate>
  );
}
