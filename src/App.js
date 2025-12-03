import React, { useMemo, useState } from 'react';
import './App.css';

const GAMES = [
  { id: 1, title: 'Halo Infinite', platform: 'Xbox', year: 2021, genre: 'FPS', image: '/img/haloInfinite.jpg' },
  { id: 2, title: 'Forza Horizon 5', platform: 'Xbox', year: 2021, genre: 'Racing', image: '/img/forza_horizon_5.jpg' },
  { id: 3, title: 'God of War Ragnarök', platform: 'PlayStation', year: 2022, genre: 'Action', image: '/img/GowRagnarok.jpg' },
  { id: 4, title: 'The Last of Us Part II', platform: 'PlayStation', year: 2020, genre: 'Adventure', image: '/img/the-last-of-us-2.jpg' },
  { id: 5, title: 'The Legend of Zelda: Tears of the Kingdom', platform: 'Nintendo', year: 2023, genre: 'Adventure', image: '/img/zelda.jpg' },
  { id: 6, title: 'Super Mario Odyssey', platform: 'Nintendo', year: 2017, genre: 'Platformer', image: '/img/mario.jpg' },
  { id: 7, title: 'Sea of Thieves', platform: 'Xbox', year: 2018, genre: 'Adventure', image: '/img/sea_of_thieves.jpg' },
  { id: 8, title: 'Horizon Forbidden West', platform: 'PlayStation', year: 2022, genre: 'RPG', image: '/img/horizon.jpg' },
  { id: 9, title: 'Mario Kart 8 Deluxe', platform: 'Nintendo', year: 2017, genre: 'Racing', image: '/img/mario_kart_8.jpg' },
];

const PLATFORMS = ['Todos', 'Xbox', 'PlayStation', 'Nintendo'];

function App() {
  const [platform, setPlatform] = useState('Todos');
  const [sortBy, setSortBy] = useState('title');

  const filtered = useMemo(() => {
    const list = GAMES.filter(g => (platform === 'Todos' ? true : g.platform === platform));
    const sorted = [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'year') return b.year - a.year;
      return a.platform.localeCompare(b.platform);
    });
    return sorted;
  }, [platform, sortBy]);

  return (
    <div className="catalog">
      <header className="header">
        <h1>Catálogo de Videojuegos</h1>
      </header>

      <section className="controls">
        <div className="filters">
          {PLATFORMS.map(p => (
            <button
              key={p}
              className={`filter ${platform === p ? 'active' : ''} ${
                p === 'Todos'
                  ? 'platform-all'
                  : p === 'Xbox'
                  ? 'platform-xbox'
                  : p === 'PlayStation'
                  ? 'platform-playstation'
                  : 'platform-nintendo'
              }`}
              onClick={() => setPlatform(p)}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="sort">
          <label>
            Ordenar:
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="title">Título (A-Z)</option>
              <option value="year">Año (reciente)</option>
              <option value="platform">Plataforma</option>
            </select>
          </label>
        </div>
      </section>

      <main className="grid">
        {filtered.map(g => (
          <article key={g.id} className={`card ${g.platform.toLowerCase()}`}>
            <div className={`cover ${g.image ? 'has-img' : ''}`} aria-hidden>
              {g.image ? (
                <img
                  src={process.env.PUBLIC_URL + g.image}
                  alt={g.title}
                  className="cover-img"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span className="cover-initials">{g.platform[0]}</span>
              )}
            </div>
            <div className="card-body">
              <h2 className="title">{g.title}</h2>
              <div className="meta">
                <span className="badge platform">{g.platform}</span>
                <span className="dot">•</span>
                <span className="year">{g.year}</span>
                <span className="dot">•</span>
                <span className="genre">{g.genre}</span>
              </div>
              <div className="actions">
                <button
                  className={`btn ${
                    g.platform === 'Xbox'
                      ? 'share-xbox'
                      : g.platform === 'PlayStation'
                      ? 'share-playstation'
                      : 'share-nintendo'
                  }`}
                  onClick={() => {
                    const text = `${g.title} • ${g.platform} • ${g.year}`;
                    const url = window.location.origin + '/';
                    if (navigator.share) {
                      navigator.share({ title: g.title, text, url }).then(() => {
                        if (navigator.vibrate) navigator.vibrate(50);
                      }).catch(() => {});
                    } else if (navigator.clipboard) {
                      navigator.clipboard.writeText(`${text} ${url}`).then(() => {
                        if (navigator.vibrate) navigator.vibrate(30);
                      });
                    }
                  }}
                >
                  Compartir
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    const payload = {
                      type: 'notify',
                      title: g.title,
                      body: `${g.platform} • ${g.year}`,
                      image: process.env.PUBLIC_URL + g.image,
                    };
                    const send = () => {
                      navigator.serviceWorker.ready.then((reg) => {
                        if (reg.active) {
                          reg.active.postMessage(payload);
                        } else if (reg.showNotification) {
                          reg.showNotification(payload.title, { body: payload.body, icon: '/logo192.png', image: payload.image });
                        }
                        if (navigator.vibrate) navigator.vibrate(20);
                      });
                    };
                    if ('Notification' in window) {
                      if (Notification.permission === 'granted') {
                        send();
                      } else if (Notification.permission !== 'denied') {
                        Notification.requestPermission().then((p) => { if (p === 'granted') send(); });
                      }
                    }
                  }}
                >
                  Notificar
                </button>
              </div>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="empty">No hay resultados para tu búsqueda.</div>
        )}
      </main>

      <footer className="footer">
        <small>Funciona offline. Instálala desde tu navegador.</small>
      </footer>
    </div>
  );
}

export default App;
