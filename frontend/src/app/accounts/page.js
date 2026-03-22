'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDiscover, setShowDiscover] = useState(false);
  const [discovered, setDiscovered] = useState([]);
  const [discovering, setDiscovering] = useState(false);
  const [form, setForm] = useState({
    company_name: '', industry: '', website: '', employee_count: 0, revenue_range: '', notes: '',
  });
  const [discoverForm, setDiscoverForm] = useState({ industry: '', criteria: '', count: 5 });

  const loadAccounts = () => {
    api.getAccounts()
      .then(setAccounts)
      .catch(() => setAccounts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAccounts(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createAccount(form);
      setShowModal(false);
      setForm({ company_name: '', industry: '', website: '', employee_count: 0, revenue_range: '', notes: '' });
      loadAccounts();
    } catch (err) { alert(err.message); }
  };

  const handleDiscover = async (e) => {
    e.preventDefault();
    setDiscovering(true);
    setDiscovered([]);
    try {
      const result = await api.discoverAccounts(discoverForm);
      setDiscovered(result.accounts || []);
    } catch (err) { alert(err.message); }
    finally { setDiscovering(false); }
  };

  const handleAddDiscovered = async (acc) => {
    try {
      await api.createAccount({
        company_name: acc.company_name,
        industry: acc.industry,
        website: acc.website || '',
        employee_count: acc.employee_count || 0,
        revenue_range: acc.revenue_range || '',
        notes: acc.reason || '',
      });
      setDiscovered(prev => prev.filter(a => a.company_name !== acc.company_name));
      loadAccounts();
    } catch (err) { alert(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this account?')) return;
    await api.deleteAccount(id);
    loadAccounts();
  };

  const statusBadge = (status) => {
    const map = {
      discovered: 'badge-cyan', researched: 'badge-indigo',
      engaged: 'badge-amber', converted: 'badge-emerald',
    };
    return <span className={`badge ${map[status] || 'badge-cyan'}`}>{status}</span>;
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="animate-in">
      <div className="flex-between page-header">
        <div>
          <h2>Target Accounts</h2>
          <p>Discover and manage accounts for your ABM campaigns</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => setShowDiscover(true)}>🔍 AI Discover</button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Account</button>
        </div>
      </div>

      {accounts.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🏢</div>
          <h3>No target accounts yet</h3>
          <p>Add accounts manually or use AI Discovery to find ICP matches</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Industry</th>
                <th>Size</th>
                <th>Revenue</th>
                <th>ICP Score</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => (
                <tr key={acc.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{acc.company_name}</div>
                    {acc.website && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{acc.website}</div>}
                  </td>
                  <td>{acc.industry || '—'}</td>
                  <td>{acc.employee_count > 0 ? acc.employee_count.toLocaleString() : '—'}</td>
                  <td>{acc.revenue_range || '—'}</td>
                  <td>
                    {acc.icp_score ? (
                      <span style={{ fontWeight: 700, color: acc.icp_score >= 70 ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>
                        {acc.icp_score}
                      </span>
                    ) : '—'}
                  </td>
                  <td>{statusBadge(acc.status)}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(acc.id)}>🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Account Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add Target Account</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Company Name</label>
                <input className="input" value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Industry</label>
                  <input className="input" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Website</label>
                  <input className="input" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Employees</label>
                  <input className="input" type="number" value={form.employee_count} onChange={e => setForm({ ...form, employee_count: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="form-group">
                  <label>Revenue Range</label>
                  <input className="input" value={form.revenue_range} onChange={e => setForm({ ...form, revenue_range: e.target.value })} placeholder="$10M-$50M" />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea className="input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Discovery Modal */}
      {showDiscover && (
        <div className="modal-overlay" onClick={() => { setShowDiscover(false); setDiscovered([]); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ width: 600 }}>
            <h3>🔍 AI Account Discovery</h3>
            <form onSubmit={handleDiscover}>
              <div className="form-group">
                <label>Target Industry</label>
                <input className="input" value={discoverForm.industry} onChange={e => setDiscoverForm({ ...discoverForm, industry: e.target.value })} placeholder="e.g., SaaS, FinTech, Healthcare" required />
              </div>
              <div className="form-group">
                <label>Criteria</label>
                <input className="input" value={discoverForm.criteria} onChange={e => setDiscoverForm({ ...discoverForm, criteria: e.target.value })} placeholder="e.g., Series B+, 100-500 employees" />
              </div>
              <div className="form-group">
                <label>Number of Accounts</label>
                <input className="input" type="number" min={1} max={20} value={discoverForm.count} onChange={e => setDiscoverForm({ ...discoverForm, count: parseInt(e.target.value) || 5 })} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={discovering} style={{ width: '100%' }}>
                {discovering ? '⏳ Discovering...' : '🤖 Discover Accounts'}
              </button>
            </form>

            {discovered.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Discovered Accounts</h4>
                {discovered.map((acc, i) => (
                  <div key={i} style={{
                    background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)',
                    padding: 14, marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{acc.company_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {acc.industry} · {acc.employee_count} employees · {acc.revenue_range}
                      </div>
                      {acc.reason && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{acc.reason}</div>}
                    </div>
                    <button className="btn btn-success btn-sm" onClick={() => handleAddDiscovered(acc)}>+ Add</button>
                  </div>
                ))}
              </div>
            )}

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => { setShowDiscover(false); setDiscovered([]); }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
