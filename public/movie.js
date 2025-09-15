function getId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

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
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed?autoplay=1&listType=search&list=${encodeURIComponent(movie.title + ' trailer')}`;
    iframe.allow = 'autoplay; encrypted-media';
    iframe.allowFullscreen = true;
    openModal(iframe);
  };
  document.getElementById('play').onclick = () => {
    const video = document.createElement('video');
    video.controls = true;
    openModal(video);
    const client = new WebTorrent();
    window.currentTorrent = client;
    client.add(movie.magnet, torrent => {
      const file = torrent.files.find(f => f.name.endsWith('.mp4') || f.name.endsWith('.mkv'));
      if (file) file.renderTo(video);
    });
  };
  document.getElementById('play').onclick = () => {
    const video = document.createElement('video');
    video.controls = true;
    openModal(video);
    const client = new WebTorrent();
    window.currentTorrent = client;
    client.add(movie.magnet, torrent => {
      const file = torrent.files.find(f => f.name.endsWith('.mp4') || f.name.endsWith('.mkv'));
      if (file) file.renderTo(video);
    });
  };
  document.getElementById('play').onclick = () => {
    const video = document.createElement('video');
    video.controls = true;
    openModal(video);
    const client = new WebTorrent();
    window.currentTorrent = client;
    client.add(movie.magnet, torrent => {
      const file = torrent.files.find(f => f.name.endsWith('.mp4') || f.name.endsWith('.mkv'));
      if (file) file.renderTo(video);
    });
  };
  document.getElementById('play').onclick = () => {
    const video = document.createElement('video');
    video.controls = true;
    openModal(video);
    const client = new WebTorrent();
    window.currentTorrent = client;
    client.add(movie.magnet, torrent => {
      const file = torrent.files.find(f => f.name.endsWith('.mp4') || f.name.endsWith('.mkv'));
      if (file) file.renderTo(video);
    });
  };
  if (movie.magnet) {
    document.getElementById('play').onclick = () => {
      window.open(`/stream.html?magnet=${encodeURIComponent(movie.magnet)}`, 'stream', 'width=800,height=450');
    };
  }
}

loadMovie();
