'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function InterventionsPage() {
  const [data, setData] = useState({ pending: [], count: 0 });
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  const loadPending = () => {
    api.getPendingInterventions()
      .then(setData)
      .catch(() => setData({ pending: [], count: 0 }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadPending(); }, []);

  const handleApprove = async (seqId, stepId) => {
    setProcessing(stepId);
    try {
      await api.approveStep(seqId, stepId, { approved: true });
      loadPending();
    } catch (err) { alert(err.message); }
    finally { setProcessing(null); }
  };

  const handleReject = async (seqId, stepId) => {
    setProcessing(stepId);
    try {
      await api.approveStep(seqId, stepId, { approved: false });
      loadPending();
    } catch (err) { alert(err.message); }
    finally { setProcessing(null); }
  };

  const handleBulkApprove = async () => {
    if (!confirm(`Approve all ${data.count} pending messages?`)) return;
    for (const item of data.pending) {
      try {
        await api.approveStep(item.step.sequence_id, item.step.id, { approved: true });
      } catch (_) { /* continue */ }
    }
    loadPending();
  };

  const handleBulkReject = async () => {
    if (!confirm(`Reject all ${data.count} pending messages?`)) return;
    for (const item of data.pending) {
      try {
        await api.approveStep(item.step.sequence_id, item.step.id, { approved: false });
      } catch (_) { /* continue */ }
    }
    loadPending();
  };

  const channelIcon = (ch) => {
    const map = { linkedin_dm: '💬', linkedin_comment: '💭', email: '📧', follow_up: '🔄' };
    return map[ch] || '📨';
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-in">
      <div className="flex-between page-header">
        <div>
          <h2>Manual Intervention</h2>
          <p>Review and approve AI-generated messages before they&apos;re sent</p>
        </div>
        {data.count > 0 && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-success btn-sm" onClick={handleBulkApprove}>✅ Approve All ({data.count})</button>
            <button className="btn btn-danger btn-sm" onClick={handleBulkReject}>❌ Reject All</button>
          </div>
        )}
      </div>

      {data.count === 0 ? (
        <div className="empty-state">
          <div className="icon">✋</div>
          <h3>All clear!</h3>
          <p>No messages pending approval. Generate some outreach sequences first.</p>
        </div>
      ) : (
        <div>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16, fontSize: 14 }}>
            <span className="badge badge-amber">{data.count}</span> messages awaiting review
          </p>

          {data.pending.map((item) => (
            <div className="intervention-card" key={item.step.id}>
              <div className="intervention-meta">
                <span style={{ fontSize: 20 }}>{channelIcon(item.step.channel)}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{item.sequence_name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Step {item.step.step_order} · {item.step.channel}
                    {item.step.delay_days > 0 && ` · +${item.step.delay_days} day delay`}
                  </div>
                </div>
              </div>

              {item.step.subject && (
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>
                  Subject: {item.step.subject}
                </div>
              )}

              <div className="intervention-content">
                {item.step.content}
              </div>

              <div className="intervention-actions">
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => handleApprove(item.step.sequence_id, item.step.id)}
                  disabled={processing === item.step.id}
                >
                  ✅ Approve
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleReject(item.step.sequence_id, item.step.id)}
                  disabled={processing === item.step.id}
                >
                  ❌ Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
