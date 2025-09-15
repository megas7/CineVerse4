const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

const file = path.join(__dirname, '..', 'data', 'users.json');
let users = [];

async function load() {
  try {
    const data = await fs.readFile(file, 'utf-8');
    users = JSON.parse(data);
  } catch {
    users = [];
  }
}

async function save() {
  await fs.writeFile(file, JSON.stringify(users, null, 2));
}

function getAll() {
  return users.map(u => ({ id: u.id, username: u.username }));
}

async function add({ username, password }) {
  const id = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
  const hash = await bcrypt.hash(password, 10);
  const entry = { id, username, hash };
  users.push(entry);
  await save();
  return { id, username };
}

async function remove(id) {
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return false;
  users.splice(idx, 1);
  await save();
  return true;
}

module.exports = { load, getAll, add, remove };
