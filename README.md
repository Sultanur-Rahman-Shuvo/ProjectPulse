## Project Overview

ProjectPulse is a web app for tracking project health, client satisfaction, team progress, and risks in real time focusing on project health monitoring and structured feedback using role based dashboards. Roles: Admin (full control), Employee (check-ins, risks), Client (feedback, visibility).

## Tech Stack

- Frontend: Next.js 14, React, Tailwind CSS, Axios
- Backend: Express.js 4, MongoDB with Mongoose, JWT (jsonwebtoken), bcryptjs

## Backend Choice

Express.js (separate API) for clear MVC structure, simple MongoDB integration, and full control over auth and middleware.

## Setup

1. Install deps (root, backend, frontend):

```bash
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

2. Env files:

- backend/.env

```
MONGODB_URI=mongodb://localhost:27017/projectpulse
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

- frontend/.env.local

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

3. Run MongoDB (local) then start both apps from root:

```bash
npm run dev
```

Backend: http://localhost:5000 | Frontend: http://localhost:3000

## Demo Credentials

(Seeded) password for all: **password123**

- Admin: admin@projectpulse.com
- Employee: john@projectpulse.com
- Client: client1@techcorp.com

## Health Score Logic (0-100)

- Client satisfaction (last 2 weeks) – weight 30%
- Employee confidence (last 2 weeks) – weight 25%
- Progress vs timeline (expected vs actual) – weight 25%
- Flagged issues – up to -10 points total
- Open risks – high (-5 each) / medium (-2 each)
  Status: 80-100 On Track, 60-79 At Risk, 0-59 Critical.

## Live URL

Link: https://project-pulse-ochre.vercel.app/login