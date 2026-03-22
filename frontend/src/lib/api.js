const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || 'API Error');
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Dashboard
  getMetrics: () => request('/api/dashboard/metrics'),

  // Profiles
  getProfiles: () => request('/api/profiles/'),
  createProfile: (data) => request('/api/profiles/', { method: 'POST', body: JSON.stringify(data) }),
  auditProfile: (id) => request(`/api/profiles/${id}/audit`, { method: 'POST' }),
  generatePositioning: (id) => request(`/api/profiles/${id}/positioning`, { method: 'POST' }),
  deleteProfile: (id) => request(`/api/profiles/${id}`, { method: 'DELETE' }),

  // Accounts
  getAccounts: () => request('/api/accounts/'),
  createAccount: (data) => request('/api/accounts/', { method: 'POST', body: JSON.stringify(data) }),
  discoverAccounts: (data) => request('/api/accounts/discover', { method: 'POST', body: JSON.stringify(data) }),
  deleteAccount: (id) => request(`/api/accounts/${id}`, { method: 'DELETE' }),

  // Leads
  getLeads: (accountId) => request(`/api/accounts/${accountId}/leads`),
  createLead: (accountId, data) => request(`/api/accounts/${accountId}/leads`, { method: 'POST', body: JSON.stringify(data) }),
  scoreLead: (accountId, leadId) => request(`/api/accounts/${accountId}/leads/${leadId}/score`, { method: 'POST' }),

  // Sequences
  getSequences: () => request('/api/sequences/'),
  createSequence: (data) => request('/api/sequences/', { method: 'POST', body: JSON.stringify(data) }),
  generateSteps: (id, data) => request(`/api/sequences/${id}/generate`, { method: 'POST', body: JSON.stringify(data) }),
  getSteps: (id) => request(`/api/sequences/${id}/steps`),
  deleteSequence: (id) => request(`/api/sequences/${id}`, { method: 'DELETE' }),

  // Interventions
  getPendingInterventions: () => request('/api/sequences/pending/interventions'),
  approveStep: (seqId, stepId, data) => request(`/api/sequences/${seqId}/steps/${stepId}/approve`, { method: 'PATCH', body: JSON.stringify(data) }),
};
