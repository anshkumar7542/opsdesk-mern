import { apiRequest } from './client.js';

export async function fetchIncidents(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      query.set(key, String(value));
    }
  });
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return apiRequest(`/incidents${suffix}`);
}

export async function fetchIncidentStats() {
  return apiRequest('/incidents/stats');
}

export async function fetchIncidentById(id) {
  return apiRequest(`/incidents/${id}`);
}

export async function createIncident(payload) {
  return apiRequest('/incidents', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateIncident(id, payload) {
  return apiRequest(`/incidents/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function addIncidentNote(id, payload) {
  return apiRequest(`/incidents/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteIncident(id) {
  return apiRequest(`/incidents/${id}`, {
    method: 'DELETE',
  });
}

export async function checkApiHealth() {
  return apiRequest('/health');
}

