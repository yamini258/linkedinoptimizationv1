'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function SequencesPage() {
  const [sequences, setSequences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [generating, setGenerating] = useState(null);
  const [expandedSeq, setExpandedSeq] = useState(null);
  const [form, setForm] = useState({ name: '', channel: 'linkedin' });

  const loadSequences = () => {
    api.getSequences()
      .then(setSequences)
      .catch(() => setSequences([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadSequences(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createSequence(form);
      setShowModal(false);
      setForm({ name: '', channel: 'linkedin' });
      loadSequences();
    } catch (err) { alert(err.message); }
  };

  const handleGenerate = async (id) => {
    setGenerating(id);
    try {
      await api.generateSteps(id, { channel: 'multi-channel', num_steps: 5, tone: 'professional' });
      loadSequences();
      setExpandedSeq(id);
    } catch (err) { alert(err.message); }
    finally { setGenerating(null); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this sequence?')) return;
    await api.deleteSequence(id);
    loadSequences();
  };

  const statusBadge = (status) => {
    const map = {
      draft: 'badge-amber', active: 'badge-emerald',
      paused: 'badge-rose', completed: 'badge-indigo',
    };
    return <span className={`badge ${map[status] || 'badge-amber'}`}>{status}</span>;
  };

  const channelIcon = (ch) => {
    const map = { linkedin_dm: '💬', linkedin_comment: '💭', email: '📧', follow_up: '🔄' };
    return map[ch] || '📨';
  };

  const approvalDot = (approved) => {
    if (approved === true) return 'approved';
    if (approved === false) return 'rejected';
    return 'pending';
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-in">
      <div className="flex-between page-header">
        <div>
          <h2>Outreach Sequences</h2>
          <p>Build and manage AI-generated multi-channel outreach campaigns</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Sequence</button>
      </div>

      {sequences.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📨</div>
          <h3>No sequences yet</h3>
          <p>Create your first outreach sequence and let AI generate the messaging</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {sequences.map((seq) => (
            <div className="card" key={seq.id}>
              <div className="flex-between" style={{ marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{seq.name}</h3>
                    {statusBadge(seq.status)}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
                    {seq.channel} · {seq.total_steps} steps · Created {new Date(seq.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleGenerate(seq.id)} disabled={generating === seq.id}>
                    {generating === seq.id ? '⏳ Generating...' : '🤖 AI Generate Steps'}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setExpandedSeq(expandedSeq === seq.id ? null : seq.id)}>
                    {expandedSeq === seq.id ? '▲ Collapse' : '▼ View Steps'}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(seq.id)}>🗑</button>
                </div>
              </div>

              {expandedSeq === seq.id && seq.steps && seq.steps.length > 0 && (
                <div className="timeline" style={{ marginTop: 16, paddingTop: 8 }}>
                  {seq.steps.map((step) => (
                    <div className="timeline-item" key={step.id}>
                      <div className={`timeline-dot ${approvalDot(step.approved)}`} />
                      <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: 14 }}>
                        <div className="flex-between" style={{ marginBottom: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span>{channelIcon(step.channel)}</span>
                            <span style={{ fontWeight: 600, fontSize: 13 }}>Step {step.step_order}</span>
                            <span className="badge badge-cyan" style={{ fontSize: 10 }}>{step.channel}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {step.delay_days > 0 && (
                              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+{step.delay_days} days</span>
                            )}
                            <span className={`badge ${step.approved === true ? 'badge-emerald' : step.approved === false ? 'badge-rose' : 'badge-amber'}`}>
                              {step.approved === true ? 'approved' : step.approved === false ? 'rejected' : 'pending'}
                            </span>
                          </div>
                        </div>
                        {step.subject && <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Subject: {step.subject}</div>}
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{step.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {expandedSeq === seq.id && (!seq.steps || seq.steps.length === 0) && (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 14 }}>
                  No steps yet. Click "AI Generate Steps" to create outreach messages.
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Create Sequence</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Sequence Name</label>
                <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Q1 LinkedIn Outreach" required />
              </div>
              <div className="form-group">
                <label>Channel</label>
                <select className="input" value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })}>
                  <option value="linkedin">LinkedIn</option>
                  <option value="email">Email</option>
                  <option value="multi-channel">Multi-Channel</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
