async function loadIndex() {
  const [movieRes, tvRes] = await Promise.all([
    fetch('/api/movies'),
    fetch('/api/tvshows')
  ]);
  const movies = await movieRes.json();
  const shows = await tvRes.json();

  if (movies.length > 0) {
    const first = movies[0];
    const hero = document.getElementById('hero');
    hero.style.backgroundImage = `url(${first.backdrop})`;
    document.getElementById('hero-title').textContent = first.title;
    document.getElementById('hero-overview').textContent = first.overview;
    document.getElementById('more-info').href = `movie.html?id=${first.id}`;
    document.getElementById('watch-trailer').onclick = () => {
      window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(first.title + ' trailer')}`, '_blank');
    };
  }

  populateRow('top10', movies.slice(0, 10));
  populateRow('recommended', movies);
  populateRow('latest-movies', movies);
  populateRow('latest-tv', shows);

  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase();
    const filtered = movies.filter(m => m.title.toLowerCase().includes(q));
    populateRow('recommended', filtered);
  });
}

function populateRow(id, items) {
  const row = document.getElementById(id);
  row.innerHTML = '';
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'movie-card';
    const link = document.createElement('a');
    link.href = item.id ? `movie.html?id=${item.id}` : '#';
    const img = document.createElement('img');
    img.src = item.poster;
    img.alt = item.title;
    link.appendChild(img);
    const title = document.createElement('p');
    title.textContent = item.title;
    link.appendChild(title);
    card.appendChild(link);
    row.appendChild(card);
  });
}

loadIndex();
