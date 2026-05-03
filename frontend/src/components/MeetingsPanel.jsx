// src/components/MeetingsPanel.jsx
import { useState, useEffect } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function MeetingsPanel({ onClose }) {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('inbox'); // inbox | sent | new
  const [newForm, setNewForm] = useState({ targetId: '', title: '', message: '', slots: [{ date: '', startTime: '', endTime: '' }] });
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getMeetings(), api.getUsers()])
      .then(([m, u]) => { setMeetings(m); setUsers(u); })
      .finally(() => setLoading(false));
  }, []);

  const inbox = meetings.filter(m => m.targetId === user.id);
  const sent = meetings.filter(m => m.requesterId === user.id);

  const respond = async (id, action, slot) => {
    const updated = await api.respondToMeeting(id, action, slot);
    setMeetings(ms => ms.map(m => m.id === id ? { ...m, ...updated } : m));
  };

  const addSlot = () => setNewForm(f => ({ ...f, slots: [...f.slots, { date: '', startTime: '', endTime: '' }] }));
  const setSlot = (i, k, v) => setNewForm(f => {
    const slots = [...f.slots];
    slots[i] = { ...slots[i], [k]: v };
    return { ...f, slots };
  });

  const submitRequest = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const req = await api.requestMeeting({ ...newForm, proposedSlots: newForm.slots });
      const targetUser = users.find(u => u.id === newForm.targetId);
      setMeetings(ms => [...ms, { ...req, requesterName: user.name, targetName: targetUser?.name }]);
      setTab('sent');
      setNewForm({ targetId: '', title: '', message: '', slots: [{ date: '', startTime: '', endTime: '' }] });
    } catch (err) {
      setError(err.message);
    }
  };

  const statusBadge = (status) => {
    const map = { pending: ['var(--amber-light)', 'var(--amber)'], accepted: ['var(--green-light)', 'var(--green)'], declined: ['var(--coral-light)', 'var(--coral)'] };
    const [bg, color] = map[status] || map.pending;
    return <span style={{ padding: '2px 8px', background: bg, color, borderRadius: '10px', fontSize: '11px', fontWeight: '500', textTransform: 'capitalize' }}>{status}</span>;
  };

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.panel}>
        <div style={styles.header}>
          <h2 style={styles.title}>Meeting Requests</h2>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.tabs}>
          {['inbox', 'sent', 'new'].map(t => (
            <button key={t} style={{ ...styles.tab, ...(tab === t ? styles.activeTab : {}) }} onClick={() => setTab(t)}>
              {t === 'new' ? '+ New Request' : t.charAt(0).toUpperCase() + t.slice(1)}
              {t === 'inbox' && inbox.filter(m => m.status === 'pending').length > 0 &&
                <span style={styles.badge}>{inbox.filter(m => m.status === 'pending').length}</span>}
            </button>
          ))}
        </div>

        {loading && <div style={styles.loading}>Loading…</div>}

        {!loading && tab === 'inbox' && (
          <div style={styles.list}>
            {inbox.length === 0 && <div style={styles.empty}>No meeting requests yet</div>}
            {inbox.map(m => (
              <div key={m.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <span style={styles.cardAvatar}>{m.requesterAvatar}</span>
                  <div style={{ flex: 1 }}>
                    <div style={styles.cardTitle}>{m.title}</div>
                    <div style={styles.cardSub}>From {m.requesterName}</div>
                  </div>
                  {statusBadge(m.status)}
                </div>
                {m.message && <p style={styles.cardMsg}>"{m.message}"</p>}
                <div style={styles.slotsList}>
                  {m.proposedSlots?.map((s, i) => (
                    <div key={i} style={styles.slotRow}>
                      <span style={styles.slotText}>{s.date} · {s.startTime}–{s.endTime}</span>
                      {m.status === 'pending' && (
                        <button style={styles.acceptBtn} onClick={() => respond(m.id, 'accept', s)}>Accept</button>
                      )}
                    </div>
                  ))}
                </div>
                {m.status === 'pending' && (
                  <button style={styles.declineBtn} onClick={() => respond(m.id, 'decline')}>Decline all</button>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && tab === 'sent' && (
          <div style={styles.list}>
            {sent.length === 0 && <div style={styles.empty}>No sent requests</div>}
            {sent.map(m => (
              <div key={m.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <span style={styles.cardAvatar}>{m.targetAvatar}</span>
                  <div style={{ flex: 1 }}>
                    <div style={styles.cardTitle}>{m.title}</div>
                    <div style={styles.cardSub}>To {m.targetName}</div>
                  </div>
                  {statusBadge(m.status)}
                </div>
                {m.confirmedSlot && (
                  <div style={styles.confirmedSlot}>
                    ✓ Confirmed: {m.confirmedSlot.date} · {m.confirmedSlot.startTime}–{m.confirmedSlot.endTime}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'new' && (
          <form onSubmit={submitRequest} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Request meeting with</label>
              <select value={newForm.targetId} onChange={e => setNewForm(f => ({ ...f, targetId: e.target.value }))} required>
                <option value="">Select colleague…</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Meeting purpose</label>
              <input value={newForm.title} onChange={e => setNewForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Thesis chapter review" required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Message (optional)</label>
              <textarea value={newForm.message} onChange={e => setNewForm(f => ({ ...f, message: e.target.value }))} placeholder="Brief description…" />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Proposed time slots</label>
              {newForm.slots.map((s, i) => (
                <div key={i} style={styles.slotInput}>
                  <input type="date" value={s.date} onChange={e => setSlot(i, 'date', e.target.value)} required style={{ flex: '2' }} />
                  <input type="time" value={s.startTime} onChange={e => setSlot(i, 'startTime', e.target.value)} required style={{ flex: '1' }} />
                  <input type="time" value={s.endTime} onChange={e => setSlot(i, 'endTime', e.target.value)} required style={{ flex: '1' }} />
                </div>
              ))}
              <button type="button" style={styles.addSlot} onClick={addSlot}>+ Add another slot</button>
            </div>
            {error && <div style={styles.error}>{error}</div>}
            <button type="submit" style={styles.submitBtn}>Send Meeting Request</button>
          </form>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', zIndex: '200' },
  panel: { width: '440px', height: '100%', background: 'var(--bg2)', borderLeft: '1px solid var(--border2)', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-lg)', overflowY: 'auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--border)' },
  title: { fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: '600', color: 'var(--ink)' },
  closeBtn: { background: 'none', border: 'none', color: 'var(--ink3)', cursor: 'pointer', fontSize: '16px', padding: '4px 8px' },
  tabs: { display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 24px', gap: '0' },
  tab: { padding: '12px 16px', background: 'none', border: 'none', borderBottom: '2px solid transparent', color: 'var(--ink3)', cursor: 'pointer', fontSize: '13px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '-1px' },
  activeTab: { color: 'var(--accent)', borderBottomColor: 'var(--accent)' },
  badge: { background: 'var(--accent)', color: '#fff', borderRadius: '10px', padding: '1px 6px', fontSize: '10px' },
  list: { flex: '1', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' },
  loading: { padding: '40px', textAlign: 'center', color: 'var(--ink3)' },
  empty: { padding: '40px 20px', textAlign: 'center', color: 'var(--ink3)', fontSize: '14px' },
  card: { background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '14px 16px', border: '1px solid var(--border)' },
  cardTop: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' },
  cardAvatar: { width: '34px', height: '34px', borderRadius: '50%', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '500', flexShrink: '0' },
  cardTitle: { fontSize: '14px', fontWeight: '500', color: 'var(--ink)' },
  cardSub: { fontSize: '12px', color: 'var(--ink3)', marginTop: '2px' },
  cardMsg: { fontSize: '13px', color: 'var(--ink2)', fontStyle: 'italic', margin: '8px 0', paddingLeft: '10px', borderLeft: '2px solid var(--border2)' },
  slotsList: { display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' },
  slotRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: 'var(--bg2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' },
  slotText: { fontSize: '13px', color: 'var(--ink2)' },
  acceptBtn: { padding: '4px 12px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '500' },
  declineBtn: { marginTop: '8px', padding: '6px 12px', background: 'var(--coral-light)', color: 'var(--coral)', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '12px', cursor: 'pointer', width: '100%' },
  confirmedSlot: { padding: '8px 10px', background: 'var(--green-light)', color: 'var(--green)', borderRadius: 'var(--radius-sm)', fontSize: '12px', marginTop: '8px', fontWeight: '500' },
  form: { padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '11px', fontWeight: '500', color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.4px' },
  slotInput: { display: 'flex', gap: '8px', marginBottom: '6px' },
  addSlot: { background: 'none', border: '1px dashed var(--border2)', borderRadius: 'var(--radius-sm)', padding: '7px', color: 'var(--accent)', cursor: 'pointer', fontSize: '13px', marginTop: '2px' },
  error: { padding: '10px', background: 'var(--coral-light)', color: 'var(--coral)', borderRadius: 'var(--radius-sm)', fontSize: '13px' },
  submitBtn: { padding: '10px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
};
