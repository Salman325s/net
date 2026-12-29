// ---------- Movie data ----------
const IMG = 'https://image.tmdb.org/t/p/';
const TRAILER = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'; // demo video

// Fields: id, title, type, genres, rating (sample), year, poster, background, description
const movies = [
  [1, 'Interstellar', 'movie', 'Sci-Fi,Drama', 8.7, 2014, 'gEU2QniE6E77NI6lCU6MxlNBvIx', 'xJHokMbljvjADYdit5fK5VQsXEG', 'Explorers travel through a wormhole to find humanity a new home.'],
  [2, 'Inception', 'movie', 'Sci-Fi,Action', 8.8, 2010, 'oYuLEt3zVCKq57qu2F8dT7NIa6f', 's3TBrRGB1iav7gFOCNx3H31MoES', 'A thief who steals secrets from dreams is asked to plant an idea instead.'],
  [3, 'The Dark Knight', 'movie', 'Action,Crime', 9.0, 2008, 'qJ2tW6WMUDux911r6m7haRef0WH', '', 'Batman faces the Joker, who wants to plunge Gotham into chaos.'],
  [4, 'Stranger Things', 'tv', 'Sci-Fi,Horror', 8.6, 2016, '49WJfeN0moxb9IPfGn8AIqMGskD', '', 'Friends in a small town uncover secret experiments and a strange other world.'],
  [5, 'Wednesday', 'tv', 'Comedy,Mystery', 8.0, 2022, '9PFonBhy4cQy7Jz20NpMygczOkv', '', 'Wednesday Addams investigates a string of mysteries at Nevermore Academy.'],
  [6, 'Extraction', 'movie', 'Action,Thriller', 6.8, 2020, 'wlfDxbGEsW58vGhFljKkcR5IxDj', '', 'A mercenary takes on a deadly mission to rescue a kidnapped boy.'],
  [7, 'The Adam Project', 'movie', 'Sci-Fi,Comedy', 6.7, 2022, 'wFjboE0aFZNbVOF05fzrka9Fqyx', '', 'A time-travelling pilot teams up with his younger self.'],
  [8, 'Jumanji: Welcome to the Jungle', 'movie', 'Comedy,Action', 6.9, 2017, '', '', 'Four teenagers are pulled into a video game and must play to escape.'],
  [9, 'The Matrix', 'movie', 'Sci-Fi,Action', 8.7, 1999, 'f89U3ADr1oiB1s9GkdPOEpXUk5H', '', 'A hacker learns that his world is a simulation.'],
  [10, 'Dune', 'movie', 'Sci-Fi,Drama', 8.0, 2021, 'd5NXSklXo0qyIYkgV94XAgMIckC', '', 'A young heir must survive on the most dangerous planet in the universe.'],
  [11, 'Breaking Bad', 'tv', 'Crime,Drama', 9.5, 2008, 'ggFHVNu6YYI5L9pCfOacjizRGt', '', 'A chemistry teacher turns to a life of crime.'],
  [12, 'The Hangover', 'movie', 'Comedy', 7.7, 2009, '', '', 'Three friends retrace a wild night to find the missing groom.'],
  [13, 'Free Guy', 'movie', 'Comedy,Action', 7.1, 2021, '', '', 'A bank teller discovers he is a character inside a video game.'],
  [14, 'John Wick', 'movie', 'Action,Thriller', 7.4, 2014, '', '', 'A retired hitman returns to the underworld he left behind.']
].map(([id, title, type, genres, rating, year, poster, back, description]) => ({
  id, title, type, rating, year, description,
  genre: genres.split(','),
  poster: poster ? `${IMG}w342/${poster}.jpg` : fallback(title),
  background: back ? `${IMG}original/${back}.jpg` : ''
}));

