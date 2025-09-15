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

