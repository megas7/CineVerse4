# CineVerse1

CineVerse1 is a small Node.js demo that showcases a catalog of movies and TV shows.  It exposes a REST API, serves a static front‑end, and includes an authenticated admin panel for managing content and users.

## Features

- Express server with JSON file persistence for movies, TV shows and users
- Static front‑end served from the `public/` directory
- Admin panel secured with sessions, CSRF protection and rate limiting
- Optional MongoDB session store
- TMDB search integration for fetching metadata
- WebTorrent streaming support for magnet links

## Requirements

- [Node.js](https://nodejs.org/) 18 or later
- npm (comes with Node.js)
- Optional: MongoDB instance for persistent sessions
- Optional: TMDB API key for metadata search in the admin panel

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root with the environment variables below.

### Environment Variables

| Variable | Description |
|----------|-------------|
| `SESSION_SECRET` | Secret string used to sign the session ID cookie. **Required.** |
| `MONGO_URL` | MongoDB connection string for storing session data. `MONGO_URI` is also accepted for backward compatibility. If omitted, an in‑memory store is used. |
| `CORS_ORIGINS` | Comma‑separated list of allowed origins for CORS. Default: `http://localhost:3000`. |
| `ADMIN_USER` | Admin username. Default: `admin`. |
| `ADMIN_PASSWORD` | Admin password in plain text. The server hashes it on start. |
| `ADMIN_HASH` | Bcrypt hash of the admin password (used instead of `ADMIN_PASSWORD`). |
| `TMDB_API_KEY` | The Movie Database API key for metadata search. |
| `TMDB_READ_TOKEN` | TMDB v4 read token (optional; status only). |
| `PORT` | Port for the HTTP server. Default: `3000`. |
| `NODE_ENV` | Set to `production` to enable secure cookies. |

Example `.env`:
```env
SESSION_SECRET=change_me
MONGO_URL=mongodb://localhost:27017/cineverse
CORS_ORIGINS=http://localhost:3000
ADMIN_USER=admin
ADMIN_PASSWORD=supersecret
TMDB_API_KEY=your_tmdb_key
```

## Running the App

```bash
npm start
```

- Public site: [http://localhost:3000/](http://localhost:3000/)
- Admin login: [http://localhost:3000/admin-login.html](http://localhost:3000/admin-login.html)
- Admin panel (after login): [http://localhost:3000/admin](http://localhost:3000/admin)

## API Overview

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/movies` | List all movies. |
| `GET` | `/api/movies/:id` | Retrieve a movie by ID. |
| `GET` | `/api/tvshows` | List all TV shows. |
| `GET` | `/api/tvshows/:id` | Retrieve a TV show by ID. |

### Admin Endpoints *(require session authentication)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/admin/login` | Authenticate admin user. |
| `POST` | `/api/admin/logout` | Destroy admin session. |
| `GET` | `/api/admin/status` | Check add‑on configuration. |
| `GET` | `/api/admin/movies` | List movies. |
| `POST` | `/api/admin/movies` | Add a new movie. |
| `PUT` | `/api/admin/movies/:id` | Update a movie. |
| `DELETE` | `/api/admin/movies/:id` | Delete a movie. |
| `GET` | `/api/admin/tvshows` | List TV shows. |
| `POST` | `/api/admin/tvshows` | Add a new TV show. |
| `PUT` | `/api/admin/tvshows/:id` | Update a TV show. |
| `DELETE` | `/api/admin/tvshows/:id` | Delete a TV show. |
| `GET` | `/api/admin/users` | List users. |
| `POST` | `/api/admin/users` | Add a user (username & password). |
| `DELETE` | `/api/admin/users/:id` | Delete a user. |
| `GET` | `/api/admin/tmdb/search?type=movie&q=...` | Search TMDB for movies or shows. |

## Data & Project Structure

- `data/` – JSON files persisted to disk (`movies.json`, `tvshows.json`, `users.json`).
- `lib/` – in‑memory stores that load/save the JSON data.
- `routes/` – Express routers for public and admin APIs.
- `public/` – Static front‑end assets.
- `admin/` – Protected admin interface.
- `middleware/` – Custom Express middleware (e.g., admin auth).
- `server.js` – Application entry point.

## Testing

A placeholder test script is included:
```bash
npm test
```
It simply prints "No tests specified".

## License

This project is licensed under the [ISC License](LICENSE).

