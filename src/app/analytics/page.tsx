"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AppNav } from "@/components/nav";
import { AuthGate } from "@/components/auth-gate";
import { authFetch } from "@/lib/auth-client";

type Totals = {
  total: number;
  sent: number;
  failed: number;
  delivered: number;
  opened: number;
  today: number;
  last7: number;
  uniqueContacts: number;
  openRate: number;
  failRate: number;
};

type DayRow = { date: string; sent: number; opened: number; failed: number };
type DomainRow = { name: string; count: number };

export default function AnalyticsPage() {
  const [totals, setTotals] = useState<Totals | null>(null);
  const [byDay, setByDay] = useState<DayRow[]>([]);
  const [topDomains, setTopDomains] = useState<DomainRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await authFetch("/api/analytics");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setTotals(data.totals || null);
      setByDay(data.byDay || []);
      setTopDomains(data.topDomains || []);
      setNote(data.note || "");
    } catch (e: any) {
      setError(e.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const maxDay = Math.max(1, ...byDay.map((d) => d.sent + d.failed));

  return (
    <AuthGate>
    <div className="shell">
      <AppNav />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end", justifyContent: "space-between", marginBottom: 22 }}>
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">
            Live volume from Resend sent inbox · delivery events only (no extra pixels)
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/contacts" className="btn-secondary">Contacts</Link>
          <Link href="/leads" className="btn-secondary">Leads</Link>
          <button type="button" className="btn-secondary" onClick={load}>Refresh</button>
        </div>
      </div>

      {error ? <div className="err" style={{ marginBottom: 16 }}>{error}</div> : null}
      {note ? <p style={{ color: "var(--muted)", fontSize: 12, marginBottom: 16 }}>{note}</p> : null}

      {loading && !totals ? (
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Loading analytics…</p>
      ) : (
        <>
          <div className="stat-grid" style={{ marginBottom: 16 }}>
            <div className="stat"><strong>{totals?.total ?? 0}</strong><span>Total logged</span></div>
            <div className="stat ok"><strong>{totals?.sent ?? 0}</strong><span>Sent / delivered</span></div>
            <div className="stat"><strong>{totals?.opened ?? 0}</strong><span>Opened (Resend)</span></div>
            <div className="stat bad"><strong>{totals?.failed ?? 0}</strong><span>Failed / bounce</span></div>
            <div className="stat"><strong>{totals?.openRate ?? 0}%</strong><span>Open rate</span></div>
            <div className="stat"><strong>{totals?.uniqueContacts ?? 0}</strong><span>Unique contacts</span></div>
          </div>

          <div className="stat-grid" style={{ marginBottom: 20, gridTemplateColumns: "repeat(2, 1fr)" }}>
            <div className="stat"><strong>{totals?.today ?? 0}</strong><span>Sent today (24h)</span></div>
            <div className="stat"><strong>{totals?.last7 ?? 0}</strong><span>Sent last 7 days</span></div>
          </div>

          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            <div className="card">
              <h2 style={{ margin: "0 0 14px", fontSize: 14, color: "var(--lemon)" }}>Volume · last 7 days</h2>
              {byDay.every((d) => d.sent === 0 && d.failed === 0) ? (
                <div className="empty">No sends in the last 7 days</div>
              ) : (
                <div style={{ display: "grid", gap: 12 }}>
                  {byDay.map((d) => (
                    <div key={d.date}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>
                        <span>{d.date}</span>
                        <span>{d.sent} sent · {d.opened} opened · {d.failed} failed</span>
                      </div>
                      <div className="bar">
                        <i style={{ width: `${Math.round((d.sent / maxDay) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h2 style={{ margin: "0 0 14px", fontSize: 14, color: "var(--lemon)" }}>Top domains</h2>
              {topDomains.length === 0 ? (
                <div className="empty">No domain data yet</div>
              ) : (
                <div style={{ display: "grid", gap: 12 }}>
                  {topDomains.map((d) => {
                    const max = topDomains[0]?.count || 1;
                    const pct = Math.round((d.count / max) * 100);
                    return (
                      <div key={d.name}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span style={{ color: "var(--text)" }}>{d.name}</span>
                          <span style={{ color: "var(--lemon)" }}>{d.count}</span>
                        </div>
                        <div className="bar"><i style={{ width: `${pct}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
    </AuthGate>
  );
}
