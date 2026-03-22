'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function ProfileAuditPage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [auditing, setAuditing] = useState(null);
  const [auditResults, setAuditResults] = useState(null);
  const [form, setForm] = useState({
    linkedin_url: '', full_name: '', headline: '', summary: '', industry: '', location: '', connections_count: 0,
  });

  const loadProfiles = () => {
    api.getProfiles()
      .then(setProfiles)
      .catch(() => setProfiles([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProfiles(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createProfile(form);
      setShowModal(false);
      setForm({ linkedin_url: '', full_name: '', headline: '', summary: '', industry: '', location: '', connections_count: 0 });
      loadProfiles();
    } catch (err) { alert(err.message); }
  };

  const handleAudit = async (id) => {
    setAuditing(id);
    setAuditResults(null);
    try {
      const result = await api.auditProfile(id);
      setAuditResults({ id, ...result });
      loadProfiles();
    } catch (err) { alert(err.message); }
    finally { setAuditing(null); }
  };

  const handlePositioning = async (id) => {
    setAuditing(id);
    try {
      await api.generatePositioning(id);
      loadProfiles();
    } catch (err) { alert(err.message); }
    finally { setAuditing(null); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this profile?')) return;
    await api.deleteProfile(id);
    loadProfiles();
  };

  const scoreColor = (score) => {
    if (score >= 80) return 'var(--accent-emerald)';
    if (score >= 60) return 'var(--accent-amber)';
    return 'var(--accent-rose)';
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-in">
      <div className="flex-between page-header">
        <div>
          <h2>Profile Audit</h2>
          <p>Audit LinkedIn profiles and generate positioning statements with AI</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Profile</button>
      </div>

      {profiles.length === 0 ? (
        <div className="empty-state">
          <div className="icon">👤</div>
          <h3>No profiles yet</h3>
          <p>Add a LinkedIn profile to get started with AI-powered auditing</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {profiles.map((p) => (
            <div className="card" key={p.id}>
              <div className="flex-between" style={{ marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700 }}>{p.full_name}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{p.headline || 'No headline'}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>{p.industry} · {p.location} · {p.connections_count} connections</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  {p.audit_score !== null && (
                    <div style={{
                      width: 64, height: 64, borderRadius: '50%',
                      border: `3px solid ${scoreColor(p.audit_score)}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20, fontWeight: 800, color: scoreColor(p.audit_score),
                    }}>
                      {Math.round(p.audit_score)}
                    </div>
                  )}
                </div>
              </div>

              {p.positioning_statement && (
                <div style={{
                  background: 'var(--bg-secondary)', padding: 16,
                  borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent-violet)',
                  marginBottom: 16, fontSize: 14, lineHeight: 1.6, fontStyle: 'italic',
                  color: 'var(--text-secondary)'
                }}>
                  "{p.positioning_statement}"
                </div>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleAudit(p.id)} disabled={auditing === p.id}>
                  {auditing === p.id ? '⏳ Auditing...' : '🔍 Run Audit'}
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => handlePositioning(p.id)} disabled={auditing === p.id}>
                  {auditing === p.id ? '⏳ ...' : '✨ Generate Positioning'}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Audit Results Modal */}
      {auditResults && (
        <div className="modal-overlay" onClick={() => setAuditResults(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Audit Results</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{
                textAlign: 'center', fontSize: 48, fontWeight: 800,
                color: scoreColor(auditResults.overall_score),
                padding: 16,
              }}>
                {Math.round(auditResults.overall_score)}<span style={{ fontSize: 18, color: 'var(--text-muted)' }}>/100</span>
              </div>
              {(auditResults.categories || []).map((cat, i) => (
                <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: 14 }}>
                  <div className="flex-between" style={{ marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{cat.category}</span>
                    <span style={{ fontWeight: 700, color: scoreColor(cat.score) }}>{cat.score}</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                    <div style={{ height: '100%', width: `${cat.score}%`, background: scoreColor(cat.score), borderRadius: 2, transition: 'width 1s ease' }} />
                  </div>
                  <ul style={{ marginTop: 8, paddingLeft: 16 }}>
                    {(cat.suggestions || []).map((s, j) => (
                      <li key={j} style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setAuditResults(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Profile Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add LinkedIn Profile</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>LinkedIn URL</label>
                <input className="input" value={form.linkedin_url} onChange={e => setForm({ ...form, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/..." required />
              </div>
              <div className="form-group">
                <label>Full Name</label>
                <input className="input" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="John Doe" required />
              </div>
              <div className="form-group">
                <label>Headline</label>
                <input className="input" value={form.headline} onChange={e => setForm({ ...form, headline: e.target.value })} placeholder="VP of Sales at..." />
              </div>
              <div className="form-group">
                <label>Summary</label>
                <textarea className="input" value={form.summary} onChange={e => setForm({ ...form, summary: e.target.value })} placeholder="Brief professional summary..." />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Industry</label>
                  <input className="input" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} placeholder="Technology" />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input className="input" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="San Francisco, CA" />
                </div>
              </div>
              <div className="form-group">
                <label>Connections</label>
                <input className="input" type="number" value={form.connections_count} onChange={e => setForm({ ...form, connections_count: parseInt(e.target.value) || 0 })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
