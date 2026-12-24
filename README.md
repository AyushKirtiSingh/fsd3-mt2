# Campus Event Registration System (`fsd3-mt2`)

Full Stack Development – MT2 Practical Examination Project built with the MERN stack (**React.js (Vite)**, **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**).

- **Student Name:** Ayush Kirti Singh
- **Roll Number:** 2500320100368

---

## Live Deployment

- **Frontend:** https://fsd3-mt2-frontend-t6c1.onrender.com
- **Backend API:** https://fsd3-mt2-saym.onrender.com (API base: `https://fsd3-mt2-saym.onrender.com/api`)
- **Health Check:** https://fsd3-mt2-saym.onrender.com/api/health

---

## Features

### 1. Event Management
- Add new campus events (`title`, `description`, `category`, `venue`, `eventDate`, `maxParticipants`).
- Supported categories: `Workshop`, `Seminar`, `Hackathon`, `Competition`.
- View all available events with live seat availability indicators.
- Search events by title and filter by category.
- Delete existing events (with inline confirmation and cleanup of associated registrations).

### 2. Student Registration
- Register students (`studentName`, `rollNumber`, `email`, `department`, `eventId`) for available events.
- Full validation on both frontend and backend:
  - All fields are mandatory.
  - Selected event must exist.
  - Duplicate registration prevention (a student cannot register twice for the same event, enforced via API check and MongoDB compound unique index).
  - Event capacity enforcement (`maxParticipants`).
- View all registered students along with complete event details, search, and event filter.

### 3. Dashboard
- Live summary of total events, total registrations, available seats, and active categories.
- Category distribution chart and quick links to upcoming events and recent registrations.
- Persistent student footer (name and roll number) displayed across all pages.

---

## Project Structure

```text
fsd3-mt2/
├── frontend/
│   ├── public/
│   │   └── _redirects
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── EventForm.jsx
│   │   │   ├── EventList.jsx
│   │   │   ├── RegistrationForm.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Events.jsx
│   │   │   └── Registrations.jsx
│   │   ├── services/
│   │   │   ├── event.service.js
│   │   │   └── registration.service.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Event.js
│   │   └── Registration.js
│   ├── controllers/
│   │   ├── event.controller.js
│   │   └── registration.controller.js
│   ├── routes/
│   │   ├── event.routes.js
│   │   └── registration.routes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## Database Schema (`CampusEventDB`)

- **`events` collection** (`timestamps: true`):
  - `title` (`String`, required)
  - `description` (`String`, required)
  - `category` (`String`, enum: `Workshop`, `Seminar`, `Hackathon`, `Competition`)
  - `venue` (`String`, required)
  - `eventDate` (`Date`, required)
  - `maxParticipants` (`Number`, required, min `1`)
- **`registrations` collection** (`timestamps: true`):
  - `studentName` (`String`, required)
  - `rollNumber` (`String`, required)
  - `email` (`String`, required)
  - `department` (`String`, required)
  - `eventId` (`ObjectId`, ref: `Event`, required)
  - Case-insensitive unique compound index on `{ rollNumber, eventId }`

---

## REST API Endpoints

### Event APIs
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/events` | Add a new event |
| `GET` | `/api/events` | Get all events (supports optional `?search=<title>`) |
| `DELETE` | `/api/events/:id` | Delete an event and its associated registrations |

### Student Registration APIs
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/registrations` | Register a student for an event |
| `GET` | `/api/registrations` | Get all registrations with populated event details |

### Utility
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |

---

## Local Setup & Execution

### Prerequisites
- Node.js (v18+)
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update MONGO_URI in .env (e.g. mongodb://127.0.0.1:27017/CampusEventDB)
npm install
npm run dev
```
The backend runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

---

## Environment Variables

### `backend/.env.example`
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/CampusEventDB?retryWrites=true&w=majority
CLIENT_URL=https://<your-frontend-render-url>.onrender.com
```

### `frontend/.env.example`
```env
VITE_API_URL=https://<your-backend-render-url>.onrender.com/api
```

> **Note:** Real `.env` files and `node_modules/` are excluded via `.gitignore` and must never be committed to GitHub.

---

## Deployment on Render

### Backend (Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `MONGO_URI`, `CLIENT_URL` (Render sets `PORT` automatically)

### Frontend (Static Site)
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:** `VITE_API_URL=https://<your-backend-render-url>.onrender.com/api`
- **Redirects/Rewrites:** Included via `frontend/public/_redirects` (`/* /index.html 200`) for React Router SPA routes.

