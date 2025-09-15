const express = require('express');

module.exports = movieStore => {
  const router = express.Router();

  router.get('/', async (req, res) => {
    res.json(await movieStore.getAll());
  });

  router.get('/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const movie = await movieStore.getById(id);
    if (movie) return res.json(movie);
    res.status(404).json({ error: 'Movie not found' });
  });

  return router;
};
