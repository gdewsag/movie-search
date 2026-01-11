const API_KEY = '3b0fbde5af3648c986c4c3a05b1c0d54'; 
let currentSearch = '';
let moviesData = [];

const searchInput = document.getElementById('search-input');
const moviesListEl = document.getElementById('movies-list');
const movieDetailEl = document.getElementById('movie-detail');
const detailContentEl = document.getElementById('detail-content');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error-message');
const backBtn = document.getElementById('back-btn');

searchInput.addEventListener('input', debounce(handleSearch, 500));
backBtn.addEventListener('click', () => {
  movieDetailEl.classList.add('hidden');
  moviesListEl.classList.remove('hidden');
});

async function handleSearch(e) {
  const query = e.target.value.trim();
  if (!query) {
    moviesListEl.classList.add('hidden');
    loadingEl.classList.add('hidden');
    return;
  }

  if (query === currentSearch) return;
  currentSearch = query;

  showLoading();
  hideError();

  try {
    const data = await searchMovies(query);
    if (data.results && data.results.length > 0) {
      moviesData = data.results;
      renderMovies(data.results);
    } else {
      showError('Фильмы не найдены. Попробуйте другое название.');
      moviesListEl.classList.add('hidden');
    }
    loadingEl.classList.add('hidden');
  } catch (err) {
    console.error('Ошибка поиска:', err);
    showError('Ошибка при загрузке данных: ' + err.message);
    moviesListEl.classList.add('hidden');
    loadingEl.classList.add('hidden');
  }
}

async function searchMovies(query) {
  const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&language=ru-RU&api_key=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Не удалось подключиться к серверу');
  return await res.json();
}

async function fetchMovieDetails(movieId) {
  const url = `https://api.themoviedb.org/3/movie/${movieId}?language=ru-RU&api_key=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Не удалось загрузить данные фильма');
  return await res.json();
}

function renderMovies(movies) {
  moviesListEl.innerHTML = '';
  movies.forEach(movie => {
    const posterPath = movie.poster_path;
    const posterUrl = posterPath
      ? `https://image.tmdb.org/t/p/w500${posterPath}`
      : 'https://via.placeholder.com/180x270/333/fff?text=Нет+постера';

    const card = document.createElement('div');
    card.className = 'movie-card';
    card.onclick = () => showMovieDetail(movie.id);

    const year = movie.release_date ? movie.release_date.split('-')[0] : '—';

    card.innerHTML = `
      <div class="movie-poster">
        <img
          src="${posterUrl}"
          alt="${movie.title}"
          onerror="this.src='https://via.placeholder.com/180x270/333/fff?text=Нет+постера'"
        >
      </div>
      <div class="movie-title">${movie.title}</div>
      <div class="movie-year">${year}</div>
    `;
    moviesListEl.appendChild(card);
  });
  moviesListEl.classList.remove('hidden');
  movieDetailEl.classList.add('hidden');
  loadingEl.classList.add('hidden');
}

async function showMovieDetail(movieId) {
  showLoading();
  try {
    const movie = await fetchMovieDetails(movieId);
    renderMovieDetail(movie);
  } catch (err) {
    console.error('Ошибка загрузки фильма:', err);
    showError('Не удалось загрузить данные фильма: ' + err.message);
  }
}

function renderMovieDetail(movie) {
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : 'https://via.placeholder.com/300x450/333/fff?text=Нет+постера';

  const year = movie.release_date ? movie.release_date.split('-')[0] : '—';
  const rating = movie.vote_average ? (movie.vote_average.toFixed(1)) : '—';

  detailContentEl.innerHTML = `
    <img src="${posterUrl}" alt="${movie.title}" class="movie-poster-large"
         onerror="this.src='https://via.placeholder.com/300x450/333/fff?text=Нет+постера'">
    <div class="movie-info">
      <h2>${movie.title} (${year})</h2>
      <p><strong>Рейтинг:</strong> ${rating}/10</p>
      <p><strong>Дата выхода:</strong> ${movie.release_date || '—'}</p>
      <p><strong>Описание:</strong> ${movie.overview || 'Описание отсутствует.'}</p>
    </div>
  `;
  loadingEl.classList.add('hidden');
  moviesListEl.classList.add('hidden');
  movieDetailEl.classList.remove('hidden');
}

function showLoading() {
  loadingEl.classList.remove('hidden');
  errorEl.classList.add('hidden');
}
function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}
function hideError() {
  errorEl.classList.add('hidden');
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func.apply(this, args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}