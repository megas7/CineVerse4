const express = require('express');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { ensureAdmin } = require('../middleware/auth');

module.exports = ({ movieStore, adminUser, adminHash, csrfProtection }) => {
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

  const adminEditLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many modification attempts'
  });

  const movieValidators = [
    body('title').trim().isLength({ min: 1 }).escape(),
    body('overview').trim().isLength({ min: 1 }).escape(),
    body('poster').optional({ checkFalsy: true }).isURL(),
    body('backdrop').optional({ checkFalsy: true }).isURL(),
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

  router.post('/movies', ensureAdmin, adminEditLimiter, csrfProtection, movieValidators, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { title, overview, poster = '', backdrop = '', cast = [] } = req.body;
    const movie = await movieStore.add({ title, overview, poster, backdrop, cast });
    res.status(201).json(movie);
  });

  const updateValidators = [
    body('title').optional().trim().isLength({ min: 1 }).escape(),
    body('overview').optional().trim().isLength({ min: 1 }).escape(),
    body('poster').optional({ checkFalsy: true }).isURL(),
    body('backdrop').optional({ checkFalsy: true }).isURL(),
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

  router.delete('/movies/:id', ensureAdmin, adminEditLimiter, csrfProtection, async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const ok = await movieStore.remove(id);
    if (!ok) return res.status(404).json({ error: 'Movie not found' });
    res.json({ message: 'Deleted' });
  });

  router.get('/movies', ensureAdmin, (req, res) => {
    res.json(movieStore.getAll());
  });

  return router;
};
