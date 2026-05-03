// routes/events.js
import express from 'express';
import { v4 as uuid } from 'uuid';
import { db, getUserEvents, findUser } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET /api/events — get all events for current user
router.get('/', authenticate, (req, res) => {
  const { start, end, type, calendarId } = req.query;
  let events = getUserEvents(req.user.id);

  if (start) events = events.filter((e) => e.date >= start);
  if (end) events = events.filter((e) => e.date <= end);
  if (type) events = events.filter((e) => e.type === type);
  if (calendarId) events = events.filter((e) => e.calendarId === calendarId);

  // Attach attendee details
  const enriched = events.map((e) => ({
    ...e,
    attendeeDetails: e.attendees
      .map((id) => {
        const u = findUser(id);
        return u ? { id: u.id, name: u.name, avatar: u.avatar, color: u.color } : null;
      })
      .filter(Boolean),
  }));

  res.json(enriched);
});

// GET /api/events/:id
router.get('/:id', authenticate, (req, res) => {
  const event = db.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  // Check access: creator or attendee
  const userCalendars = db.calendars.filter((c) => c.userId === req.user.id).map((c) => c.id);
  if (!event.attendees.includes(req.user.id) && !userCalendars.includes(event.calendarId))
    return res.status(403).json({ error: 'Access denied' });

  const enriched = {
    ...event,
    attendeeDetails: event.attendees
      .map((id) => {
        const u = findUser(id);
        return u ? { id: u.id, name: u.name, avatar: u.avatar, color: u.color, email: u.email } : null;
      })
      .filter(Boolean),
  };
  res.json(enriched);
});

// POST /api/events
router.post('/', authenticate, (req, res) => {
  const { title, type, date, startTime, endTime, location, description, calendarId, attendees, recurrence, color } = req.body;

  if (!title || !date || !startTime || !endTime)
    return res.status(400).json({ error: 'Title, date, startTime, endTime required' });

  // Resolve calendar — use first user calendar if not specified
  let resolvedCalendarId = calendarId;
  if (!resolvedCalendarId) {
    const userCal = db.calendars.find((c) => c.userId === req.user.id);
    if (!userCal) return res.status(400).json({ error: 'No calendar found for user' });
    resolvedCalendarId = userCal.id;
  }

  const newEvent = {
    id: 'e' + uuid().slice(0, 8),
    calendarId: resolvedCalendarId,
    creatorId: req.user.id,
    title,
    type: type || 'Other',
    date,
    startTime,
    endTime,
    location: location || '',
    description: description || '',
    attendees: attendees || [req.user.id],
    recurrence: recurrence || 'none',
    color: color || req.user.color,
    createdAt: new Date().toISOString(),
  };

  db.events.push(newEvent);
  res.status(201).json(newEvent);
});

// PUT /api/events/:id
router.put('/:id', authenticate, (req, res) => {
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });

  const event = db.events[idx];
  if (event.creatorId !== req.user.id)
    return res.status(403).json({ error: 'Only the creator can edit this event' });

  const updated = { ...event, ...req.body, id: event.id, creatorId: event.creatorId };
  db.events[idx] = updated;
  res.json(updated);
});

// DELETE /api/events/:id
router.delete('/:id', authenticate, (req, res) => {
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });

  if (db.events[idx].creatorId !== req.user.id)
    return res.status(403).json({ error: 'Only the creator can delete this event' });

  db.events.splice(idx, 1);
  res.json({ success: true });
});

export default router;
