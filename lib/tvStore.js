const fs = require('fs').promises;
const path = require('path');

const file = path.join(__dirname, '..', 'data', 'tvshows.json');
let shows = [];

async function load() {
  try {
    const data = await fs.readFile(file, 'utf-8');
    shows = JSON.parse(data);
  } catch {
    shows = [];
  }
}

async function save() {
  await fs.writeFile(file, JSON.stringify(shows, null, 2));
}

function getAll() {
  return shows;
}

function getById(id) {
  return shows.find(s => s.id === id);
}

async function add(show) {
  const id = shows.length ? Math.max(...shows.map(s => s.id)) + 1 : 1;
  const entry = { id, ...show };
  shows.push(entry);
  await save();
  return entry;
}

async function update(id, changes) {
  const show = getById(id);
  if (!show) return null;
  Object.assign(show, changes);
  await save();
  return show;
}

async function remove(id) {
  const idx = shows.findIndex(s => s.id === id);
  if (idx === -1) return false;
  shows.splice(idx, 1);
  await save();
  return true;
}

module.exports = { load, getAll, getById, add, update, remove };
