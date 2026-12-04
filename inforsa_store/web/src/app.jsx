import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Laptop,
  LayoutGrid,
  List,
  Moon,
  RotateCw,
  Shirt,
  Smartphone,
  Sun,
  User,
  Wrench,
} from 'lucide-react';
import { AdminScreen } from './admin.jsx';
import MetallicPaint from './MetallicPaint.jsx';
import { OrderForm } from './pesan.jsx';
import SpecularButton from './SpecularButton.jsx';

const THEME_KEY = 'tema';

function rupiah(value) {
  const digits = String(Math.round(Number(value)));
  return 'Rp' + digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function laneOf(path) {
  if (path === '/servis') return 'Servis';
  if (path === '/konveksi') return 'Konveksi';
  return '';
}

function splitHere(href) {
  const loc = new URL(href, 'http://127.0.0.1');
  return { pathname: loc.pathname, layananId: loc.searchParams.get('layanan') };
}

async function requestLayanan(jenis) {
  const res = await fetch('/api/layanan?jenis=' + encodeURIComponent(jenis));
  if (!res.ok) throw new Error('bad');
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error('bad');
  return rows;
}

function cardPaint(light) {
  return light
    ? {
        tint: '#F4F2EF',
        tintOpacity: 1,
        textColor: '#0c0a08',
        lineColor: '#ffffff',
        baseColor: '#b7b2a8',
        glow: 1,
        idleIntensity: 0.35,
        intensity: 1,
      }
    : {
        tint: '#19191b',
        tintOpacity: 1,
        textColor: '#f5f5f6',
        lineColor: '#ffffff',
        baseColor: '#34383e',
        glow: 0.22,
        idleIntensity: 0.08,
        intensity: 0.4,
      };
}

function Arrive({ token, children }) {
  return (
    <div key={token} className="arrive">
      {children}
    </div>
  );
}

function RowIcon({ kategori, size = 20 }) {
  const Icon = kategori === 'Handphone' ? Smartphone : kategori === 'Laptop' ? Laptop : Shirt;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" className="glyph" />;
}

export function App() {
  const [path, setPath] = useState(() => window.location.pathname + window.location.search);
  const [light, setLight] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'light',
  );
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [tick, setTick] = useState(0);
  const [layout, setLayout] = useState('list');
  const [raised, setRaised] = useState(false);
  const [catalog, setCatalog] = useState({
    jenis: '',
    rows: null,
    error: false,
    loading: false,
  });
  const catalogRef = useRef(catalog);
  const held = useRef(null);
  const dotsRef = useRef(null);
  catalogRef.current = catalog;
  const paint = cardPaint(light);
  const { pathname, layananId } = splitHere(path);
  const onBoard = pathname === '/admin' || pathname === '/admin/masuk';

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const canvas = dotsRef.current;
    const field = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !field || !ctx) return undefined;
    const gap = 18;
    const reach = 128;
    const push = 18;
    const foam = new Map();
    let frame = 0;
    let running = false;
    let seen = false;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const draw = (px, py, live) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
      ctx.globalAlpha = 0.16;
      const pressed = new Set();
      let resting = true;
      if (live) {
        const c0 = Math.max(0, Math.floor((px - reach) / gap));
        const c1 = Math.ceil((px + reach) / gap);
        const r0 = Math.max(0, Math.floor((py - reach) / gap));
        const r1 = Math.ceil((py + reach) / gap);
        for (let row = r0; row <= r1; row += 1) {
          for (let col = c0; col <= c1; col += 1) {
            const ox = col * gap - px;
            const oy = row * gap - py;
            const dist = Math.hypot(ox, oy);
            if (dist >= reach) continue;
            const t = dist === 0 ? 1 : 1 - dist / reach;
            const s = t * t * t * (t * (t * 6 - 15) + 10);
            let goalX = 0;
            let goalY = 0;
            if (dist > 0.5) {
              const step = (s * push) / dist;
              goalX = ox * step;
              goalY = oy * step;
            }
            const key = col + ',' + row;
            let cur = foam.get(key);
            if (!cur) {
              cur = { x: 0, y: 0 };
              foam.set(key, cur);
            }
            const rate = Math.hypot(goalX, goalY) + 0.5 > Math.hypot(cur.x, cur.y) ? 0.22 : 0.02;
            cur.x += (goalX - cur.x) * rate;
            cur.y += (goalY - cur.y) * rate;
            if ((goalX - cur.x) ** 2 + (goalY - cur.y) ** 2 > 0.2) resting = false;
            pressed.add(key);
          }
        }
      }
      for (const [key, cur] of foam) {
        if (pressed.has(key)) continue;
        cur.x *= 0.982;
        cur.y *= 0.982;
        if (cur.x * cur.x + cur.y * cur.y < 0.04) foam.delete(key);
        else resting = false;
      }
      const cols = Math.ceil(width / gap) + 1;
      const rows = Math.ceil(height / gap) + 1;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const cur = foam.get(col + ',' + row);
          const dx = col * gap + (cur ? cur.x : 0);
          const dy = row * gap + (cur ? cur.y : 0);
          const mag = cur ? Math.min(1, Math.hypot(cur.x, cur.y) / push) : 0;
          ctx.beginPath();
          ctx.arc(dx, dy, 1.15 + mag * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      return resting;
    };

    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = field.clientWidth || window.innerWidth;
      height = field.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      draw(x, y, seen && !reduced);
    };

    const tick = () => {
      const dx = tx - x;
      const dy = ty - y;
      const pointerDone = dx * dx + dy * dy < 0.16;
      if (!pointerDone) {
        x += dx * 0.18;
        y += dy * 0.18;
      }
      const resting = draw(x, y, true);
      if (pointerDone && resting) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event) => {
      if (reduced) return;
      tx = event.clientX;
      ty = event.clientY;
      if (!seen) {
        seen = true;
        x = tx;
        y = ty;
      }
      if (!running) {
        running = true;
        frame = requestAnimationFrame(tick);
      }
    };

    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', fit);
      window.removeEventListener('pointermove', onMove);
    };
  }, [light, reduced, onBoard]);

  useEffect(() => {
    let current = window.scrollY > 12;
    setRaised(current);
    const onScroll = () => {
      const next = window.scrollY > 12;
      if (next === current) return;
      current = next;
      setRaised(next);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const jenis = laneOf(pathname);
    if (!jenis) return;
    if (held.current && held.current.jenis === jenis && !held.current.loading) {
      held.current = null;
      return;
    }
    const current = catalogRef.current;
    if (current.jenis === jenis && !current.loading && (current.rows || current.error)) return;
    let cancel = false;
    setCatalog({ jenis, rows: null, error: false, loading: true });
    requestLayanan(jenis).then(
      (rows) => {
        if (!cancel) setCatalog({ jenis, rows, error: false, loading: false });
      },
      () => {
        if (!cancel) setCatalog({ jenis, rows: null, error: true, loading: false });
      },
    );
    return () => {
      cancel = true;
    };
  }, [pathname, tick]);

  useEffect(() => {
    if (pathname !== '/pesan' || layananId) return;
    history.replaceState({}, '', '/');
    setPath('/');
  }, [pathname, layananId]);

  function go(href) {
    const here = window.location.pathname + window.location.search;
    if (here === href) return;
    history.pushState({}, '', href);
    setPath(window.location.pathname + window.location.search);
  }

  function replace(href) {
    const here = window.location.pathname + window.location.search;
    if (here !== href) history.replaceState({}, '', href);
    setPath(window.location.pathname + window.location.search);
  }

  function follow(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(event.currentTarget.getAttribute('href'));
  }

  function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') !== 'light';
    if (next) document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    try {
      if (next) localStorage.setItem(THEME_KEY, 'light');
      else localStorage.removeItem(THEME_KEY);
    } catch {
      /* storage unavailable */
    }
    setLight(next);
  }

  function chooseLayout(next) {
    const apply = () => setLayout(next);
    if (reduced || typeof document.startViewTransition !== 'function') apply();
    else document.startViewTransition(apply);
  }

  function openLane(href) {
    go(href);
  }

  function reload(jenis) {
    held.current = null;
    setCatalog({ jenis, rows: null, error: false, loading: true });
    setTick((n) => n + 1);
  }

  const jenis = laneOf(pathname);
  const mark = light ? '/assets/instore_light.svg' : '/assets/instore_dark.svg';
  const loading = jenis !== '' && (catalog.jenis !== jenis || catalog.loading);
  const failed = jenis !== '' && !loading && catalog.error;
  const rows = jenis !== '' && !loading && !failed ? catalog.rows : null;

  if (onBoard) {
    return (
      <AdminScreen
        pathname={pathname}
        light={light}
        reduced={reduced}
        onTheme={toggleTheme}
        replace={replace}
      />
    );
  }

  return (
    <div className="page">
      <div className="dots" aria-hidden="true">
        <canvas ref={dotsRef} />
      </div>
      <header className="bar">
        <div className={raised ? 'bar-shell is-pill' : 'bar-shell'}>
        <a href="/" className="logo-link" aria-label="Beranda" onClick={follow}>
          <span className="logo-box" data-mark={mark} data-light-mode={light ? 'true' : 'false'}>
            <MetallicPaint
              imageSrc={mark}
              color="#ffffff"
              backgroundColor="transparent"
              scale={3.4 /* wordmark is centered in the square file */}
              mouseTilt={0.2}
              lightMode={light}
              intro={!reduced}
              paused={reduced}
              speed={reduced ? 0 : 1}
            />
          </span>
        </a>
        <div className="bar-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Tema"
            data-tip="Tema"
            onClick={toggleTheme}
          >
            {light ? (
              <Moon size={20} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Sun size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
        </div>
      </header>
      {pathname === '/' ? (
        <main className="home">
          <Arrive token="home">
          <div className="lanes">
            <div className="lane-slot">
              <SpecularButton
                className="lane-card"
                radius={16}
                size="lg"
                {...paint}
                blur={0}
                followMouse={!reduced}
                autoAnimate={false}
                onClick={() => openLane('/servis')}
              >
                <Wrench size={48} strokeWidth={1.75} aria-hidden="true" className="glyph" />
                <span className="lane-name">Servis</span>
              </SpecularButton>
            </div>
            <div className="lane-slot">
              <SpecularButton
                className="lane-card"
                radius={16}
                size="lg"
                {...paint}
                blur={0}
                followMouse={!reduced}
                autoAnimate={false}
                onClick={() => openLane('/konveksi')}
              >
                <Shirt size={48} strokeWidth={1.75} aria-hidden="true" className="glyph" />
                <span className="lane-name">Konveksi</span>
              </SpecularButton>
            </div>
          </div>
          </Arrive>
        </main>
      ) : null}
      {jenis ? (
        <main>
          <a href="/" className="icon-btn catalog-back" aria-label="Kembali" data-tip="Kembali" onClick={follow}>
            <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <SpecularButton as="div" className="head-card" radius={16} size="md" {...paint} blur={0} followMouse={!reduced}>
            <div className="head-grid">
              <span />
              <h1 className="lane-title">
                {jenis === 'Servis' ? (
                  <Wrench size={20} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Shirt size={20} strokeWidth={1.75} aria-hidden="true" />
                )}
                {jenis}
              </h1>
              <div className="head-tools">
                {loading ? <span className="busy-arc" aria-hidden="true" /> : null}
                {failed ? (
                  <button
                    type="button"
                    className="icon-btn tip-above"
                    aria-label="Muat Ulang"
                    data-tip="Muat Ulang"
                    onClick={() => reload(jenis)}
                  >
                    <RotateCw size={20} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                ) : null}
                <button
                  type="button"
                  className="icon-btn tip-above"
                  aria-label="Daftar"
                  data-tip="Daftar"
                  aria-pressed={layout === 'list'}
                  onClick={() => chooseLayout('list')}
                >
                  <List size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn tip-above"
                  aria-label="Kisi"
                  data-tip="Kisi"
                  aria-pressed={layout === 'grid'}
                  onClick={() => chooseLayout('grid')}
                >
                  <LayoutGrid size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </div>
          </SpecularButton>
          <section className="catalog" aria-busy={loading || undefined}>
            {loading ? null : (
            <Arrive token={failed ? 'error' : rows.length === 0 ? 'empty' : jenis + ':' + rows.length}>
            {failed || rows.length === 0 ? (
              failed ? null : <p className="empty">Layanan Belum Tersedia.</p>
            ) : (
              <ul className={layout === 'grid' ? 'rows grid' : 'rows'}>
                {rows.map((row) => (
                  <li key={row.id_layanan} className="row-slot" style={{ viewTransitionName: 'card-' + row.id_layanan }}>
                    <SpecularButton
                      className="cell"
                      radius={12}
                      size="md"
                      {...paint}
                      blur={0}
                      followMouse={!reduced}
                      onClick={() => go('/pesan?layanan=' + encodeURIComponent(row.id_layanan))}
                    >
                      <RowIcon kategori={row.kategori_perangkat} size={layout === 'grid' ? 28 : 20} />
                      <span className="cell-name">{row.nama_layanan}</span>
                      <span className="cell-price">{rupiah(row.harga_rp)}</span>
                    </SpecularButton>
                  </li>
                ))}
              </ul>
            )}
            </Arrive>
            )}
          </section>
        </main>
      ) : null}
      {pathname === '/pesan' && layananId ? (
        <OrderForm layananId={layananId} light={light} reduced={reduced} go={go} />
      ) : null}
      {pathname === '/' ? (
        <a href="/admin" className="admin-chip" aria-label="Admin" onClick={follow}>
          <SpecularButton
            as="div"
            className="admin-chip-face"
            radius={22}
            size="sm"
            {...paint}
            blur={0}
            followMouse={!reduced}
            autoAnimate={false}
          >
            <span className="admin-chip-icon">
              <User size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="admin-chip-label">
              <span>Admin</span>
            </span>
          </SpecularButton>
        </a>
      ) : null}
    </div>
  );
}
