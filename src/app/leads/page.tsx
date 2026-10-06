"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppNav } from "@/components/nav";
import { AuthGate } from "@/components/auth-gate";
import { authFetch } from "@/lib/auth-client";

type Lead = {
  email: string;
  sendCount: number;
  lastSentAt: string;
  lastSubject: string;
  lastEvent: string;
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await authFetch("/api/leads");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setLeads(data.leads || []);
    } catch (e: any) {
      setError(e.message || "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        l.email.includes(q) ||
        (l.lastSubject || "").toLowerCase().includes(q);

      const ev = (l.lastEvent || "SENT").toUpperCase();
      const matchesStatus =
        statusFilter === "ALL" ||
        ev === statusFilter ||
        (statusFilter === "REACHED" &&
          ["SENT", "DELIVERED", "OPENED", "CLICKED"].includes(ev));

      return matchesQuery && matchesStatus;
    });
  }, [leads, query, statusFilter]);

  const opened = leads.filter((l) =>
    ["OPENED", "CLICKED"].includes((l.lastEvent || "").toUpperCase())
  ).length;
  const reached = leads.filter((l) =>
    ["SENT", "DELIVERED", "OPENED", "CLICKED"].includes(
      (l.lastEvent || "").toUpperCase()
    )
  ).length;

  const exportCsv = () => {
    if (!filtered.length) return;
    const headers = ["Email", "Sends", "Last subject", "Status", "Last sent"];
    const rows = filtered.map((l) => [
      l.email,
      l.sendCount,
      l.lastSubject || "",
      l.lastEvent || "",
      l.lastSentAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads_export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AuthGate>
    <div className="shell">
      <AppNav />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end", justifyContent: "space-between", marginBottom: 22 }}>
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="page-subtitle">
            Unique recipients built from inbox conversations (Resend)
            {!loading ? ` · ${filtered.length.toLocaleString()} showing` : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/contacts" className="btn-secondary">Contacts</Link>
          <Link href="/analytics" className="btn-secondary">Analytics</Link>
          <button type="button" className="btn-secondary" onClick={load}>Refresh</button>
          <button type="button" className="btn-secondary" onClick={exportCsv} disabled={!filtered.length}>Export CSV</button>
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 16 }}>
        <div className="stat"><strong>{leads.length}</strong><span>Unique leads</span></div>
        <div className="stat"><strong>{opened}</strong><span>Opened</span></div>
        <div className="stat ok"><strong>{reached}</strong><span>Reached</span></div>
        <div className="stat"><strong>{filtered.length}</strong><span>Showing</span></div>
      </div>

      {error ? <div className="err" style={{ marginBottom: 16 }}>{error}</div> : null}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search email or subject…"
        />
        <select
          className="input"
          style={{ width: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All statuses</option>
          <option value="OPENED">Opened</option>
          <option value="DELIVERED">Delivered</option>
          <option value="REACHED">Sent / reached</option>
          <option value="BOUNCED">Bounced</option>
          <option value="COMPLAINED">Complained</option>
        </select>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div className="empty">Loading leads…</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            {leads.length === 0
              ? "No leads yet. Send campaigns — recipients appear here from the sent inbox."
              : "No matches for this search or filter."}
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
              {filtered.map((lead) => (
                <tr key={lead.email}>
                  <td style={{ fontFamily: "ui-monospace, monospace", color: "var(--lemon)", fontSize: 12 }}>
                    {lead.email}
                  </td>
                  <td>{lead.sendCount}</td>
                  <td style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--muted)" }}>
                    {lead.lastSubject || "—"}
                  </td>
                  <td>
                    <span className={`badge ${(lead.lastEvent || "").toLowerCase()}`}>
                      {(lead.lastEvent || "sent").toLowerCase()}
                    </span>
                  </td>
                  <td style={{ whiteSpace: "nowrap", color: "var(--muted)", fontSize: 12 }}>
                    {new Date(lead.lastSentAt).toLocaleString()}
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
