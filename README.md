# CineVerse

Simple movie showcase demo with a Node.js backend and static frontend.

## Development

- Install dependencies: `npm install`
- Start server: `npm start`
- The app serves the frontend at http://localhost:3000/

This demo includes example data for *The Dark Knight* and *Interstellar*.

## Environment Variables

The server expects the following variables to be defined:

- `SESSION_SECRET` – secret string used to sign the session ID cookie.
- `MONGO_URI` – MongoDB connection string for storing session data.
