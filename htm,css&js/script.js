const globalYouTubeId = "0fs_1ampVWw";
const globalTrailerEmbed = id => `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
const fallbackMovies = [
    {
        "adult": false,
        "backdrop_path": "https://image.tmdb.org/t/p/original/8fghELwSznM4QaTIbNeNAOOO1Aj.jpg",
        "genre_ids": [28, 80, 53],
        "id": 1422297,
        "original_language": "ta",
        "original_title": "The Briefcase",
        "overview": "",
        "popularity": 0.863,
        "poster_path": "https://image.tmdb.org/t/p/original/CvmSdBfR7W27nowTRiadzr7P8F.jpg",
        "release_date": "2025-01-24",
        "title": "The Briefcase",
        "video": false,
        "vote_average": 10,
        "vote_count": 1,
        "triler_url": "https://youtu.be/0fs_1ampVWw?si=uqWRqKAwntMNQpMN"
    }
];

function formatDate(d) {
    if (!d) return '—';
    try {
        return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch { return d }
}

const GENRE_MAP = {
    28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 18: 'Drama',
    27: 'Horror', 10749: 'Romance', 53: 'Thriller', 80: 'Crime', 99: 'Documentary',
    14: 'Fantasy', 10751: 'Family', 10402: 'Music', 9648: 'Mystery', 878: 'Sci-Fi'
};
let allMovies = [];
let rows = [];

const hero = document.getElementById('hero');
const heroPoster = document.getElementById('heroPoster');
const heroTitle = document.getElementById('heroTitle');
const heroOverview = document.getElementById('heroOverview');
const heroPlay = document.getElementById('heroPlay');
const heroMore = document.getElementById('heroMore');
const container = document.getElementById('container');

const videoModal = document.getElementById('videoModal');
const ytFrame = document.getElementById('ytFrame');
const closeVideo = document.getElementById('closeVideo');

const detailPanel = document.getElementById('detailPanel');
const detailPoster = document.getElementById('detailPoster');
const detailTitle = document.getElementById('detailTitle');
const detailMeta = document.getElementById('detailMeta');
const detailOverview = document.getElementById('detailOverview');
const detailPlay = document.getElementById('detailPlay');
const detailClose = document.getElementById('detailClose');

function playTrailer() {
    ytFrame.src = globalTrailerEmbed(globalYouTubeId);
    videoModal.classList.add('show');
    videoModal.setAttribute('aria-hidden', 'false');
    videoModal.focus();
}
function closeTrailer() {
    ytFrame.src = ""; // stops playback
    videoModal.classList.remove('show');
    videoModal.setAttribute('aria-hidden', 'true');
}

closeVideo.addEventListener('click', closeTrailer);
videoModal.addEventListener('click', e => {
    if (e.target === videoModal) closeTrailer(); // click outside to close
});

// keyboard: Esc to close modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (videoModal.classList.contains('show')) closeTrailer();
        if (detailPanel.classList.contains('show')) closeDetail();
    }
});

/********* Detail panel *********/
function openDetail(movie) {
    detailPoster.src = movie.poster_path || movie.backdrop_path || '';
    detailTitle.textContent = movie.title || movie.original_title || 'Untitled';
    detailMeta.textContent = `${formatDate(movie.release_date)} • Rating: ${movie.vote_average ?? '—'}`;
    detailOverview.textContent = movie.overview || 'No description available.';
    detailPanel.classList.add('show');
    detailPanel.setAttribute('aria-hidden', 'false');
    // detail play uses same trailer
    detailPlay.onclick = playTrailer;
    detailClose.onclick = closeDetail;
}
function closeDetail() {
    detailPanel.classList.remove('show');
    detailPanel.setAttribute('aria-hidden', 'true');
}

heroPlay.addEventListener('click', playTrailer);
heroMore.addEventListener('click', () => {
    if (allMovies.length) openDetail(allMovies[0]);
});

/********* Rendering rows & cards *********/
function createCard(movie) {
    const c = document.createElement('div');
    c.className = 'card fade-in';
    c.innerHTML = `
        <img data-src="${movie.poster_path || movie.backdrop_path || ''}" alt="${(movie.title || movie.original_title) || 'poster'}" />
        <div class="info">
          <div class="title">${movie.title || movie.original_title || 'Untitled'}</div>
          <div class="sub">${formatDate(movie.release_date)} • ${movie.vote_average ?? '—'}</div>
        </div>
        <div class="overlay">
          <div class="overlay-inner">
            <button class="icon-btn play-btn" title="Play trailer">►</button>
            <button class="icon-btn info-btn" title="More info">ℹ️</button>
          </div>
        </div>
      `;

    const img = c.querySelector('img');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    img.src = img.dataset.src;
                    io.unobserve(entry.target);
                }
            });
        });
        io.observe(c);
    } else {
        img.src = img.dataset.src;
    }

    c.addEventListener('click', (e) => {
        if (e.target.classList.contains('play-btn')) return;
        if (e.target.classList.contains('info-btn')) return;
        setHero(movie);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    c.addEventListener('dblclick', (e) => {
        playTrailer();
    });

    c.querySelector('.play-btn').addEventListener('click', (ev) => {
        ev.stopPropagation();
        playTrailer();
    });
    c.querySelector('.info-btn').addEventListener('click', (ev) => {
        ev.stopPropagation();
        openDetail(movie);
    });

    return c;
}

function renderRow(title, movies) {
    const section = document.createElement('section');
    section.className = 'row';
    const header = document.createElement('div');
    header.className = 'row-header';
    header.innerHTML = `<h3>${title}</h3><div class="controls"><small style="color:var(--muted)">${movies.length} titles</small></div>`;
    const strip = document.createElement('div');
    strip.className = 'strip';
    movies.forEach(m => strip.appendChild(createCard(m)));

    section.appendChild(header);
    section.appendChild(strip);
    return section;
}

function setHero(movie) {
    hero.style.backgroundImage = movie.backdrop_path ? `url('${movie.backdrop_path}')` : `url('${movie.poster_path}')`;
    heroPoster.src = movie.poster_path || movie.backdrop_path || '';
    heroTitle.textContent = movie.title || movie.original_title || 'Untitled';
    heroOverview.textContent = (movie.overview && movie.overview.length > 6) ? movie.overview : `Release: ${formatDate(movie.release_date)} • Rating: ${movie.vote_average ?? '—'}`;
}

function groupByGenre(movies) {
    const buckets = {};
    movies.forEach(m => {
        const gids = Array.isArray(m.genre_ids) && m.genre_ids.length ? m.genre_ids : ['other'];
        gids.forEach(g => {
            const name = GENRE_MAP[g] || (g === 'other' ? 'Other' : `Genre ${g}`);
            if (!buckets[name]) buckets[name] = [];
            buckets[name].push(m);
        });
    });
    return buckets;
}

async function loadMovies() {
    let movies = [];
    try {
        const res = await fetch('https://mimic-server-api.vercel.app/movies');
        if (!res.ok) throw new Error('bad resp');
        movies = await res.json();
        if (movies.data) movies = movies.data;
    } catch (err) {
        console.warn('Fetch failed, using fallback', err);
        movies = fallbackMovies;
    }


    movies = movies.map(m => ({
        ...m,
        poster_path: m.poster_path || m.backdrop_path || '',
        backdrop_path: m.backdrop_path || m.poster_path || ''
    }));

    movies.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
    allMovies = movies;

    const popular = movies.slice(0, 12);
    rows = [{ title: 'Popular', movies: popular }];

    const buckets = groupByGenre(movies);
    const genreNames = Object.keys(buckets).slice(0, 6);
    genreNames.forEach(name => rows.push({ title: name, movies: buckets[name].slice(0, 18) }));

    rows.push({ title: 'All releases', movies: movies });

    container.innerHTML = '';
    rows.forEach(r => container.appendChild(renderRow(r.title, r.movies)));

    if (movies.length) setHero(movies[0]);

    const search = document.getElementById('search');
    let timeout;
    search.addEventListener('input', (e) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            const q = e.target.value.trim().toLowerCase();
            if (!q) {
                container.innerHTML = '';
                rows.forEach(r => container.appendChild(renderRow(r.title, r.movies)));
                return;
            }
            const filtered = movies.filter(m => (m.title || '').toLowerCase().includes(q) || (m.original_title || '').toLowerCase().includes(q));
            container.innerHTML = '';
            container.appendChild(renderRow(`Search results for "${q}"`, filtered));
        }, 150);
    });
}
document.querySelectorAll(".top-links a").forEach(link => {
    link.addEventListener("click", function (e) {
        e.preventDefault();
        const target = this.dataset.link;

        if (target === "home") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (target === "tv") {
            const tvRow = [...document.querySelectorAll('.row-header h3')]
                .find(x => ["Drama", "Action", "Adventure", "Animation", "Comedy"]
                    .includes(x.textContent));
            if (tvRow)
                tvRow.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        if (target === "movies") {
            const allRow = [...document.querySelectorAll('.row-header h3')]
                .find(x => x.textContent === "All releases");
            if (allRow)
                allRow.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        if (target === "new") {
            const popRow = [...document.querySelectorAll('.row-header h3')]
                .find(x => x.textContent === "Popular");
            if (popRow)
                popRow.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
});
document.querySelectorAll(".top-links a").forEach(link => {
    link.addEventListener("click", function (e) {
        e.preventDefault();
        const target = this.dataset.link;

        if (target === "home") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (target === "tv") {
            const tvRow = [...document.querySelectorAll('.row-header h3')]
                .find(x => ["Drama", "Action", "Adventure", "Animation", "Comedy"]
                    .includes(x.textContent));
            if (tvRow) tvRow.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        if (target === "movies") {
            const allRow = [...document.querySelectorAll('.row-header h3')]
                .find(x => x.textContent === "All releases");
            if (allRow) allRow.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        if (target === "new") {
            const popRow = [...document.querySelectorAll('.row-header h3')]
                .find(x => x.textContent === "Popular");
            if (popRow) popRow.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
});



loadMovies();

document.addEventListener('keydown', e => {
    const firstStrip = document.querySelector('.strip');
    if (!firstStrip) return;
    if (e.key === 'ArrowRight') firstStrip.scrollBy({ left: 300, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') firstStrip.scrollBy({ left: -300, behavior: 'smooth' });
});

document.addEventListener('click', (ev) => {
    if (detailPanel.classList.contains('show')) {
        const inside = detailPanel.contains(ev.target) || ev.target === document.getElementById('heroMore');
        if (!inside) closeDetail();
    }
});
function toggleMenu() {
    document.querySelector(".top-links").classList.toggle("show");
}
function toggleMenu() {
    const menu = document.querySelector(".top-links");
    menu.classList.toggle("show");
}

document.addEventListener("click", function (e) {
    const menu = document.querySelector(".top-links");
    const btn = document.querySelector(".menu-btn");

    if (!menu.contains(e.target) && !btn.contains(e.target)) {
        menu.classList.remove("show");
    }
});
const searchInput = document.getElementById("search");

searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        this.value = "";
        this.blur();
    }
});
const menu = document.querySelector(".top-links");
const btn = document.querySelector(".menu-btn");

function toggleMenu() {
    menu.classList.toggle("show");
}

document.addEventListener("click", function (e) {
    if (!btn.contains(e.target)) {
        menu.classList.remove("show");
    }
});

menu.addEventListener("click", function () {
    menu.classList.remove("show");
});


const playBtn = document.getElementById("heroPlay");
const closeBtn = document.getElementById("closeVideo");
const modal = document.getElementById("videoModal");
const yt = document.getElementById("ytFrame");

const trailerURL = "https://www.youtube.com/embed/hylIXfZeB4c?autoplay=1";

playBtn.addEventListener("click", function () {
    yt.src = trailerURL;
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
});

closeBtn.addEventListener("click", function () {
    yt.src = "";
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
});


function renderRow(title, movies) {
    const section = document.createElement('section');
    section.className = 'row';

    const header = document.createElement('div');
    header.className = 'row-header';
    header.innerHTML = `
    <h3>${title}</h3>
    <div class="controls">
      <small style="color:var(--muted)">${movies.length} titles</small>
    </div>
  `;

    const wrapper = document.createElement('div');
    wrapper.className = 'strip-wrapper';

    const leftBtn = document.createElement('button');
    leftBtn.className = 'side-btn left';
    leftBtn.innerHTML = '‹';

    const rightBtn = document.createElement('button');
    rightBtn.className = 'side-btn right';
    rightBtn.innerHTML = '›';

    const strip = document.createElement('div');
    strip.className = 'strip';

    movies.forEach(m => strip.appendChild(createCard(m)));

    const scrollAmount = 360;

    leftBtn.onclick = () =>
        strip.scrollBy({ left: -scrollAmount, behavior: 'smooth' });

    rightBtn.onclick = () =>
        strip.scrollBy({ left: scrollAmount, behavior: 'smooth' });

    wrapper.appendChild(leftBtn);
    wrapper.appendChild(strip);
    wrapper.appendChild(rightBtn);

    section.appendChild(header);
    section.appendChild(wrapper);
    return section;
}


function enableLongPressScroll(button, strip, direction = 1) {
    let interval = null;

    const startScroll = () => {
        if (interval) return;
        interval = setInterval(() => {
            strip.scrollBy({ left: 20 * direction });
        }, 16);
    };

    const stopScroll = () => {
        clearInterval(interval);
        interval = null;
    };

    button.addEventListener('mousedown', startScroll);
    button.addEventListener('mouseup', stopScroll);
    button.addEventListener('mouseleave', stopScroll);

    button.addEventListener('touchstart', startScroll, { passive: true });
    button.addEventListener('touchend', stopScroll);
    button.addEventListener('touchcancel', stopScroll);
}

function renderRow(title, movies) {
    const section = document.createElement('section');
    section.className = 'row';

    const header = document.createElement('div');
    header.className = 'row-header';
    header.innerHTML = `
    <h3>${title}</h3>
    <div class="controls">
      <small style="color:var(--muted)">${movies.length} titles</small>
    </div>
  `;

    const wrapper = document.createElement('div');
    wrapper.className = 'strip-wrapper';

    const leftBtn = document.createElement('button');
    leftBtn.className = 'side-btn left';
    leftBtn.innerHTML = '‹';

    const rightBtn = document.createElement('button');
    rightBtn.className = 'side-btn right';
    rightBtn.innerHTML = '›';

    const strip = document.createElement('div');
    strip.className = 'strip';

    movies.forEach(m => strip.appendChild(createCard(m)));

    leftBtn.onclick = () =>
        strip.scrollBy({ left: -360, behavior: 'smooth' });

    rightBtn.onclick = () =>
        strip.scrollBy({ left: 360, behavior: 'smooth' });

    enableLongPressScroll(leftBtn, strip, -1);
    enableLongPressScroll(rightBtn, strip, 1);

    wrapper.appendChild(leftBtn);
    wrapper.appendChild(strip);
    wrapper.appendChild(rightBtn);

    section.appendChild(header);
    section.appendChild(wrapper);
    return section;
}



window._miniflix = { playTrailer, closeTrailer, openDetail, closeDetail };
