require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');
const csurf = require('csurf');
const bcrypt = require('bcryptjs');
const { MongoClient } = require('mongodb');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const helmet = require('helmet');

const movieStore = require('./lib/movieStore');
const tvStore = require('./lib/tvStore');
const userStore = require('./lib/userStore');
const { ensureAdmin } = require('./middleware/auth');
const adminRouter = require('./routes/admin');
const moviesRouter = require('./routes/movies');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret',
    resave: false,
    saveUninitialized: false,
    store: process.env.MONGO_URI
      ? MongoStore.create({ mongoUrl: process.env.MONGO_URI })
      : undefined,
  })
);

if (!process.env.MONGO_URI) {
  console.warn('MONGO_URI not set; using default memory session store');
}
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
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
function startServer() {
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

  app.use(
    '/api/admin',
    adminRouter({
      movieStore,
      tvStore,
      userStore,
      adminUser,
      adminHash,
      csrfProtection,
      tmdbApiKey: process.env.TMDB_API_KEY
    })
  );
  app.use('/api/movies', moviesRouter(movieStore));
  app.use('/api/tvshows', moviesRouter(tvStore));

  app.get('/admin', ensureAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
  });
  app.get('/admin/admin.js', ensureAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'admin.js'));
  });

  const PORT = process.env.PORT || 3000;
  Promise.all([movieStore.load(), tvStore.load(), userStore.load()]).then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
}

if (process.env.MONGO_URL) {
  MongoClient.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 5000 })
    .then(client => {
      sessionOptions.store = MongoStore.create({ client });
      startServer();
    })
    .catch(err => {
      console.warn(`Failed to connect to MongoDB at ${process.env.MONGO_URL}: ${err.message}; using in-memory session store`);
      startServer();
    });
} else {
  console.warn('MONGO_URL not set; using in-memory session store');
  startServer();
}
