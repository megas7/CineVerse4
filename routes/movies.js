const express = require('express');

module.exports = movieStore => {
  const router = express.Router();

  router.get('/', (req, res) => {
    res.json(movieStore.getAll());
  });

  router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const movie = movieStore.getById(id);
    if (movie) return res.json(movie);
    res.status(404).json({ error: 'Movie not found' });
  });

  return router;
};
