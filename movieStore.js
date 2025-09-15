const fs = require('fs').promises;
const path = require('path');

const dataFile = path.join(__dirname, 'data', 'movies.json');

async function readMovies() {
  try {
    const data = await fs.readFile(dataFile, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(dataFile, '[]');
      return [];
    }
    throw err;
  }
}

async function writeMovies(movies) {
  await fs.writeFile(dataFile, JSON.stringify(movies, null, 2));
}

async function getAll() {
  return await readMovies();
}

async function getById(id) {
  const movies = await readMovies();
  return movies.find(m => m.id === id);
}

async function add(movie) {
  const movies = await readMovies();
  const maxId = movies.reduce((max, m) => Math.max(max, m.id), 0);
  const newMovie = { id: maxId + 1, ...movie };
  movies.push(newMovie);
  await writeMovies(movies);
  return newMovie;
}

async function update(id, movie) {
  const movies = await readMovies();
  const index = movies.findIndex(m => m.id === id);
  if (index === -1) return null;
  movies[index] = { id, ...movie };
  await writeMovies(movies);
  return movies[index];
}

async function remove(id) {
  const movies = await readMovies();
  const index = movies.findIndex(m => m.id === id);
  if (index === -1) return false;
  movies.splice(index, 1);
  await writeMovies(movies);
  return true;
}

module.exports = {
  getAll,
  getById,
  add,
  update,
  remove
};

