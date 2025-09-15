const express = require('express');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { ensureAdmin } = require('../middleware/auth');

module.exports = ({ movieStore, tvStore, userStore, adminUser, adminHash, csrfProtection, tmdbApiKey }) => {
  const router = express.Router();

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many login attempts'
  });

  router.post('/login', loginLimiter, csrfProtection, async (req, res) => {
    const { username, password } = req.body;
    if (!adminHash) return res.status(500).json({ error: 'Admin credentials not set' });
    if (username !== adminUser) return res.status(401).json({ error: 'Invalid credentials' });
    const match = await bcrypt.compare(password, adminHash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    req.session.authenticated = true;
    res.json({ message: 'Logged in' });
  });

  router.post('/logout', ensureAdmin, csrfProtection, (req, res) => {
    req.session.destroy(() => res.json({ message: 'Logged out' }));
  });

  router.get('/status', ensureAdmin, (req, res) => {
    res.json({
      tmdbApiKey: Boolean(tmdbApiKey),
      tmdbReadToken: Boolean(process.env.TMDB_READ_TOKEN),
      webtorrent: true
    });
  });

  const adminEditLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many modification attempts'
  });

  const itemValidators = [
    body('title').trim().isLength({ min: 1 }).escape(),
    body('overview').trim().isLength({ min: 1 }).escape(),
    body('poster').optional({ checkFalsy: true }).isURL(),
    body('backdrop').optional({ checkFalsy: true }).isURL(),
    body('trailer').optional({ checkFalsy: true }).isURL(),
    body('magnet').optional({ checkFalsy: true }).trim(),
    body('cast')
      .optional()
      .customSanitizer(value =>
        Array.isArray(value)
          ? value
          : String(value)
              .split(',')
              .map(s => s.trim())
              .filter(Boolean)
      )
  ];

  router.post('/movies', ensureAdmin, adminEditLimiter, csrfProtection, itemValidators, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { title, overview, poster = '', backdrop = '', cast = [], trailer = '', magnet = '' } = req.body;
    const movie = await movieStore.add({ title, overview, poster, backdrop, cast, trailer, magnet });
    res.status(201).json(movie);
  });

  router.post('/tvshows', ensureAdmin, adminEditLimiter, csrfProtection, itemValidators, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { title, overview, poster = '', backdrop = '', cast = [], trailer = '' } = req.body;
    const show = await tvStore.add({ title, overview, poster, backdrop, cast, trailer });
    res.status(201).json(show);
  });

  const updateValidators = [
    body('title').optional().trim().isLength({ min: 1 }).escape(),
    body('overview').optional().trim().isLength({ min: 1 }).escape(),
    body('poster').optional({ checkFalsy: true }).isURL(),
    body('backdrop').optional({ checkFalsy: true }).isURL(),
    body('trailer').optional({ checkFalsy: true }).isURL(),
    body('magnet').optional({ checkFalsy: true }).trim(),
    body('cast')
      .optional()
      .customSanitizer(value =>
        Array.isArray(value)
          ? value
          : String(value)
              .split(',')
              .map(s => s.trim())
              .filter(Boolean)
      )
  ];

  router.put('/movies/:id', ensureAdmin, adminEditLimiter, csrfProtection, updateValidators, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const id = parseInt(req.params.id, 10);
    const movie = await movieStore.update(id, req.body);
    if (!movie) return res.status(404).json({ error: 'Movie not found' });
    res.json(movie);
  });

  router.put('/tvshows/:id', ensureAdmin, adminEditLimiter, csrfProtection, updateValidators, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const id = parseInt(req.params.id, 10);
    const show = await tvStore.update(id, req.body);
    if (!show) return res.status(404).json({ error: 'Show not found' });
    res.json(show);
  });

  router.delete('/movies/:id', ensureAdmin, adminEditLimiter, csrfProtection, async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const ok = await movieStore.remove(id);
    if (!ok) return res.status(404).json({ error: 'Movie not found' });
    res.json({ message: 'Deleted' });
  });

  router.delete('/tvshows/:id', ensureAdmin, adminEditLimiter, csrfProtection, async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const ok = await tvStore.remove(id);
    if (!ok) return res.status(404).json({ error: 'Show not found' });
    res.json({ message: 'Deleted' });
  });

  router.get('/movies', ensureAdmin, (req, res) => {
    res.json(movieStore.getAll());
  });

  router.get('/tvshows', ensureAdmin, (req, res) => {
    res.json(tvStore.getAll());
  });

  router.get('/users', ensureAdmin, (req, res) => {
    res.json(userStore.getAll());
  });

  router.post(
    '/users',
    ensureAdmin,
    adminEditLimiter,
    csrfProtection,
    [body('username').trim().isLength({ min: 1 }), body('password').isLength({ min: 5 })],
    async (req, res) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const user = await userStore.add(req.body);
      res.status(201).json(user);
    }
  );

  router.delete('/users/:id', ensureAdmin, adminEditLimiter, csrfProtection, async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const ok = await userStore.remove(id);
    if (!ok) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'Deleted' });
  });

  router.get('/tmdb/search', ensureAdmin, async (req, res) => {
    if (!tmdbApiKey) return res.status(500).json({ error: 'TMDB API key not set' });
    const q = req.query.q || '';
    const type = req.query.type === 'tv' ? 'tv' : 'movie';
    const resp = await fetch(`https://api.themoviedb.org/3/search/${type}?api_key=${tmdbApiKey}&query=${encodeURIComponent(q)}`);
    const data = await resp.json();
    if (!data.results || !data.results.length) return res.status(404).json({ error: 'Not found' });
    const first = data.results[0];
    const detailResp = await fetch(`https://api.themoviedb.org/3/${type}/${first.id}?api_key=${tmdbApiKey}&append_to_response=videos`);
    const detail = await detailResp.json();
    const trailer = detail.videos && detail.videos.results ? detail.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube') : null;
    res.json({
      title: type === 'movie' ? detail.title : detail.name,
      overview: detail.overview,
      poster: detail.poster_path ? `https://image.tmdb.org/t/p/w500${detail.poster_path}` : '',
      backdrop: detail.backdrop_path ? `https://image.tmdb.org/t/p/original${detail.backdrop_path}` : '',
      trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : ''
    });
  });

  return router;
};
