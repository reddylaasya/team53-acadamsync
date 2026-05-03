# AcademSync — Academic Calendar & Meeting Sync System

A full-stack academic scheduling platform built with **React** (frontend) + **Node.js/Express** (backend).

---

## Features

- **JWT Authentication** — Login, register, protected routes
- **Weekly Calendar View** — Color-coded events by type with live time indicator
- **5 Event Types** — Lectures, Office Hours, Committees, Research Meetings, Exams
- **Event CRUD** — Create, edit, delete events with recurrence options
- **Multi-Calendar** — Separate calendars per category with privacy controls
- **Shared Calendars** — View colleagues' public calendars
- **Meeting Requests** — Propose multi-slot meetings, accept/decline with auto event creation
- **Availability Checker** — Real-time slot availability across multiple attendees
- **Attendee Search** — Live search and chip-based attendee management
- **Semester Progress** — Visual semester progress tracker
- **In-memory DB** — Zero setup; swap with PostgreSQL in production

---

## Quick Start

### 1. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Start backend

```bash
cd backend
npm run dev
# → http://localhost:5000
```

### 3. Start frontend (new terminal)

```bash
cd frontend
npm run dev
# → http://localhost:5173
```

### 4. Open browser

Go to **http://localhost:5173** and log in with a demo account.

---

## Demo Accounts

| Name               | Email                        | Password      | Role    |
|--------------------|------------------------------|---------------|---------|
| Dr. Ananya Sharma  | ananya@university.edu        | password123   | Faculty |
| Prof. Rajesh Mehta | rajesh@university.edu        | password123   | Faculty |
| Dr. Priya Reddy    | priya@university.edu         | password123   | Faculty |
| Ravi Kumar         | ravi@university.edu          | password123   | Student |
| Sneha Patel        | sneha@university.edu         | password123   | Student |

---

## Project Structure

```
acadamsync/
├── backend/
│   ├── server.js              # Express app entry
│   ├── db.js                  # In-memory database + seed data
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   └── routes/
│       ├── auth.js            # POST /login, /register, GET /me
│       ├── events.js          # CRUD /events
│       ├── calendars.js       # CRUD /calendars + /shared
│       ├── users.js           # GET /users, /availability
│       └── meetings.js        # Meeting requests + respond
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx           # React entry
        ├── App.jsx            # Router + auth guards
        ├── api.js             # API client (fetch wrapper)
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   └── Dashboard.jsx  # Main calendar view
        ├── components/
        │   ├── Sidebar.jsx    # Mini-cal, calendars, upcoming
        │   ├── WeekView.jsx   # 7-day time grid
        │   ├── EventModal.jsx # Create/edit events
        │   └── MeetingsPanel.jsx # Inbox, sent, new request
        └── styles/
            └── global.css
```

---

## API Reference

### Auth
| Method | Path             | Description        |
|--------|------------------|--------------------|
| POST   | /api/auth/login  | Login → JWT token  |
| POST   | /api/auth/register | Register new user |
| GET    | /api/auth/me     | Current user info  |

### Events
| Method | Path              | Description              |
|--------|-------------------|--------------------------|
| GET    | /api/events       | All events (with filters)|
| GET    | /api/events/:id   | Single event             |
| POST   | /api/events       | Create event             |
| PUT    | /api/events/:id   | Update event             |
| DELETE | /api/events/:id   | Delete event             |

### Calendars
| Method | Path                   | Description           |
|--------|------------------------|-----------------------|
| GET    | /api/calendars         | My calendars          |
| GET    | /api/calendars/shared  | Colleagues' shared    |
| POST   | /api/calendars         | Create calendar       |
| PUT    | /api/calendars/:id     | Update calendar       |
| DELETE | /api/calendars/:id     | Delete calendar       |

### Users
| Method | Path                   | Description              |
|--------|------------------------|--------------------------|
| GET    | /api/users             | Search users (?q=)       |
| GET    | /api/users/availability| Slot availability check  |
| GET    | /api/users/:id/events  | User's public events     |

### Meetings
| Method | Path                        | Description           |
|--------|-----------------------------|-----------------------|
| GET    | /api/meetings               | My meeting requests   |
| POST   | /api/meetings               | Request a meeting     |
| PUT    | /api/meetings/:id/respond   | Accept or decline     |
| DELETE | /api/meetings/:id           | Cancel request        |

---

## Production Upgrade Path

1. **Database**: Replace `db.js` with PostgreSQL via `pg` or `prisma`
2. **Auth**: Add refresh tokens, university SSO (SAML/OAuth2)
3. **Calendar sync**: Integrate Google Calendar API / Microsoft Graph
4. **Email**: Send notifications via SendGrid/Nodemailer
5. **Deployment**: Dockerize both services, deploy to Railway/Render/AWS
6. **Real-time**: Add WebSocket (Socket.io) for live availability updates
