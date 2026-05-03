// routes/meetings.js
import express from 'express';
import { v4 as uuid } from 'uuid';
import { db, findUser, getUserEvents } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET /api/meetings — get meeting requests for current user
router.get('/', authenticate, (req, res) => {
  const requests = db.meetingRequests.filter(
    (m) => m.requesterId === req.user.id || m.targetId === req.user.id
  );

  const enriched = requests.map((m) => {
    const requester = findUser(m.requesterId);
    const target = findUser(m.targetId);
    return {
      ...m,
      requesterName: requester?.name,
      requesterAvatar: requester?.avatar,
      targetName: target?.name,
      targetAvatar: target?.avatar,
    };
  });
  res.json(enriched);
});

// POST /api/meetings — request a meeting
router.post('/', authenticate, (req, res) => {
  const { targetId, title, proposedSlots, message } = req.body;
  if (!targetId || !title || !proposedSlots?.length)
    return res.status(400).json({ error: 'targetId, title, proposedSlots required' });

  if (!findUser(targetId)) return res.status(404).json({ error: 'Target user not found' });

  const newRequest = {
    id: 'm' + uuid().slice(0, 8),
    requesterId: req.user.id,
    targetId,
    title,
    proposedSlots,
    status: 'pending',
    message: message || '',
    createdAt: new Date().toISOString(),
  };
  db.meetingRequests.push(newRequest);
  res.status(201).json(newRequest);
});

// PUT /api/meetings/:id/respond — accept or decline
router.put('/:id/respond', authenticate, (req, res) => {
  const { action, selectedSlot } = req.body; // action: 'accept' | 'decline'
  const idx = db.meetingRequests.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Meeting request not found' });

  const meeting = db.meetingRequests[idx];
  if (meeting.targetId !== req.user.id)
    return res.status(403).json({ error: 'Not authorized to respond' });

  if (action === 'accept' && selectedSlot) {
    db.meetingRequests[idx].status = 'accepted';
    db.meetingRequests[idx].confirmedSlot = selectedSlot;

    // Auto-create event for both users
    const requester = findUser(meeting.requesterId);
    const firstUserCal = db.calendars.find((c) => c.userId === meeting.targetId);
    if (firstUserCal) {
      const newEvent = {
        id: 'e' + uuid().slice(0, 8),
        calendarId: firstUserCal.id,
        creatorId: req.user.id,
        title: meeting.title,
        type: 'Meeting',
        date: selectedSlot.date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        location: 'TBD',
        description: meeting.message,
        attendees: [meeting.requesterId, meeting.targetId],
        recurrence: 'none',
        color: '#5c4fd6',
        createdAt: new Date().toISOString(),
      };
      db.events.push(newEvent);
    }
  } else if (action === 'decline') {
    db.meetingRequests[idx].status = 'declined';
  } else {
    return res.status(400).json({ error: 'action must be accept or decline' });
  }

  res.json(db.meetingRequests[idx]);
});

// DELETE /api/meetings/:id
router.delete('/:id', authenticate, (req, res) => {
  const idx = db.meetingRequests.findIndex(
    (m) => m.id === req.params.id && m.requesterId === req.user.id
  );
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.meetingRequests.splice(idx, 1);
  res.json({ success: true });
});

export default router;
