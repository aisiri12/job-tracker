# Job Tracker

A full-stack app to track job applications through Applied, Interview, Offer and Rejected.

## Features
- Add, update and delete applications
- Search by company or role
- Count per status, light and dark mode

## Tech stack
HTML, CSS, JavaScript, Node.js, Express, SQLite

## Run locally
Needs Node.js 22.13 or newer.

    npm install
    npm start

Open http://localhost:3000

## API
| Method | Route | Purpose |
|---|---|---|
| GET | /api/jobs | List applications |
| POST | /api/jobs | Add `{ company, role }` |
| PATCH | /api/jobs/:id | Change `{ status }` |
| DELETE | /api/jobs/:id | Delete |
