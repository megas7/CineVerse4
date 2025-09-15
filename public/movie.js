function getId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

const modal = document.getElementById('player-modal');
const frame = document.getElementById('player-frame');
const closeBtn = document.getElementById('player-close');

function openModal(src) {
  frame.src = src;
  modal.classList.remove('hidden');
}

function closeModal() {
  frame.src = '';
  modal.classList.add('hidden');
}

closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

async function loadMovie() {
  const id = getId();
  const res = await fetch(`/api/movies/${id}`);
  const movie = await res.json();
  document.getElementById('hero').style.backgroundImage = `url(${movie.backdrop})`;
  document.getElementById('title').textContent = movie.title;
  document.getElementById('meta').textContent = `${movie.year} • ${movie.duration} • ${movie.director}`;
  document.getElementById('poster').src = movie.poster;
  document.getElementById('overview').textContent = movie.overview;
  document.getElementById('year').textContent = movie.year;
  document.getElementById('director').textContent = movie.director;
  document.getElementById('rating').textContent = movie.rating;
  const castDiv = document.getElementById('cast');
  movie.cast.forEach(c => {
    const span = document.createElement('span');
    span.textContent = c;
    castDiv.appendChild(span);
  });
  document.getElementById('watch').onclick = () => {
    const url = movie.trailer
      ? movie.trailer
      : `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' trailer')}`;
    openModal(`/trailer.html?url=${encodeURIComponent(url)}`);
  };
  if (movie.magnet) {
    document.getElementById('play').onclick = () => {
      openModal(`/stream.html?magnet=${encodeURIComponent(movie.magnet)}`);
    };
  }
}

loadMovie();
