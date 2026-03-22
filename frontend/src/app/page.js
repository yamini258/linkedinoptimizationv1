'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

const FUNNEL_COLORS = ['#818cf8', '#22d3ee', '#34d399', '#fbbf24', '#fb7185'];
const FUNNEL_LABELS = ['New', 'Contacted', 'Replied', 'Qualified', 'Converted'];

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMetrics()
      .then(setMetrics)
      .catch(() => setMetrics(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading"><div className="spinner" /></div>
    );
  }

  const m = metrics || {
    total_profiles: 0, total_accounts: 0, total_leads: 0,
    active_sequences: 0, messages_pending: 0, messages_approved: 0,
    messages_sent: 0, funnel: { new: 0, contacted: 0, replied: 0, qualified: 0, converted: 0 }
  };

  const funnelKeys = ['new', 'contacted', 'replied', 'qualified', 'converted'];
  const maxFunnel = Math.max(...funnelKeys.map(k => m.funnel[k] || 0), 1);

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>ABM Dashboard</h2>
        <p>Overview of your LinkedIn outreach and automation pipeline</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card indigo">
          <div className="kpi-label">Total Profiles</div>
          <div className="kpi-value">{m.total_profiles}</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-label">Target Accounts</div>
          <div className="kpi-value">{m.total_accounts}</div>
        </div>
        <div className="kpi-card emerald">
          <div className="kpi-label">Leads Scored</div>
          <div className="kpi-value">{m.total_leads}</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-label">Active Sequences</div>
          <div className="kpi-value">{m.active_sequences}</div>
        </div>
        <div className="kpi-card rose">
          <div className="kpi-label">Pending Messages</div>
          <div className="kpi-value">{m.messages_pending}</div>
        </div>
        <div className="kpi-card violet">
          <div className="kpi-label">Messages Sent</div>
          <div className="kpi-value">{m.messages_sent}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>Lead Funnel</h3>
          <div className="funnel">
            {funnelKeys.map((key, i) => (
              <div className="funnel-step" key={key}>
                <span className="funnel-label">{FUNNEL_LABELS[i]}</span>
                <div
                  className="funnel-bar"
                  style={{
                    width: `${Math.max(((m.funnel[key] || 0) / maxFunnel) * 100, 10)}%`,
                    background: FUNNEL_COLORS[i],
                  }}
                >
                  {m.funnel[key] || 0}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>Message Pipeline</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Pending Approval</span>
              <span className="badge badge-amber">{m.messages_pending}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Approved</span>
              <span className="badge badge-emerald">{m.messages_approved}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Sent</span>
              <span className="badge badge-indigo">{m.messages_sent}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