// Builds a simple poster with the title, used when an image is missing
function fallback(title) {
  const hue = title.length * 47 % 360;
  const lines = title.split(' ').map((word, i) => `<tspan x="100" y="${100 + i * 26}">${word}</tspan>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="hsl(${hue},55%,25%)"/><g fill="#fff" font="bold" font-family="Arial" font-size="20" text-anchor="middle">${lines}</g></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

// ---------- State ----------
const $ = id => document.getElementById(id);
let view = 'home', genre = 'All', query = '', current = null;
let myList = [];
try { myList = JSON.parse(localStorage.getItem('nikflixList')) || []; } catch (e) { /* storage unavailable */ }

// ---------- Rendering ----------
// Creates the HTML for one movie card
function card(m) {
  const saved = myList.includes(m.id);
  return `<article class="card" data-id="${m.id}">
    <button class="poster" data-act="info" aria-label="Details for ${m.title}">
      <img src="${m.poster}" alt="${m.title} poster" loading="lazy">
    </button>
    <div class="hover">
      <button data-act="play" aria-label="Play">▶</button>
      <button data-act="list" aria-label="${saved ? 'Remove from' : 'Add to'} My List">${saved ? '✓' : '＋'}</button>
      <button data-act="info" aria-label="More info">ⓘ</button>
      <div>${m.genre.join(', ')}</div>
    </div>
    <div class="info"><div>${m.title}</div><small>⭐ ${m.rating} | ${m.year}</small></div>
  </article>`;
}

// Draws rows (home/TV/movies) or a grid (search and My List).
// Applies the current page, genre filter and search text.
function render() {
  const list = movies.filter(m =>
    (view !== 'tv' && view !== 'movie' || m.type === view) &&
    (view !== 'list' || myList.includes(m.id)) &&
    (genre === 'All' || m.genre.includes(genre)) &&
    `${m.title} ${m.genre.join(' ')}`.toLowerCase().includes(query));

  $('hero').hidden = view === 'list' || query !== '';
  $('content').style.paddingTop = $('hero').hidden ? '10px' : '0';
  document.querySelector('main').style.paddingTop = $('hero').hidden ? '100px' : '0';

  if (!list.length) {
    $('content').innerHTML = `<p class="empty">${view === 'list' && !myList.length
      ? 'Your list is empty. Press ＋ on a title to save it.'
      : 'No titles match. Try another search or genre.'}</p>`;
  } else if (query || view === 'list') {
    $('content').innerHTML = `<div class="grid">${list.map(card).join('')}</div>`;
  } else {
    const has = g => list.filter(m => m.genre.includes(g));
    const rows = {
      'Trending Now': [...list].sort((a, b) => b.year - a.year),
      'Popular on NikFlix': list,
      'Action Movies': has('Action').filter(m => m.type === 'movie'),
      'Comedy Movies': has('Comedy').filter(m => m.type === 'movie'),
      'Sci-Fi Movies': has('Sci-Fi').filter(m => m.type === 'movie'),
      'Top Rated': list.filter(m => m.rating >= 8).sort((a, b) => b.rating - a.rating)
    };
    $('content').innerHTML = Object.entries(rows).filter(([, items]) => items.length).map(([name, items]) =>
      `<section><h2>${name}</h2><div class="row-wrap">
        <button class="arrow left" data-scroll="-1" aria-label="Scroll left">‹</button>
        <div class="row">${items.map(card).join('')}</div>
        <button class="arrow right" data-scroll="1" aria-label="Scroll right">›</button>
      </div></section>`).join('');
  }
  // Swap in a generated poster if an online image fails to load
  document.querySelectorAll('.poster img').forEach(img => {
    img.onerror = () => { img.onerror = null; img.src = fallback(img.alt.replace(' poster', '')); };
  });
}

// ---------- My List ----------
// Adds or removes a movie and saves the list in localStorage
function toggleList(id) {
  const saved = myList.includes(id);
  myList = saved ? myList.filter(x => x !== id) : [...myList, id];
  try { localStorage.setItem('nikflixList', JSON.stringify(myList)); } catch (e) { /* ignore */ }
  toast(saved ? 'Removed from My List' : 'Added to My List');
  updateListButton();
  render();
}

function updateListButton() {
  if (current) $('mList').textContent = myList.includes(current.id) ? '✓ Remove from My List' : '＋ Add to My List';
}

// Shows a short message at the bottom of the screen
let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1800);
}

// ---------- Modal ----------
// Opens the popup. If play is true it shows the demo video, otherwise the artwork.
function openModal(id, play) {
  current = movies.find(m => m.id === id);
  $('mTitle').textContent = current.title;
  $('mMeta').textContent = `⭐ ${current.rating} | ${current.year} | ${current.genre.join(', ')}`;
  $('mDesc').textContent = current.description;
  $('banner').style.backgroundImage = `url("${current.background || current.poster}")`;
  updateListButton();
  showVideo(play);
  if (!$('modal').open) $('modal').showModal();
}

function showVideo(play) {
  const video = $('video');
  video.hidden = !play;
  $('banner').hidden = play;
  $('mPlay').hidden = play;
  if (play) {
    if (!video.src) video.src = TRAILER;
    video.currentTime = 0;
    video.play().catch(() => {}); // the user can press play if the browser blocks it
  } else video.pause();
}

// ---------- Events ----------
// One click listener handles cards and scroll arrows, even after re-rendering
$('content').addEventListener('click', e => {
  const arrow = e.target.closest('[data-scroll]');
  if (arrow) {
    const row = arrow.parentElement.querySelector('.row');
    row.scrollBy({ left: arrow.dataset.scroll * row.clientWidth * 0.8 });
    return;
  }
  const button = e.target.closest('[data-act]');
  if (!button) return;
  const id = Number(button.closest('.card').dataset.id);
  if (button.dataset.act === 'list') toggleList(id);
  else openModal(id, button.dataset.act === 'play');
});

// Navigation: switch page and reset search and filter
document.querySelectorAll('[data-view]').forEach(link => link.addEventListener('click', e => {
  e.preventDefault();
  view = link.dataset.view;
  query = $('search').value = '';
  genre = 'All';
  document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  renderChips();
  render();
  scrollTo({ top: 0, behavior: 'smooth' });
}));

// Genre filter chips
function renderChips() {
  const genres = ['All', ...new Set(movies.flatMap(m => m.genre))];
  $('filters').innerHTML = genres.map(g => `<button class="chip ${g === genre ? 'active' : ''}">${g}</button>`).join('');
}
$('filters').addEventListener('click', e => {
  if (!e.target.matches('.chip')) return;
  genre = e.target.textContent;
  renderChips();
  render();
});

// Live search as the user types
$('search').addEventListener('input', e => {
  query = e.target.value.trim().toLowerCase();
  render();
  scrollTo(0, 0);
});

document.querySelector('.avatar').addEventListener('click', () => toast('Signed in as Nikhil'));
addEventListener('scroll', () => $('navbar').classList.toggle('scrolled', scrollY > 50));
document.querySelector('.close').addEventListener('click', () => $('modal').close());
$('modal').addEventListener('click', e => { if (e.target === $('modal')) $('modal').close(); }); // click outside
$('modal').addEventListener('close', () => $('video').pause());
$('mPlay').addEventListener('click', () => showVideo(true));
$('mList').addEventListener('click', () => toggleList(current.id));

// ---------- Start ----------
const hero = movies[0];
$('hero').style.backgroundImage =
  `linear-gradient(90deg, #000d, #0003), linear-gradient(0deg, #141414, transparent 40%), url("${hero.background}"), linear-gradient(120deg, #0d1b3d, #3a1c10)`;
$('heroTitle').textContent = hero.title;
$('heroMeta').textContent = `${hero.genre.join(', ')} | ${hero.year} | ⭐ ${hero.rating}`;
$('heroDesc').textContent = hero.description;
$('heroPlay').addEventListener('click', () => openModal(hero.id, true));
$('heroInfo').addEventListener('click', () => openModal(hero.id, false));
renderChips();
render();
