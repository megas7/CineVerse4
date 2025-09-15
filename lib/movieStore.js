const fs = require('fs').promises;
const path = require('path');

let collection = null;
let movies = [];
const file = path.join(__dirname, '..', 'data', 'movies.json');

function useDb(db) {
  collection = db.collection('movies');
}

async function load() {
  if (collection) return; // data lives in MongoDB
  try {
    const data = await fs.readFile(file, 'utf-8');
    movies = JSON.parse(data);
  } catch {
    movies = [];
  }
}

async function save() {
  if (collection) return; // MongoDB handles persistence
  await fs.writeFile(file, JSON.stringify(movies, null, 2));
}

async function getAll() {
  if (collection) return await collection.find({}, { projection: { _id: 0 } }).toArray();
  return movies;
}

async function getById(id) {
  if (collection) return await collection.findOne({ id }, { projection: { _id: 0 } });
  return movies.find(m => m.id === id);
}

async function add(movie) {
  if (collection) {
    const last = await collection.find().sort({ id: -1 }).limit(1).next();
    const id = last ? last.id + 1 : 1;
    const entry = { id, ...movie };
    await collection.insertOne(entry);
    return entry;
  }
  const id = movies.length ? Math.max(...movies.map(m => m.id)) + 1 : 1;
  const entry = { id, ...movie };
  movies.push(entry);
  await save();
  return entry;
}

async function update(id, changes) {
  if (collection) {
    const result = await collection.findOneAndUpdate(
      { id },
      { $set: changes },
      { returnDocument: 'after', projection: { _id: 0 } }
    );
    return result.value;
  }
  const movie = movies.find(m => m.id === id);
  if (!movie) return null;
  Object.assign(movie, changes);
  await save();
  return movie;
}

async function remove(id) {
  if (collection) {
    const result = await collection.deleteOne({ id });
    return result.deletedCount > 0;
  }
  const index = movies.findIndex(m => m.id === id);
  if (index === -1) return false;
  movies.splice(index, 1);
  await save();
  return true;
}

module.exports = { useDb, load, getAll, getById, add, update, remove };
