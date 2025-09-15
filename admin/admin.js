async function loadMovies() {
  const res = await fetch('/api/admin/movies');
  if (res.ok) {
    const movies = await res.json();
    const list = document.getElementById('movieList');
    list.innerHTML = '';
    movies.forEach(m => {
      const li = document.createElement('li');
      li.textContent = m.title;
      const edit = document.createElement('button');
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => populateForm(m));
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.addEventListener('click', () => deleteMovie(m.id));
      li.append(' ', edit, ' ', del);
      list.appendChild(li);
    });
  }
}

function populateForm(movie) {
  document.getElementById('movieId').value = movie.id;
  document.getElementById('title').value = movie.title;
  document.getElementById('overview').value = movie.overview;
  document.getElementById('poster').value = movie.poster || '';
  document.getElementById('backdrop').value = movie.backdrop || '';
  document.getElementById('cast').value = (movie.cast || []).join(', ');
  document.getElementById('cancelEdit').hidden = false;
}

async function csrfFetch(url, options = {}) {
  const tokenRes = await fetch('/api/csrf-token');
  const { csrfToken } = await tokenRes.json();
  options.headers = { ...(options.headers || {}), 'CSRF-Token': csrfToken };
  return fetch(url, options);
}

async function deleteMovie(id) {
  await csrfFetch(`/api/admin/movies/${id}`, { method: 'DELETE' });
  loadMovies();
}

function resetForm() {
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
    cast: document
      .getElementById('cast')
      .value.split(',')
      .map(s => s.trim())
      .filter(Boolean)
  };
  const method = id ? 'PUT' : 'POST';
  const url = id ? `/api/admin/movies/${id}` : '/api/admin/movies';
  const res = await csrfFetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    resetForm();
    loadMovies();
  }
});

document.getElementById('cancelEdit').addEventListener('click', resetForm);

document.getElementById('logout').addEventListener('click', async () => {
  await csrfFetch('/api/admin/logout', { method: 'POST' });
  window.location = '/admin-login.html';
});

loadMovies();
