const fs = require('fs').promises;
const path = require('path');

const file = path.join(__dirname, '..', 'data', 'movies.json');
let movies = [];

async function load() {
  try {
    const data = await fs.readFile(file, 'utf-8');
    movies = JSON.parse(data);
  } catch {
    movies = [];
  }
}

async function save() {
  await fs.writeFile(file, JSON.stringify(movies, null, 2));
}

function getAll() {
  return movies;
}

function getById(id) {
  return movies.find(m => m.id === id);
}

async function add(movie) {
  const id = movies.length ? Math.max(...movies.map(m => m.id)) + 1 : 1;
  const entry = { id, ...movie };
  movies.push(entry);
  await save();
  return entry;
}

async function update(id, changes) {
  const movie = getById(id);
  if (!movie) return null;
  Object.assign(movie, changes);
  await save();
  return movie;
}

async function remove(id) {
  const index = movies.findIndex(m => m.id === id);
  if (index === -1) return false;
  movies.splice(index, 1);
  await save();
  return true;
}

module.exports = {
  load,
  getAll,
  getById,
  add,
  update,
  remove
};
