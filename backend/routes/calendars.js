// routes/calendars.js
import express from 'express';
import { v4 as uuid } from 'uuid';
import { db } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET /api/calendars
router.get('/', authenticate, (req, res) => {
  const calendars = db.calendars.filter((c) => c.userId === req.user.id);
  // Attach event count
  const enriched = calendars.map((c) => ({
    ...c,
    eventCount: db.events.filter((e) => e.calendarId === c.id).length,
  }));
  res.json(enriched);
});

// GET /api/calendars/shared — shared calendars from colleagues
router.get('/shared', authenticate, (req, res) => {
  const shared = db.calendars.filter((c) => c.shared && c.userId !== req.user.id);
  const enriched = shared.map((c) => {
    const owner = db.users.find((u) => u.id === c.userId);
    return {
      ...c,
      ownerName: owner ? owner.name : 'Unknown',
      ownerAvatar: owner ? owner.avatar : '?',
      eventCount: db.events.filter((e) => e.calendarId === c.id).length,
    };
  });
  res.json(enriched);
});

// POST /api/calendars
router.post('/', authenticate, (req, res) => {
  const { name, color, shared } = req.body;
  if (!name) return res.status(400).json({ error: 'Calendar name required' });

  const newCal = {
    id: 'c' + uuid().slice(0, 8),
    userId: req.user.id,
    name,
    color: color || '#5c4fd6',
    shared: shared || false,
  };
  db.calendars.push(newCal);
  res.status(201).json(newCal);
});

// PUT /api/calendars/:id
router.put('/:id', authenticate, (req, res) => {
  const idx = db.calendars.findIndex((c) => c.id === req.params.id && c.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Calendar not found' });
  db.calendars[idx] = { ...db.calendars[idx], ...req.body, id: db.calendars[idx].id, userId: req.user.id };
  res.json(db.calendars[idx]);
});

// DELETE /api/calendars/:id
router.delete('/:id', authenticate, (req, res) => {
  const idx = db.calendars.findIndex((c) => c.id === req.params.id && c.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Calendar not found' });
  db.calendars.splice(idx, 1);
  // Remove all events in that calendar
  const before = db.events.length;
  db.events = db.events.filter((e) => e.calendarId !== req.params.id);
  res.json({ success: true, eventsRemoved: before - db.events.length });
});

export default router;
