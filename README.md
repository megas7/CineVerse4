# CineVerse1

Simple movie showcase demo with a Node.js backend and static frontend.

### Features

- Dark themed landing page with hero banner, navigation menu, search bar, and rows for Top 10, recommended, and latest movies and TV shows.
- Video.js-powered player for streaming torrents and viewing trailers.


## Development

- Install dependencies: `npm install`
- Start server: `npm start`
- The app serves the frontend at http://localhost:3000/
- Editors that use the TypeScript language service can leverage the included `jsconfig.json` to scope analysis to project files and ignore `node_modules`.

This demo includes example data for *The Dark Knight* and *Interstellar*.

## Admin Panel

A minimal admin interface is available for authenticated users.

1. **Configure credentials**

   Create a `.env` file or set environment variables with at least a user name, a password, and a session secret. The password can be provided as plain text (`ADMIN_PASSWORD`) or as a bcrypt hash (`ADMIN_HASH`). When `ADMIN_PASSWORD` is used, the server hashes it at startup.

   Example `.env`:

   ```
   ADMIN_USER=admin
   ADMIN_PASSWORD=secretpass
   SESSION_SECRET=some-random-string
   MONGO_URL=mongodb://localhost:27017/cineverse1
   CORS_ORIGINS=http://localhost:3000
   TMDB_API_KEY=your_tmdb_key
   TMDB_READ_TOKEN=your_tmdb_read_access_token
  ```

   To generate a hash manually instead:

   ```
   node -e "console.log(require('bcryptjs').hashSync('yourpassword', 10));"
   ```
   then set `ADMIN_HASH` to the resulting value.

   When `MONGO_URL` is provided, movies and TV shows are stored in their own MongoDB collections so each entry persists across restarts. If the database cannot be reached, the server logs a warning and falls back to in-memory session storage and local JSON files for movie data.

2. **Start the server**

   ```bash
   npm start
   ```

3. **Log in**

   Visit http://localhost:3000/admin-login.html. After authentication, the panel is served at `/admin`.

4. **Manage content**

   The admin dashboard now supports movies, TV shows, and user accounts. Authenticated admins can create, update, and delete entries using the UI or the following API endpoints:

   - Movies: `POST/PUT/DELETE /api/admin/movies`
   - TV shows: `POST/PUT/DELETE /api/admin/tvshows`
   - Users: `POST/DELETE /api/admin/users`

   A search box integrates with the [TMDB API](https://developer.themoviedb.org/docs) to auto-fill movie or show details. Set `TMDB_API_KEY` in your environment to enable these lookups.

  Movies may include a `magnet` or `torrent` field; when present, the stream page uses [WebTorrent](https://webtorrent.io/) in the browser alongside a [Video.js](https://videojs.com/) player to display peer statistics and stream the video. The play button is hidden if neither is supplied. Trailers also load through Video.js with YouTube support.

  TMDB lookups now fetch extended details including runtime, cast, director, rating, and age certification so new entries can be auto-filled with complete metadata.

  The dashboard's **Add-on Status** section reports whether TMDB credentials are configured and if the WebTorrent player is available.

   All modifying requests must include a valid CSRF token. Retrieve one from `/api/csrf-token` and send it in the `CSRF-Token` header. The built-in admin scripts handle this automatically.

The server uses Helmet, secure cookies, and rate limiting to help protect against common attacks, but further hardening may be required for production deployments.
