"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppNav } from "@/components/nav";
import { AuthGate } from "@/components/auth-gate";
import { authFetch } from "@/lib/auth-client";

type Contact = {
  email: string;
  firstName?: string;
  lastName?: string;
  sendCount: number;
  lastSentAt: string;
  lastSubject: string;
  lastEvent: string;
  source?: "manual" | "sent" | "both";
  contactId?: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [adding, setAdding] = useState(false);
  const [addMsg, setAddMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [showAdd, setShowAdd] = useState(false);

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
        (c.firstName || "").toLowerCase().includes(q) ||
        (c.lastName || "").toLowerCase().includes(q) ||
        (c.lastSubject || "").toLowerCase().includes(q) ||
        (c.lastEvent || "").toLowerCase().includes(q) ||
        (c.source || "").toLowerCase().includes(q)
    );
  }, [contacts, query]);

  const manualCount = contacts.filter(
    (c) => c.source === "manual" || c.source === "both"
  ).length;

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setAddMsg(null);
    try {
      const res = await authFetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add contact");
      setAddMsg({ type: "ok", text: `Added ${data.contact?.email || email}` });
      setEmail("");
      setFirstName("");
      setLastName("");
      await load();
    } catch (err: any) {
      setAddMsg({ type: "err", text: err.message || "Failed to add" });
    } finally {
      setAdding(false);
    }
  }

  const exportCsv = () => {
    if (!filtered.length) return;
    const headers = [
      "Email",
      "First name",
      "Last name",
      "Send count",
      "Last subject",
      "Last event",
      "Source",
      "Last sent",
    ];
    const rows = filtered.map((c) => [
      c.email,
      c.firstName || "",
      c.lastName || "",
      c.sendCount,
      c.lastSubject || "",
      c.lastEvent || "",
      c.source || "sent",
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

  function sourceBadge(source?: string) {
    const s = (source || "sent").toLowerCase();
    if (s === "manual") return <span className="badge sent">manual</span>;
    if (s === "both") return <span className="badge delivered">sent + manual</span>;
    return <span className="badge opened">from sends</span>;
  }

  return (
    <AuthGate>
      <div className="shell">
        <AppNav />
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "end",
            justifyContent: "space-between",
            marginBottom: 22,
          }}
        >
          <div>
            <h1 className="page-title">Contacts</h1>
            <p className="page-subtitle">
              Unique recipients from Resend + contacts you add manually
              {!loading
                ? ` · ${filtered.length.toLocaleString()} of ${contacts.length.toLocaleString()}`
                : ""}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/analytics" className="btn-secondary">
              Analytics
            </Link>
            <Link href="/leads" className="btn-secondary">
              Leads
            </Link>
            <button type="button" className="btn-secondary" onClick={load}>
              Refresh
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={exportCsv}
              disabled={!filtered.length}
            >
              Export CSV
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowAdd((v) => !v)}
            >
              {showAdd ? "Hide form" : "+ Add contact"}
            </button>
          </div>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="card"
            style={{ marginBottom: 20, display: "grid", gap: 12 }}
          >
            <div
              style={{
                display: "grid",
                gap: 12,
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    color: "var(--muted)",
                    marginBottom: 6,
                  }}
                >
                  Email *
                </label>
                <input
                  type="email"
                  required
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    color: "var(--muted)",
                    marginBottom: 6,
                  }}
                >
                  First name
                </label>
                <input
                  type="text"
                  className="input"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    color: "var(--muted)",
                    marginBottom: 6,
                  }}
                >
                  Last name
                </label>
                <input
                  type="text"
                  className="input"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <button type="submit" className="btn-primary" disabled={adding}>
                {adding ? "Adding…" : "Save contact"}
              </button>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>
                Saved to Resend Contacts · appears here even before you send
              </span>
            </div>
            {addMsg ? (
              <div className={addMsg.type === "ok" ? "card" : "err"} style={{ color: addMsg.type === "ok" ? "var(--ok)" : undefined }}>
                {addMsg.text}
              </div>
            ) : null}
          </form>
        )}

        <div className="stat-grid" style={{ marginBottom: 16 }}>
          <div className="stat">
            <strong>{contacts.length}</strong>
            <span>Unique contacts</span>
          </div>
          <div className="stat">
            <strong>{contacts.reduce((s, c) => s + c.sendCount, 0)}</strong>
            <span>Total sends</span>
          </div>
          <div className="stat">
            <strong>{manualCount}</strong>
            <span>Manual / in Resend</span>
          </div>
          <div className="stat">
            <strong>{filtered.length}</strong>
            <span>Showing</span>
          </div>
        </div>

        {error ? (
          <div className="err" style={{ marginBottom: 16 }}>
            {error}
          </div>
        ) : null}

        <div style={{ marginBottom: 14 }}>
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search email, name, subject, status…"
          />
        </div>

        <div className="table-wrap">
          {loading ? (
            <div className="empty">Loading contacts…</div>
          ) : filtered.length === 0 ? (
            <div className="empty">
              {contacts.length === 0
                ? "No contacts yet. Add one above or send emails — recipients appear here from Resend."
                : "No matches for this search."}
            </div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Sends</th>
                  <th>Last subject</th>
                  <th>Status</th>
                  <th>Source</th>
                  <th>Last activity</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const name = [c.firstName, c.lastName].filter(Boolean).join(" ");
                  return (
                    <tr key={c.email}>
                      <td
                        style={{
                          fontFamily: "ui-monospace, monospace",
                          color: "var(--lemon)",
                          fontSize: 12,
                        }}
                      >
                        {c.email}
                      </td>
                      <td style={{ color: "var(--text)", fontSize: 13 }}>
                        {name || "—"}
                      </td>
                      <td>{c.sendCount}</td>
                      <td
                        style={{
                          maxWidth: 200,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          color: "var(--muted)",
                        }}
                      >
                        {c.lastSubject || "—"}
                      </td>
                      <td>
                        <span className={`badge ${(c.lastEvent || "").toLowerCase()}`}>
                          {(c.lastEvent || "sent").toLowerCase()}
                        </span>
                      </td>
                      <td>{sourceBadge(c.source)}</td>
                      <td
                        style={{
                          whiteSpace: "nowrap",
                          color: "var(--muted)",
                          fontSize: 12,
                        }}
                      >
                        {c.lastSentAt
                          ? new Date(c.lastSentAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AuthGate>
  );
}
