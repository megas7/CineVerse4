const fs = require('fs').promises;
const path = require('path');

let collection = null;
let shows = [];
const file = path.join(__dirname, '..', 'data', 'tvshows.json');

function useDb(db) {
  collection = db.collection('tvshows');
}

async function load() {
  if (collection) return;
  try {
    const data = await fs.readFile(file, 'utf-8');
    shows = JSON.parse(data);
  } catch {
    shows = [];
  }
}

async function save() {
  if (collection) return;
  await fs.writeFile(file, JSON.stringify(shows, null, 2));
}

async function getAll() {
  if (collection) return await collection.find({}, { projection: { _id: 0 } }).toArray();
  return shows;
}

async function getById(id) {
  if (collection) return await collection.findOne({ id }, { projection: { _id: 0 } });
  return shows.find(s => s.id === id);
}

async function add(show) {
  if (collection) {
    const last = await collection.find().sort({ id: -1 }).limit(1).next();
    const id = last ? last.id + 1 : 1;
    const entry = { id, ...show };
    await collection.insertOne(entry);
    return entry;
  }
  const id = shows.length ? Math.max(...shows.map(s => s.id)) + 1 : 1;
  const entry = { id, ...show };
  shows.push(entry);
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
  const show = shows.find(s => s.id === id);
  if (!show) return null;
  Object.assign(show, changes);
  await save();
  return show;
}

async function remove(id) {
  if (collection) {
    const result = await collection.deleteOne({ id });
    return result.deletedCount > 0;
  }
  const idx = shows.findIndex(s => s.id === id);
  if (idx === -1) return false;
  shows.splice(idx, 1);
  await save();
  return true;
}

module.exports = { useDb, load, getAll, getById, add, update, remove };
