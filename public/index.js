async function loadMovies() {
  const res = await fetch('/api/movies');
  const movies = await res.json();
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
  const grid = document.getElementById('movie-grid');
  movies.forEach(m => {
    const div = document.createElement('div');
    div.className = 'movie-item';

    const link = document.createElement('a');
    link.href = `movie.html?id=${m.id}`;

    const img = document.createElement('img');
    img.src = m.poster;
    img.alt = m.title;
    link.appendChild(img);

    link.appendChild(document.createElement('br'));
    link.appendChild(document.createTextNode(m.title));

    div.appendChild(link);
    div.innerHTML = `<a href="movie.html?id=${m.id}"><img src="${m.poster}" alt="${m.title}"><br>${m.title}</a>`;
    grid.appendChild(div);
  });
}
loadMovies();
