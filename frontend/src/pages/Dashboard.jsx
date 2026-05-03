// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { format, startOfWeek, addWeeks, subWeeks } from 'date-fns';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Sidebar from '../components/Sidebar.jsx';
import WeekView from '../components/WeekView.jsx';
import EventModal from '../components/EventModal.jsx';
import MeetingsPanel from '../components/MeetingsPanel.jsx';

const TODAY = new Date(2026, 4, 3); // Demo: May 3 2026

export default function Dashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(startOfWeek(TODAY));
  const [selectedDate, setSelectedDate] = useState(format(TODAY, 'yyyy-MM-dd'));
  const [modal, setModal] = useState(null); // null | { event? }
  const [showMeetings, setShowMeetings] = useState(false);
  const [pendingMeetings, setPendingMeetings] = useState(0);

  useEffect(() => {
    Promise.all([api.getEvents(), api.getCalendars(), api.getMeetings()])
      .then(([evs, cals, meetings]) => {
        setEvents(evs);
        setCalendars(cals);
        setPendingMeetings(meetings.filter(m => m.targetId === user.id && m.status === 'pending').length);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = (saved) => {
    setEvents(evs => {
      const idx = evs.findIndex(e => e.id === saved.id);
      return idx >= 0 ? evs.map(e => e.id === saved.id ? saved : e) : [...evs, saved];
    });
  };

  const handleDelete = (id) => setEvents(evs => evs.filter(e => e.id !== id));

  const openNew = (date) => setModal({ event: null, defaultDate: date || selectedDate });
  const openEdit = (ev) => setModal({ event: ev });

  return (
    <div style={styles.app}>
      {/* Topbar */}
      <header style={styles.topbar}>
        <div style={styles.logo}>Academ<span style={styles.logoMuted}>Sync</span></div>

        <div style={styles.weekNav}>
          <button style={styles.navBtn} onClick={() => setWeekStart(w => subWeeks(w, 1))}>‹</button>
          <span style={styles.weekLabel}>
            {format(weekStart, 'MMM d')} – {format(addWeeks(weekStart, 1), 'MMM d, yyyy')}
          </span>
          <button style={styles.navBtn} onClick={() => setWeekStart(w => addWeeks(w, 1))}>›</button>
          <button style={styles.todayBtn} onClick={() => setWeekStart(startOfWeek(TODAY))}>Today</button>
        </div>

        <div style={styles.topRight}>
          <button style={{ ...styles.meetBtn, ...(pendingMeetings > 0 ? styles.meetBtnAlert : {}) }} onClick={() => setShowMeetings(true)}>
            Meetings {pendingMeetings > 0 && <span style={styles.notifBadge}>{pendingMeetings}</span>}
          </button>
          <button style={styles.newBtn} onClick={() => openNew()}>+ New Event</button>
        </div>
      </header>

      {/* Body */}
      <div style={styles.body}>
        <Sidebar
          calendars={calendars}
          events={events}
          selectedDate={selectedDate}
          onDateSelect={(date) => { setSelectedDate(date); setWeekStart(startOfWeek(new Date(date + 'T00:00'))); }}
          onNewEvent={openNew}
        />

        <main style={styles.main}>
          {loading ? (
            <div style={styles.loadingScreen}>
              <div style={styles.spinner} />
              <p style={{ color: 'var(--ink3)', marginTop: '12px' }}>Loading calendar…</p>
            </div>
          ) : (
            <WeekView
              events={events}
              weekStart={weekStart}
              onEventClick={openEdit}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {modal !== null && (
        <EventModal
          event={modal.event}
          defaultDate={modal.defaultDate}
          calendars={calendars}
          onClose={() => setModal(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}

      {showMeetings && <MeetingsPanel onClose={() => setShowMeetings(false)} />}
    </div>
  );
}

const styles = {
  app: { height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' },
  topbar: {
    height: 'var(--topbar-h)', background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', padding: '0 20px', gap: '16px', flexShrink: '0', zIndex: '100',
  },
  logo: { fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: '600', color: 'var(--accent)', letterSpacing: '-0.5px', flexShrink: '0' },
  logoMuted: { color: 'var(--ink2)', fontWeight: '400' },
  weekNav: { display: 'flex', alignItems: 'center', gap: '8px', flex: '1', justifyContent: 'center' },
  navBtn: { background: 'none', border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)', padding: '5px 12px', color: 'var(--ink2)', cursor: 'pointer', fontSize: '15px', transition: '0.12s' },
  weekLabel: { fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: '600', color: 'var(--ink)', minWidth: '220px', textAlign: 'center' },
  todayBtn: { padding: '5px 12px', border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)', background: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
  topRight: { display: 'flex', alignItems: 'center', gap: '8px', flexShrink: '0' },
  meetBtn: { padding: '7px 14px', border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)', background: 'none', color: 'var(--ink2)', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', transition: '0.12s' },
  meetBtnAlert: { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-light)' },
  notifBadge: { background: 'var(--accent)', color: '#fff', borderRadius: '10px', padding: '1px 6px', fontSize: '11px', fontWeight: '500' },
  newBtn: { padding: '7px 16px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: '500', cursor: 'pointer', transition: 'opacity 0.12s' },
  body: { flex: '1', display: 'flex', overflow: 'hidden' },
  main: { flex: '1', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' },
  loadingScreen: { flex: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  spinner: { width: '32px', height: '32px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
};
