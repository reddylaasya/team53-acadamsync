// src/api.js
const BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),

  // Events
  getEvents: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/events${qs ? '?' + qs : ''}`);
  },
  getEvent: (id) => request(`/events/${id}`),
  createEvent: (data) => request('/events', { method: 'POST', body: JSON.stringify(data) }),
  updateEvent: (id, data) => request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),

  // Calendars
  getCalendars: () => request('/calendars'),
  getSharedCalendars: () => request('/calendars/shared'),
  createCalendar: (data) => request('/calendars', { method: 'POST', body: JSON.stringify(data) }),
  updateCalendar: (id, data) => request(`/calendars/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCalendar: (id) => request(`/calendars/${id}`, { method: 'DELETE' }),

  // Users
  getUsers: (q) => request(`/users${q ? '?q=' + q : ''}`),
  getAvailability: (userIds, date) =>
    request(`/users/availability?userIds=${userIds.join(',')}&date=${date}`),
  getUserEvents: (userId) => request(`/users/${userId}/events`),

  // Meetings
  getMeetings: () => request('/meetings'),
  requestMeeting: (data) => request('/meetings', { method: 'POST', body: JSON.stringify(data) }),
  respondToMeeting: (id, action, selectedSlot) =>
    request(`/meetings/${id}/respond`, { method: 'PUT', body: JSON.stringify({ action, selectedSlot }) }),
  deleteMeeting: (id) => request(`/meetings/${id}`, { method: 'DELETE' }),
};
