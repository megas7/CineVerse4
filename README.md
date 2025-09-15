# CineVerse


Simple movie showcase demo with a Node.js backend and static frontend.

## Development

- Install dependencies: `npm install`
- Start server: `npm start`
- The app serves the frontend at http://localhost:3000/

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
  ```

   To generate a hash manually instead:

   ```
   node -e "console.log(require('bcryptjs').hashSync('yourpassword', 10));"
   ```
   then set `ADMIN_HASH` to the resulting value.

2. **Start the server**

   ```bash
   npm start
   ```

3. **Log in**

   Visit http://localhost:3000/admin-login.html. After authentication, the panel is served at `/admin`.

4. **Manage movies**

   Authenticated admins can create, update, and delete movies using the dashboard or the following API endpoints:

   - `POST /api/admin/movies`
   - `PUT /api/admin/movies/:id`
   - `DELETE /api/admin/movies/:id`

   All modifying requests must include a valid CSRF token. Retrieve one from `/api/csrf-token` and send it in the `CSRF-Token` header. The built-in admin scripts handle this automatically.

The server uses Helmet, secure cookies, and rate limiting to help protect against common attacks, but further hardening may be required for production deployments.
=======
## Environment Variables

The server expects the following variables to be defined:

- `SESSION_SECRET` – secret string used to sign the session ID cookie.
- `MONGO_URI` – MongoDB connection string for storing session data.
main
