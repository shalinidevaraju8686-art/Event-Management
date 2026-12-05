# Event Management & Registration System

Full-stack app built with **React (Vite)**, **Node.js + Express**, **MongoDB + Mongoose**, and **JWT** authentication.

## Features
- User registration and login (JWT, passwords hashed with bcrypt)
- Display upcoming events: name, description, date & time, venue, organizer, available seats
- Search events and filter by category
- Register for events; registration blocked when seats are full or already registered
- User dashboard showing the user's registered events (with cancel option)
- Admin panel: create, update and delete events; see registered participant counts

## Project structure
```
event-management/
├── backend/    Express API (server.js, models, routes, middleware)
└── frontend/   React app (Vite)
```

## Prerequisites
- Node.js 18+ (https://nodejs.org)
- MongoDB: either a local install, or a free MongoDB Atlas cluster (https://www.mongodb.com/atlas)
- VS Code (https://code.visualstudio.com)

## Setup in VS Code

1. Extract the zip and open the `event-management` folder in VS Code.
2. Open two terminals (Terminal > New Terminal, then the split button).

**Terminal 1: backend**
```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
```
Edit `backend/.env`:
- `MONGO_URI`: your local URI or your Atlas connection string
- `JWT_SECRET`: any long random string

Then:
```bash
npm install
npm run seed      # creates admin account + sample events (run once)
npm run dev       # starts API on http://localhost:5000
```

**Terminal 2: frontend**
```bash
cd frontend
npm install
npm run dev       # starts app on http://localhost:5173
```

3. Open http://localhost:5173 in your browser.

## Test accounts
- **Admin:** admin@example.com / admin123 (created by the seed script)
- **User:** click Register to create one

## Testing the API with Postman
- `POST http://localhost:5000/api/auth/register` with JSON `{ "name", "email", "password" }`
- `POST http://localhost:5000/api/auth/login` returns a `token`
- For protected routes, add the header `Authorization: Bearer <token>`
- Main routes:
  - `GET /api/events`: upcoming events (supports `?search=` and `?category=`)
  - `POST /api/events`: create (admin)
  - `PUT /api/events/:id`: update (admin)
  - `DELETE /api/events/:id`: delete (admin)
  - `POST /api/registrations/:eventId`: register
  - `GET /api/registrations/mine`: my registrations
  - `DELETE /api/registrations/:eventId`: cancel registration

## Deployment (from the slides)
- Backend on **Render**: create a Web Service, root directory `backend`, build command `npm install`, start command `npm start`, and set the environment variables from `.env`.
- Frontend on **Vercel**: import the repo, root directory `frontend`. Add a `vercel.json` rewrite for `/api/*` pointing to your Render URL, or set the API base URL in `src/api.js`.
- Use Git and GitHub for version control: `git init`, `git add .`, `git commit -m "event management app"`.
