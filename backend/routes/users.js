// routes/users.js
import express from 'express';
import { db, getUserEvents } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users — list all users (for attendee search)
router.get('/', authenticate, (req, res) => {
  const { q } = req.query;
  let users = db.users.filter((u) => u.id !== req.user.id);
  if (q) {
    const query = q.toLowerCase();
    users = users.filter(
      (u) => u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)
    );
  }
  res.json(
    users.map(({ password: _, ...u }) => u)
  );
});

// GET /api/users/availability?userIds=u1,u2&date=2026-05-04
router.get('/availability', authenticate, (req, res) => {
  const { userIds, date } = req.query;
  if (!userIds || !date) return res.status(400).json({ error: 'userIds and date required' });

  const ids = userIds.split(',');
  const hours = Array.from({ length: 10 }, (_, i) => i + 8); // 8am–5pm

  const availability = hours.map((hour) => {
    const timeStr = `${String(hour).padStart(2, '0')}:00`;
    const slotEnd = `${String(hour + 1).padStart(2, '0')}:00`;

    const busyUsers = ids.filter((userId) => {
      const events = getUserEvents(userId);
      return events.some((e) => {
        if (e.date !== date) return false;
        return e.startTime < slotEnd && e.endTime > timeStr;
      });
    });

    return {
      hour,
      timeStr,
      free: busyUsers.length === 0,
      busyCount: busyUsers.length,
      totalUsers: ids.length,
      busyUserDetails: busyUsers.map((id) => {
        const u = db.users.find((u) => u.id === id);
        return u ? { id: u.id, name: u.name, avatar: u.avatar } : null;
      }).filter(Boolean),
    };
  });

  res.json(availability);
});

// GET /api/users/:id/events
router.get('/:id/events', authenticate, (req, res) => {
  const targetUser = db.users.find((u) => u.id === req.params.id);
  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  // Only return events from shared calendars (respect privacy)
  const sharedCalendars = db.calendars
    .filter((c) => c.userId === req.params.id && c.shared)
    .map((c) => c.id);

  const events = db.events.filter(
    (e) => sharedCalendars.includes(e.calendarId)
  );
  res.json(events);
});

export default router;
