// src/components/WeekView.jsx
import { format, startOfWeek, addDays, isToday } from 'date-fns';

const HOURS = Array.from({ length: 11 }, (_, i) => i + 8); // 8am–6pm
const SLOT_H = 56; // px per hour

const TYPE_COLORS = {
  'Lecture':         { bg: '#ede8ff', text: '#3c34a0', border: '#c5bfff' },
  'Office Hours':    { bg: '#e1f5ee', text: '#0f6e56', border: '#9fe1cb' },
  'Committee':       { bg: '#faeeda', text: '#854f0b', border: '#fac775' },
  'Research Meeting':{ bg: '#f0e8ff', text: '#5c3494', border: '#d4b8ff' },
  'Exam':            { bg: '#faece7', text: '#99301d', border: '#f5c4b3' },
  'Seminar':         { bg: '#e6f1fb', text: '#0c447c', border: '#b5d4f4' },
  'Meeting':         { bg: '#ede8ff', text: '#3c34a0', border: '#c5bfff' },
};

function fmtH(h) {
  if (h === 12) return '12 PM';
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

function timeToH(t) {
  const [h, m] = t.split(':').map(Number);
  return h + m / 60;
}

export default function WeekView({ events, weekStart, onEventClick }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = new Date(2026, 4, 3);

  // Map events to columns (day 0–6)
  const eventsByDay = Array.from({ length: 7 }, () => []);
  events.forEach(ev => {
    const evDate = new Date(ev.date + 'T00:00');
    const diff = Math.round((evDate - new Date(format(weekStart, 'yyyy-MM-dd') + 'T00:00')) / 86400000);
    if (diff >= 0 && diff < 7) eventsByDay[diff].push(ev);
  });

  // Current time indicator
  const now = today;
  const nowH = now.getHours() + now.getMinutes() / 60;
  const nowOffset = (nowH - 8) * SLOT_H;

  return (
    <div style={styles.container}>
      {/* Day Headers */}
      <div style={styles.headerRow}>
        <div style={styles.timeGutter} />
        {days.map((day, i) => {
          const dayIsToday = day.toDateString() === today.toDateString();
          return (
            <div key={i} style={styles.dayHeader}>
              <span style={styles.dayName}>{format(day, 'EEE')}</span>
              <span style={{ ...styles.dayNum, ...(dayIsToday ? styles.todayNum : {}) }}>
                {format(day, 'd')}
              </span>
            </div>
          );
        })}
      </div>

      {/* Time Grid */}
      <div style={styles.gridBody}>
        {/* Hour lines */}
        <div style={styles.timeGutter}>
          {HOURS.map(h => (
            <div key={h} style={{ ...styles.hourLabel, top: `${(h - 8) * SLOT_H}px` }}>{fmtH(h)}</div>
          ))}
        </div>

        <div style={styles.daysContainer}>
          {/* Grid lines */}
          {HOURS.map(h => (
            <div key={h} style={{ ...styles.hourLine, top: `${(h - 8) * SLOT_H}px` }} />
          ))}

          {/* Today highlight */}
          {(() => {
            const todayIdx = days.findIndex(d => d.toDateString() === today.toDateString());
            if (todayIdx < 0) return null;
            return <div style={{ ...styles.todayCol, left: `calc(${todayIdx} * (100% / 7))`, width: 'calc(100% / 7)' }} />;
          })()}

          {/* Current time line */}
          {nowH >= 8 && nowH <= 19 && (() => {
            const todayIdx = days.findIndex(d => d.toDateString() === today.toDateString());
            if (todayIdx < 0) return null;
            return (
              <div style={{ ...styles.nowLine, top: `${nowOffset}px`, left: `calc(${todayIdx} * 100% / 7)`, width: 'calc(100% / 7)' }}>
                <div style={styles.nowDot} />
              </div>
            );
          })()}

          {/* Events */}
          {eventsByDay.map((dayEvs, dayIdx) =>
            dayEvs.map(ev => {
              const startH = timeToH(ev.startTime);
              const endH = timeToH(ev.endTime);
              const top = (startH - 8) * SLOT_H;
              const height = Math.max((endH - startH) * SLOT_H - 3, 20);
              const c = TYPE_COLORS[ev.type] || TYPE_COLORS['Meeting'];
              return (
                <div
                  key={ev.id}
                  style={{
                    ...styles.eventBlock,
                    top: `${top}px`,
                    height: `${height}px`,
                    left: `calc(${dayIdx} * 100% / 7 + 3px)`,
                    width: `calc(100% / 7 - 6px)`,
                    background: c.bg,
                    borderLeft: `3px solid ${c.border}`,
                    color: c.text,
                  }}
                  onClick={() => onEventClick(ev)}
                >
                  <div style={styles.evTitle}>{ev.title}</div>
                  <div style={styles.evMeta}>{ev.startTime}–{ev.endTime}{ev.location ? ' · ' + ev.location : ''}</div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', flex: '1', overflow: 'hidden' },
  headerRow: { display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--bg2)', flexShrink: '0' },
  timeGutter: { width: '64px', flexShrink: '0', position: 'relative' },
  dayHeader: { flex: '1', textAlign: 'center', padding: '10px 0' },
  dayName: { fontSize: '11px', color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block' },
  dayNum: { fontSize: '22px', fontFamily: 'var(--font-display)', fontWeight: '600', color: 'var(--ink)', lineHeight: '1.2', display: 'block' },
  todayNum: { background: 'var(--accent)', color: '#fff', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontSize: '18px' },
  gridBody: { flex: '1', display: 'flex', overflow: 'hidden' },
  hourLabel: { position: 'absolute', right: '10px', fontSize: '10px', color: 'var(--ink3)', lineHeight: '1', transform: 'translateY(-50%)' },
  daysContainer: { flex: '1', position: 'relative', overflowY: 'auto', overflowX: 'hidden' },
  hourLine: { position: 'absolute', left: '0', right: '0', borderTop: '1px solid var(--border)', zIndex: '0' },
  todayCol: { position: 'absolute', top: '0', bottom: '0', background: 'rgba(92, 79, 214, 0.03)', zIndex: '0', pointerEvents: 'none' },
  nowLine: { position: 'absolute', height: '2px', background: 'var(--accent)', zIndex: '5', pointerEvents: 'none', display: 'flex', alignItems: 'center' },
  nowDot: { width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', marginLeft: '-4px', flexShrink: '0' },
  eventBlock: { position: 'absolute', borderRadius: 'var(--radius-sm)', padding: '4px 7px', cursor: 'pointer', overflow: 'hidden', zIndex: '2', transition: 'filter 0.12s, transform 0.12s' },
  evTitle: { fontSize: '12px', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  evMeta: { fontSize: '10px', opacity: '0.75', marginTop: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
};
