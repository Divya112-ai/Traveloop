# Traveloop Backend API

REST API for the Traveloop travel planning app. Built with Node.js, Express, MySQL, and JWT.

## Quick Start

### 1. Set up MySQL

Open MySQL Workbench and run these two files in order:
```
database/schema.sql   ← creates all tables
database/seed.sql     ← seeds 10 cities
```

### 2. Configure environment

Edit `.env` and set your MySQL password:
```env
DB_PASSWORD=your_actual_mysql_password
```

### 3. Install dependencies
```bash
npm install
```

### 4. Start the server
```bash
npm run dev       # development (nodemon, auto-restart)
npm start         # production
```

Server runs at **http://localhost:5000**

Health check: `GET http://localhost:5000/api/health`

---

## API Overview

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/signup | — | Register |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | ✅ | Current user |
| GET | /api/trips | ✅ | List my trips |
| POST | /api/trips | ✅ | Create trip |
| GET | /api/trips/:id | ✅ | Trip detail |
| PUT | /api/trips/:id | ✅ | Update trip |
| DELETE | /api/trips/:id | ✅ | Delete trip |
| POST | /api/trips/copy | ✅ | Copy public trip |
| POST | /api/stops | ✅ | Add stop to trip |
| PUT | /api/stops/:id | ✅ | Update stop |
| DELETE | /api/stops/:id | ✅ | Delete stop |
| GET | /api/cities | — | Search cities |
| GET | /api/cities/:id | — | City detail |
| POST | /api/cities | 🔐 Admin | Add city |
| GET | /api/activities/search | ✅ | Search activities |
| POST | /api/activities | ✅ | Add activity |
| PUT | /api/activities/:id | ✅ | Update activity |
| DELETE | /api/activities/:id | ✅ | Delete activity |
| GET | /api/budget/:trip_id | ✅ | Get budget |
| POST | /api/budget | ✅ | Add budget item |
| PUT | /api/budget/:id | ✅ | Update budget item |
| DELETE | /api/budget/:id | ✅ | Delete budget item |
| GET | /api/checklist/:trip_id | ✅ | Get checklist |
| POST | /api/checklist | ✅ | Add item |
| PUT | /api/checklist/:id | ✅ | Update item |
| DELETE | /api/checklist/:id | ✅ | Delete item |
| GET | /api/notes/:trip_id | ✅ | Get notes |
| POST | /api/notes | ✅ | Add note |
| PUT | /api/notes/:id | ✅ | Update note |
| DELETE | /api/notes/:id | ✅ | Delete note |
| POST | /api/share | ✅ | Generate share link |
| GET | /api/share/:token | — | View shared trip |
| GET | /api/users/me | ✅ | Get profile |
| PUT | /api/users/me | ✅ | Update profile |
| DELETE | /api/users/me | ✅ | Delete account |
| GET | /api/admin/stats | 🔐 Admin | Platform stats |
| GET | /api/admin/users | 🔐 Admin | All users |
| DELETE | /api/admin/users/:id | 🔐 Admin | Delete user |

## Authentication

All protected routes require:
```
Authorization: Bearer <jwt_token>
```

Token is returned from `/api/auth/login` and `/api/auth/signup`.
