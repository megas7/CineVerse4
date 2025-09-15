async function csrfFetch(url, options = {}) {
  const tokenRes = await fetch('/api/csrf-token');
  const { csrfToken } = await tokenRes.json();
  options.headers = { ...(options.headers || {}), 'CSRF-Token': csrfToken };
  return fetch(url, options);
}

async function loadStatus() {
  const res = await fetch('/api/admin/status');
  if (!res.ok) return;
  const data = await res.json();
  document.getElementById('tmdbKeyStatus').textContent = data.tmdbApiKey ? 'configured' : 'missing';
  document.getElementById('tmdbTokenStatus').textContent = data.tmdbReadToken ? 'configured' : 'missing';
  document.getElementById('webtorrentStatus').textContent = data.webtorrent ? 'enabled' : 'disabled';
}

// Movies
async function loadMovies() {
  const res = await fetch('/api/admin/movies');
  if (!res.ok) return;
  const movies = await res.json();
  const list = document.getElementById('movieList');
  list.innerHTML = '';
  movies.forEach(m => {
    const li = document.createElement('li');
    li.textContent = m.title;
    const edit = document.createElement('button');
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => populateMovieForm(m));
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteMovie(m.id));
    li.append(' ', edit, ' ', del);
    list.appendChild(li);
  });
}

function populateMovieForm(m) {
  document.getElementById('movieId').value = m.id;
  document.getElementById('title').value = m.title;
  document.getElementById('overview').value = m.overview;
  document.getElementById('poster').value = m.poster || '';
  document.getElementById('backdrop').value = m.backdrop || '';
  document.getElementById('trailer').value = m.trailer || '';
  document.getElementById('magnet').value = m.magnet || '';
  document.getElementById('cast').value = (m.cast || []).join(', ');
  document.getElementById('cancelEdit').hidden = false;
}

function resetMovieForm() {
  document.getElementById('movieForm').reset();
  document.getElementById('movieId').value = '';
  document.getElementById('cancelEdit').hidden = true;
}

document.getElementById('movieForm').addEventListener('submit', async e => {
  e.preventDefault();
  const id = document.getElementById('movieId').value;
  const payload = {
    title: document.getElementById('title').value,
    overview: document.getElementById('overview').value,
    poster: document.getElementById('poster').value,
    backdrop: document.getElementById('backdrop').value,
    trailer: document.getElementById('trailer').value,
    magnet: document.getElementById('magnet').value,
    cast: document.getElementById('cast').value.split(',').map(s => s.trim()).filter(Boolean)
  };
  const method = id ? 'PUT' : 'POST';
  const url = id ? `/api/admin/movies/${id}` : '/api/admin/movies';
  const res = await csrfFetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    resetMovieForm();
    loadMovies();
  }
});

document.getElementById('cancelEdit').addEventListener('click', resetMovieForm);

document.getElementById('searchMovie').addEventListener('click', async () => {
  const q = document.getElementById('movieSearch').value.trim();
  if (!q) return;
  const res = await fetch(`/api/admin/tmdb/search?type=movie&q=${encodeURIComponent(q)}`);
  if (res.ok) {
    const data = await res.json();
    document.getElementById('title').value = data.title || '';
    document.getElementById('overview').value = data.overview || '';
    document.getElementById('poster').value = data.poster || '';
    document.getElementById('backdrop').value = data.backdrop || '';
    document.getElementById('trailer').value = data.trailer || '';
  }
});

async function deleteMovie(id) {
  await csrfFetch(`/api/admin/movies/${id}`, { method: 'DELETE' });
  loadMovies();
}

// TV Shows
async function loadTv() {
  const res = await fetch('/api/admin/tvshows');
  if (!res.ok) return;
  const shows = await res.json();
  const list = document.getElementById('tvList');
  list.innerHTML = '';
  shows.forEach(s => {
    const li = document.createElement('li');
    li.textContent = s.title;
    const edit = document.createElement('button');
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => populateTvForm(s));
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteTv(s.id));
    li.append(' ', edit, ' ', del);
    list.appendChild(li);
  });
}

function populateTvForm(s) {
  document.getElementById('tvId').value = s.id;
  document.getElementById('tvTitle').value = s.title;
  document.getElementById('tvOverview').value = s.overview;
  document.getElementById('tvPoster').value = s.poster || '';
  document.getElementById('tvBackdrop').value = s.backdrop || '';
  document.getElementById('tvTrailer').value = s.trailer || '';
  document.getElementById('tvCast').value = (s.cast || []).join(', ');
  document.getElementById('cancelTvEdit').hidden = false;
}

function resetTvForm() {
  document.getElementById('tvForm').reset();
  document.getElementById('tvId').value = '';
  document.getElementById('cancelTvEdit').hidden = true;
}

document.getElementById('tvForm').addEventListener('submit', async e => {
  e.preventDefault();
  const id = document.getElementById('tvId').value;
  const payload = {
    title: document.getElementById('tvTitle').value,
    overview: document.getElementById('tvOverview').value,
    poster: document.getElementById('tvPoster').value,
    backdrop: document.getElementById('tvBackdrop').value,
    trailer: document.getElementById('tvTrailer').value,
    cast: document.getElementById('tvCast').value.split(',').map(s => s.trim()).filter(Boolean)
  };
  const method = id ? 'PUT' : 'POST';
  const url = id ? `/api/admin/tvshows/${id}` : '/api/admin/tvshows';
  const res = await csrfFetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    resetTvForm();
    loadTv();
  }
});

document.getElementById('cancelTvEdit').addEventListener('click', resetTvForm);

document.getElementById('searchTv').addEventListener('click', async () => {
  const q = document.getElementById('tvSearch').value.trim();
  if (!q) return;
  const res = await fetch(`/api/admin/tmdb/search?type=tv&q=${encodeURIComponent(q)}`);
  if (res.ok) {
    const data = await res.json();
    document.getElementById('tvTitle').value = data.title || '';
    document.getElementById('tvOverview').value = data.overview || '';
    document.getElementById('tvPoster').value = data.poster || '';
    document.getElementById('tvBackdrop').value = data.backdrop || '';
    document.getElementById('tvTrailer').value = data.trailer || '';
  }
});

async function deleteTv(id) {
  await csrfFetch(`/api/admin/tvshows/${id}`, { method: 'DELETE' });
  loadTv();
}

// Users
async function loadUsers() {
  const res = await fetch('/api/admin/users');
  if (!res.ok) return;
  const users = await res.json();
  const list = document.getElementById('userList');
  list.innerHTML = '';
  users.forEach(u => {
    const li = document.createElement('li');
    li.textContent = u.username;
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteUser(u.id));
    li.append(' ', del);
    list.appendChild(li);
  });
}

document.getElementById('userForm').addEventListener('submit', async e => {
  e.preventDefault();
  const payload = {
    username: document.getElementById('username').value,
    password: document.getElementById('password').value
  };
  const res = await csrfFetch('/api/admin/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    document.getElementById('userForm').reset();
    loadUsers();
  }
});

async function deleteUser(id) {
  await csrfFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
  loadUsers();
}

// Logout

document.getElementById('logout').addEventListener('click', async () => {
  await csrfFetch('/api/admin/logout', { method: 'POST' });
  window.location = '/admin-login.html';
});

loadMovies();
loadTv();
loadUsers();
loadStatus();
