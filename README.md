# Library Management System

React + Vite frontend, Express + SQLite backend.

## Run locally (VS Code, Windows)
Requires Node.js 18.18+ (LTS 20 or 22 recommended). From this folder:

```bash
npm install
npm run install-all
npm run dev
```
Frontend: http://localhost:5173 · API: http://localhost:5000

Optional, development only: `npm run seed` adds sample books, members and loans.

## Rules enforced by the API
- A book can't be issued when no copies are available.
- A member can hold at most 3 unreturned books (and not the same book twice).
- Books/members with active loans can't be deleted.
- ISBNs and member emails are unique.

## Production / deploy (single server)
`npm run build` then `npm start` serves everything at http://localhost:5000.
On a host: build `npm run build`, start `npm start`, env `PORT` and `DB_PATH` (e.g. `/data/library.db` on a persistent disk).
The app has no login; anyone with the URL can edit data.

## API
`/api/books`, `/api/members` (GET, POST, GET/PUT/DELETE `/:id`), `GET /api/loans` (`?status=`), `GET /api/loans/overdue`, `POST /api/loans`, `PUT /api/loans/:id/return`, `GET /api/dashboard/summary`
