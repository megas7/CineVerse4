require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const csurf = require('csurf');
const bcrypt = require('bcryptjs');

const movieStore = require('./lib/movieStore');
const adminRouter = require('./routes/admin');
const moviesRouter = require('./routes/movies');
const { ensureAdmin } = require('./middleware/auth');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        objectSrc: ["'none'"]
      }
    }
  })
);

const allowedOrigins = process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:3000'];
const corsMiddleware = cors({ origin: allowedOrigins });
app.use((req, res, next) => {
  if (req.path.startsWith('/api/admin')) return next();
  return corsMiddleware(req, res, next);
});

app.use(cookieParser());
app.use(express.json());

const sessionOptions = {
  secret: process.env.SESSION_SECRET || 'change_this_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production'
  }
};
if (process.env.MONGO_URL) {
  sessionOptions.store = MongoStore.create({ mongoUrl: process.env.MONGO_URL });
} else {
  console.warn('MONGO_URL not set; using in-memory session store');
}
app.use(session(sessionOptions));

app.use(express.static(path.join(__dirname, 'public')));

const csrfProtection = csurf({ cookie: true });

const adminUser = process.env.ADMIN_USER || 'admin';
let adminHash = process.env.ADMIN_HASH;
if (!adminHash && process.env.ADMIN_PASSWORD) {
  adminHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);
}
if (!adminHash) {
  console.warn('Admin credentials not set. Set ADMIN_HASH or ADMIN_PASSWORD to enable admin login.');
}

app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

app.use('/api/admin', adminRouter({ movieStore, adminUser, adminHash, csrfProtection }));
app.use('/api/movies', moviesRouter(movieStore));

app.get('/admin', ensureAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});
app.get('/admin/admin.js', ensureAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'admin.js'));
});

const PORT = process.env.PORT || 3000;
movieStore.load().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
=======
const express = require('express');
const cors = require('cors');
const path = require('path');
const movieStore = require('./movieStore');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const app = express();
app.use(cors());
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
    }),
  })
);
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/movies', async (req, res) => {
  const movies = await movieStore.getAll();
  res.json(movies);
});

app.get('/api/movies/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const movie = await movieStore.getById(id);
  if (movie) {
    res.json(movie);
  } else {
    res.status(404).json({ error: 'Movie not found' });
  }
});

app.post('/api/movies', async (req, res) => {
  const movie = await movieStore.add(req.body);
  res.status(201).json(movie);
});

app.put('/api/movies/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const updated = await movieStore.update(id, req.body);
  if (updated) {
    res.json(updated);
  } else {
    res.status(404).json({ error: 'Movie not found' });
  }
});

app.delete('/api/movies/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const removed = await movieStore.remove(id);
  if (removed) {
    res.status(204).end();
  } else {
    res.status(404).json({ error: 'Movie not found' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});