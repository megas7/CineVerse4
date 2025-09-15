# CineVerse1

Simple movie showcase demo with a Node.js backend and static frontend.

### Features

- Dark themed landing page with hero banner, navigation menu, search bar, and rows for Top 10, recommended, and latest movies and TV shows.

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

   If `MONGO_URL` is omitted or the database cannot be reached, the server will log a warning and fall back to the default in-memory session store.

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

   Movies may include a `magnet` field; when present, the movie page uses [WebTorrent](https://webtorrent.io/docs) to stream the content directly in the browser.

   The dashboard's **Add-on Status** section reports whether TMDB credentials are configured and if WebTorrent support is available.

   All modifying requests must include a valid CSRF token. Retrieve one from `/api/csrf-token` and send it in the `CSRF-Token` header. The built-in admin scripts handle this automatically.

The server uses Helmet, secure cookies, and rate limiting to help protect against common attacks, but further hardening may be required for production deployments.
