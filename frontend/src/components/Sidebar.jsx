// src/components/Sidebar.jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameMonth } from 'date-fns';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function Sidebar({ calendars, events, selectedDate, onDateSelect, onNewEvent }) {
  const { user, logout } = useAuth();
  const [miniDate, setMiniDate] = useState(new Date(2026, 4, 1));

  const prevMonth = () => setMiniDate(d => new Date(d.getFullYear(), d.getMonth() - 1));
  const nextMonth = () => setMiniDate(d => new Date(d.getFullYear(), d.getMonth() + 1));

  const monthStart = startOfMonth(miniDate);
  const monthEnd = endOfMonth(miniDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);
  const eventDates = new Set(events.map(e => e.date));

  const upcoming = events
    .filter(e => e.date >= format(new Date(2026, 4, 3), 'yyyy-MM-dd'))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    .slice(0, 4);

  return (
    <aside style={styles.sidebar}>
      {/* Semester Banner */}
      <div style={styles.semBanner}>
        <div style={styles.semTitle}>Spring Semester 2026</div>
        <div style={styles.semInfo}>Week 14 of 18 · 4 weeks remaining</div>
        <div style={styles.semTrack}><div style={styles.semBar} /></div>
      </div>

      {/* Mini Calendar */}
      <div style={styles.miniCal}>
        <div style={styles.miniHeader}>
          <span style={styles.miniTitle}>{format(miniDate, 'MMMM yyyy')}</span>
          <div style={styles.miniNav}>
            <button style={styles.miniBtn} onClick={prevMonth}>‹</button>
            <button style={styles.miniBtn} onClick={nextMonth}>›</button>
          </div>
        </div>
        <div style={styles.miniGrid}>
          {DAYS.map((d, i) => <div key={i} style={styles.dayLabel}>{d}</div>)}
          {Array.from({ length: startPad }).map((_, i) => <div key={'pad' + i} />)}
          {days.map((day) => {
            const ds = format(day, 'yyyy-MM-dd');
            const today = isToday(day);
            const selected = ds === selectedDate;
            const hasEv = eventDates.has(ds);
            return (
              <div
                key={ds}
                style={{
                  ...styles.miniDay,
                  ...(today ? styles.todayDay : {}),
                  ...(selected && !today ? styles.selectedDay : {}),
                  ...(!isSameMonth(day, miniDate) ? styles.otherMonth : {}),
                }}
                onClick={() => onDateSelect(ds)}
              >
                {format(day, 'd')}
                {hasEv && !today && <span style={styles.dot} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Calendars */}
      <div style={styles.section}>
        <div style={styles.sectionLabel}>My Calendars</div>
        <div style={styles.calList}>
          {calendars.map(cal => (
            <div key={cal.id} style={styles.calItem}>
              <span style={{ ...styles.calDot, background: cal.color }} />
              <span style={styles.calName}>{cal.name}</span>
              <span style={styles.calCount}>{cal.eventCount}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming */}
      <div style={styles.section}>
        <div style={styles.sectionLabel}>Upcoming</div>
        <div style={styles.upcomingList}>
          {upcoming.map(ev => (
            <div key={ev.id} style={{ ...styles.upcomingItem, borderLeftColor: ev.color }}>
              <div style={styles.upTime}>{ev.date === '2026-05-03' ? 'Today' : format(new Date(ev.date + 'T00:00'), 'EEE MMM d')} · {ev.startTime}</div>
              <div style={styles.upTitle}>{ev.title}</div>
              {ev.location && <div style={styles.upWho}>{ev.location}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* User */}
      <div style={styles.userSection}>
        <div style={styles.userAvatar}>{user?.avatar}</div>
        <div style={styles.userInfo}>
          <div style={styles.userName}>{user?.name}</div>
          <div style={styles.userRole}>{user?.role}</div>
        </div>
        <button style={styles.logoutBtn} onClick={logout} title="Sign out">↩</button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: { width: 'var(--sidebar-w)', background: 'var(--bg2)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0', overflowY: 'auto', padding: '14px 12px', gap: '14px' },
  semBanner: { background: 'var(--accent-light)', borderRadius: 'var(--radius)', padding: '12px 14px', border: '1px solid var(--accent-mid)' },
  semTitle: { fontSize: '13px', fontWeight: '500', color: 'var(--accent)' },
  semInfo: { fontSize: '11px', color: 'var(--ink2)', marginTop: '2px' },
  semTrack: { height: '4px', background: 'var(--accent-mid)', borderRadius: '2px', marginTop: '10px', overflow: 'hidden' },
  semBar: { width: '77%', height: '100%', background: 'var(--accent)', borderRadius: '2px' },
  miniCal: { background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '12px' },
  miniHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' },
  miniTitle: { fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: '600', color: 'var(--ink)' },
  miniNav: { display: 'flex', gap: '2px' },
  miniBtn: { background: 'none', border: 'none', color: 'var(--ink3)', cursor: 'pointer', padding: '2px 7px', borderRadius: '4px', fontSize: '15px', lineHeight: '1' },
  miniGrid: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', textAlign: 'center' },
  dayLabel: { fontSize: '10px', color: 'var(--ink3)', padding: '3px 0', fontWeight: '500' },
  miniDay: { fontSize: '12px', padding: '5px 2px', borderRadius: '6px', cursor: 'pointer', color: 'var(--ink2)', transition: '0.1s', position: 'relative', textAlign: 'center' },
  todayDay: { background: 'var(--accent)', color: '#fff', fontWeight: '500' },
  selectedDay: { background: 'var(--accent-light)', color: 'var(--accent)' },
  otherMonth: { opacity: '0.35' },
  dot: { position: 'absolute', bottom: '1px', left: '50%', transform: 'translateX(-50%)', width: '4px', height: '4px', borderRadius: '50%', background: 'var(--green)', display: 'block' },
  section: { display: 'flex', flexDirection: 'column', gap: '6px' },
  sectionLabel: { fontSize: '10px', fontWeight: '500', color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.6px', padding: '0 4px' },
  calList: { display: 'flex', flexDirection: 'column', gap: '2px' },
  calItem: { display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: '0.1s' },
  calDot: { width: '9px', height: '9px', borderRadius: '50%', flexShrink: '0' },
  calName: { fontSize: '13px', color: 'var(--ink)', flex: '1' },
  calCount: { fontSize: '11px', color: 'var(--ink3)', background: 'var(--bg3)', padding: '1px 7px', borderRadius: '10px' },
  upcomingList: { display: 'flex', flexDirection: 'column', gap: '5px' },
  upcomingItem: { padding: '8px 10px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent)', cursor: 'pointer' },
  upTime: { fontSize: '10px', color: 'var(--ink3)' },
  upTitle: { fontSize: '13px', fontWeight: '500', color: 'var(--ink)', marginTop: '1px' },
  upWho: { fontSize: '11px', color: 'var(--ink3)', marginTop: '2px' },
  userSection: { marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 8px', borderTop: '1px solid var(--border)', paddingTop: '12px' },
  userAvatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-light)', border: '2px solid var(--accent-mid)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '500', color: 'var(--accent)', flexShrink: '0' },
  userInfo: { flex: '1', overflow: 'hidden' },
  userName: { fontSize: '13px', fontWeight: '500', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: '11px', color: 'var(--ink3)', textTransform: 'capitalize' },
  logoutBtn: { background: 'none', border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)', padding: '4px 8px', color: 'var(--ink3)', cursor: 'pointer', fontSize: '14px' },
};
