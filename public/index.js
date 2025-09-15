async function loadIndex() {
  const movieRes = await fetch('/api/movies');
  const movies = await movieRes.json();
  if (movies.length > 0) {
    const first = movies[0];
    const hero = document.getElementById('hero');
    hero.style.backgroundImage = `url(${first.backdrop})`;
    document.getElementById('hero-title').textContent = first.title;
    document.getElementById('hero-overview').textContent = first.overview;
    document.getElementById('more-info').href = `movie.html?id=${first.id}`;
    document.getElementById('watch-trailer').onclick = () => {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed?autoplay=1&listType=search&list=${encodeURIComponent(first.title + ' trailer')}`;
      iframe.allow = 'autoplay; encrypted-media';
      iframe.allowFullscreen = true;
      openModal(iframe);
    };
  }
  const movieGrid = document.getElementById('movie-grid');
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
    movieGrid.appendChild(div);
  });

  const tvRes = await fetch('/api/tvshows');
  const shows = await tvRes.json();
  const tvGrid = document.getElementById('tv-grid');
  shows.forEach(s => {
    const div = document.createElement('div');
    div.className = 'movie-item';
    const img = document.createElement('img');
    img.src = s.poster;
    img.alt = s.title;
    div.appendChild(img);
    div.appendChild(document.createElement('br'));
    div.appendChild(document.createTextNode(s.title));
    tvGrid.appendChild(div);
  });
}

loadIndex();
