# College Event Management

A full-stack application to manage college events, registrations, forms, certificates, profiles, and dashboards for different user roles.

## Tech Stack

- Frontend: React, Tailwind CSS, Zustand
- Backend: Node.js, Express
- Database: MongoDB (as configured in backend)

## Project Structure

- `frontend/` - Client application
- `backend/` - API server and business logic

## Setup

### 1. Install dependencies

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

- Copy `backend/.env.example` to `backend/.env`
- Fill in required environment variables

### 3. Run development servers

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

## Notes

- Do not commit secret keys or tokens.
- Keep `backend/uploads/*/.gitkeep` files to preserve required directories.
