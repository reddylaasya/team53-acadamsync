// src/components/EventModal.jsx
import { useState, useEffect } from 'react';
import { api } from '../api.js';

const TYPE_OPTS = ['Lecture', 'Office Hours', 'Committee', 'Research Meeting', 'Exam', 'Seminar', 'Meeting', 'Other'];
const TYPE_COLORS = {
  'Lecture': '#5c4fd6', 'Office Hours': '#1d9e75', 'Committee': '#ba7517',
  'Research Meeting': '#885ad6', 'Exam': '#d85a30', 'Seminar': '#185fa5',
  'Meeting': '#5c4fd6', 'Other': '#888888',
};

export default function EventModal({ event, onClose, onSave, onDelete, calendars, defaultDate }) {
  const isEdit = !!event?.id;
  const [form, setForm] = useState({
    title: '', type: 'Lecture', date: defaultDate || '2026-05-03',
    startTime: '09:00', endTime: '10:00', location: '', description: '',
    calendarId: calendars[0]?.id || '', recurrence: 'none', attendees: [],
  });
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) setForm({ ...event, attendees: event.attendees || [] });
  }, [event]);

  useEffect(() => {
    if (!form.date || !form.attendees.length) return;
    api.getAvailability(form.attendees, form.date).then(setAvailability).catch(() => {});
  }, [form.date, form.attendees.join(',')]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const searchAttendees = async (q) => {
    setAttendeeSearch(q);
    if (q.length < 2) { setSearchResults([]); return; }
    const results = await api.getUsers(q);
    setSearchResults(results.filter(u => !form.attendees.includes(u.id)));
  };

  const addAttendee = (user) => {
    setForm(f => ({ ...f, attendees: [...f.attendees, user.id] }));
    setAttendeeSearch('');
    setSearchResults([]);
  };

  const removeAttendee = (id) => setForm(f => ({ ...f, attendees: f.attendees.filter(a => a !== id) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const color = TYPE_COLORS[form.type] || '#5c4fd6';
      const payload = { ...form, color };
      const saved = isEdit ? await api.updateEvent(event.id, payload) : await api.createEvent(payload);
      onSave(saved);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this event?')) return;
    await api.deleteEvent(event.id);
    onDelete(event.id);
    onClose();
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>{isEdit ? 'Edit Event' : 'New Event'}</h2>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Title</label>
            <input value={form.title} onChange={set('title')} placeholder="Event title" required />
          </div>

          <div style={styles.grid2}>
            <div style={styles.field}>
              <label style={styles.label}>Type</label>
              <select value={form.type} onChange={set('type')}>
                {TYPE_OPTS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Calendar</label>
              <select value={form.calendarId} onChange={set('calendarId')}>
                {calendars.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div style={styles.grid3}>
            <div style={styles.field}>
              <label style={styles.label}>Date</label>
              <input type="date" value={form.date} onChange={set('date')} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Start</label>
              <input type="time" value={form.startTime} onChange={set('startTime')} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>End</label>
              <input type="time" value={form.endTime} onChange={set('endTime')} required />
            </div>
          </div>

          <div style={styles.grid2}>
            <div style={styles.field}>
              <label style={styles.label}>Location / Room</label>
              <input value={form.location} onChange={set('location')} placeholder="Hall B-202 or Zoom" />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Recurrence</label>
              <select value={form.recurrence} onChange={set('recurrence')}>
                <option value="none">None</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          {/* Availability */}
          {availability.length > 0 && (
            <div style={styles.availSection}>
              <div style={styles.availLabel}>Attendee availability · {form.date}</div>
              <div style={styles.availGrid}>
                {availability.map(slot => (
                  <div key={slot.hour} style={{ ...styles.availSlot, background: slot.free ? 'var(--green-light)' : 'var(--coral-light)', color: slot.free ? 'var(--green)' : 'var(--coral)' }}>
                    {slot.hour < 12 ? slot.hour + 'AM' : slot.hour === 12 ? '12PM' : (slot.hour - 12) + 'PM'}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Attendees */}
          <div style={styles.field}>
            <label style={styles.label}>Attendees</label>
            <div style={styles.chips}>
              {form.attendees.map(id => {
                const name = id;
                return (
                  <span key={id} style={styles.chip}>
                    {id}
                    <button type="button" style={styles.chipX} onClick={() => removeAttendee(id)}>×</button>
                  </span>
                );
              })}
            </div>
            <div style={{ position: 'relative', marginTop: '6px' }}>
              <input value={attendeeSearch} onChange={e => searchAttendees(e.target.value)} placeholder="Search by name or email…" />
              {searchResults.length > 0 && (
                <div style={styles.dropdown}>
                  {searchResults.map(u => (
                    <div key={u.id} style={styles.dropItem} onClick={() => addAttendee(u)}>
                      <span style={{ ...styles.miniAvatar, background: u.color + '22', color: u.color }}>{u.avatar}</span>
                      <div>
                        <div style={{ fontSize: '13px', color: 'var(--ink)' }}>{u.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--ink3)' }}>{u.email}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Notes / Agenda</label>
            <textarea value={form.description} onChange={set('description')} placeholder="Add agenda, reading list, Zoom link…" />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.modalFooter}>
            {isEdit && <button type="button" style={styles.deleteBtn} onClick={handleDelete}>Delete</button>}
            <div style={{ flex: 1 }} />
            <button type="button" style={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={styles.saveBtn} disabled={loading}>
              {loading ? 'Saving…' : isEdit ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '200', padding: '20px' },
  modal: { background: 'var(--bg2)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border2)', padding: '28px', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' },
  modalHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
  modalTitle: { fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: '600', color: 'var(--ink)' },
  closeBtn: { background: 'none', border: 'none', color: 'var(--ink3)', cursor: 'pointer', fontSize: '16px', padding: '4px 8px' },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  grid3: { display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: '12px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '11px', fontWeight: '500', color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.4px' },
  availSection: { background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' },
  availLabel: { fontSize: '11px', color: 'var(--ink3)', marginBottom: '8px', fontWeight: '500' },
  availGrid: { display: 'flex', gap: '4px', flexWrap: 'wrap' },
  availSlot: { padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '500', cursor: 'default' },
  chips: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  chip: { display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 8px', background: 'var(--accent-light)', color: 'var(--accent)', borderRadius: '20px', fontSize: '12px' },
  chipX: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: '15px', lineHeight: '1', padding: '0' },
  dropdown: { position: 'absolute', top: 'calc(100% + 4px)', left: '0', right: '0', background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', zIndex: '300', overflow: 'hidden' },
  dropItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid var(--border)' },
  miniAvatar: { width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '500', flexShrink: '0' },
  error: { padding: '10px 12px', background: 'var(--coral-light)', color: 'var(--coral)', borderRadius: 'var(--radius-sm)', fontSize: '13px' },
  modalFooter: { display: 'flex', gap: '8px', alignItems: 'center', paddingTop: '8px' },
  deleteBtn: { padding: '8px 14px', background: 'var(--coral-light)', color: 'var(--coral)', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '13px', cursor: 'pointer' },
  cancelBtn: { padding: '8px 16px', border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)', background: 'none', color: 'var(--ink2)', fontSize: '13px', cursor: 'pointer' },
  saveBtn: { padding: '8px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: '500', cursor: 'pointer' },
};
