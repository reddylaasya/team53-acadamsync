# AcademSync — Academic Calendar & Meeting Sync System
 
**Team 53** | Laasya · Bhuvi · Dhanya · Siddharth Reddy · Hari · Lohith · Ashish · Siddharth Varma
 
---
 
## Deployment
 
No live deployment URL. Run locally using the steps below.
 
---
 
## Steps to run on your local PC
 
### Prerequisites
- **Node.js v18 or above** — download from https://nodejs.org
- **VS Code** — download from https://code.visualstudio.com
### 1. Clone the repository
```bash
git clone https://github.com/YOURUSERNAME/acadamsync.git
cd acadamsync
```
 
### 2. Start the backend
```bash
cd backend
npm install
npm run dev
```
Backend runs on **http://localhost:5001**
 
> If you see `EADDRINUSE: address already in use :::5000`, open `backend/.env` and change `PORT=5000` to `PORT=5001`. On Mac, AirPlay uses port 5000 by default.
 
### 3. Start the frontend (open a new terminal)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173**
 
### 4. Open in browser
Go to **http://localhost:5173** and log in with any demo account below.
 
---
 
## Demo Accounts
 
| Name | Email | Password | Role |
|---|---|---|---|
| Dr. Ananya Sharma | ananya@university.edu | password123 | Faculty |
| Prof. Rajesh Mehta | rajesh@university.edu | password123 | Faculty |
| Dr. Priya Reddy | priya@university.edu | password123 | Faculty |
| Ravi Kumar | ravi@university.edu | password123 | Student |
| Sneha Patel | sneha@university.edu | password123 | Student |
 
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
---
 
## Notes for evaluators
 
- The application uses an **in-memory database**. Data resets when the backend is restarted — this is a known limitation documented in our test plan. All application logic, authentication, and API routes are fully functional during a session.
- **No database installation required** — zero external setup beyond Node.js.
- **JWT authentication** is implemented on every protected route.
- **15 REST API endpoints** across 5 modules — all fully functional.
- The in-memory database can be replaced with PostgreSQL or SQLite as a straightforward upgrade. See Production Upgrade Path below.
---
 
## Project Structure
 
```
acadamsync/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── db.js                  # In-memory database + seed data
│   ├── .env                   # Environment variables (PORT, JWT_SECRET)
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   └── routes/
│       ├── auth.js            # POST /login, /register, GET /me
│       ├── events.js          # CRUD /events
│       ├── calendars.js       # CRUD /calendars + /shared
│       ├── users.js           # GET /users, /availability
│       └── meetings.js        # Meeting requests + respond
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx           # React entry point
│       ├── App.jsx            # Router + auth guards
│       ├── api.js             # API client (fetch wrapper + JWT headers)
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   └── Dashboard.jsx  # Main calendar view
│       ├── components/
│       │   ├── Sidebar.jsx       # Mini-cal, calendars list, upcoming events
│       │   ├── WeekView.jsx      # 7-day time grid with event blocks
│       │   ├── EventModal.jsx    # Create / edit events
│       │   └── MeetingsPanel.jsx # Inbox, sent, new meeting request
│       └── styles/
│           └── global.css
│
└── documents/
    ├── Problem_Statement.pdf
    ├── SRS.pdf
    ├── SDS.pdf
    └── Test_Plan.xlsx
```
 
---
 
## API Reference
 
### Auth
| Method | Path | Description |
|---|---|---|
| POST | /api/auth/login | Login → JWT token |
| POST | /api/auth/register | Register new user |
| GET | /api/auth/me | Current user info |
 
### Events
| Method | Path | Description |
|---|---|---|
| GET | /api/events | All events for current user (filterable) |
| GET | /api/events/:id | Single event with attendee details |
| POST | /api/events | Create event |
| PUT | /api/events/:id | Update event (creator only) |
| DELETE | /api/events/:id | Delete event (creator only) |
 
### Calendars
| Method | Path | Description |
|---|---|---|
| GET | /api/calendars | My calendars |
| GET | /api/calendars/shared | Colleagues' shared calendars |
| POST | /api/calendars | Create calendar |
| PUT | /api/calendars/:id | Update calendar |
| DELETE | /api/calendars/:id | Delete calendar |
 
### Users
| Method | Path | Description |
|---|---|---|
| GET | /api/users | Search users (?q=name) |
| GET | /api/users/availability | Real-time slot availability (?userIds=&date=) |
| GET | /api/users/:id/events | User's public calendar events |
 
### Meetings
| Method | Path | Description |
|---|---|---|
| GET | /api/meetings | My meeting requests (inbox + sent) |
| POST | /api/meetings | Send meeting request with proposed slots |
| PUT | /api/meetings/:id/respond | Accept (auto-creates event) or decline |
| DELETE | /api/meetings/:id | Cancel request |
 
---
 
## Tech Stack
 
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, date-fns |
| Backend | Node.js, Express 4, ES Modules |
| Auth | JSON Web Tokens (JWT), bcryptjs |
| Database | In-memory (JavaScript arrays) |
| Dev tooling | Nodemon, Vite HMR |
 
---
 
## Production Upgrade Path
 
1. **Database** — Replace `db.js` with PostgreSQL via `pg` or `prisma`
2. **Auth** — Add refresh tokens, university SSO (SAML / OAuth2)
3. **Calendar sync** — Integrate Google Calendar API / Microsoft Graph
4. **Email** — Send notifications via SendGrid or Nodemailer
5. **Deployment** — Dockerize both services, deploy to Railway / Render / AWS
6. **Real-time** — Add WebSocket (Socket.io) for live availability updates
 
