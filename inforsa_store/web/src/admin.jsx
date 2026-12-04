import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Check, CheckCheck, Circle, CircleAlert, Clock, Eye, EyeOff, GripVertical, Hash, Laptop, Moon, RotateCw, Shirt, Smartphone, Sun, Undo2, User, X } from 'lucide-react';
import MetallicPaint from './MetallicPaint.jsx';
import SpecularButton from './SpecularButton.jsx';

const COLUMNS = ['Menunggu', 'Dikonfirmasi', 'Selesai', 'Ditolak'];
const NAME_LABEL = 'Nama Pengguna';
const PASS_LABEL = 'Kata Sandi';
const NAME_ERROR = 'Nama pengguna wajib diisi.';
const PASS_ERROR = 'Kata sandi wajib diisi.';
const WRONG_PAIR = 'Nama pengguna atau kata sandi salah.';
const SHOW_PASS = 'Tampilkan Kata Sandi';
const HIDE_PASS = 'Sembunyikan Kata Sandi';
const BOARD_FAIL = 'Papan Gagal Dimuat.';
const RELOAD = 'Muat Ulang';
const EMPTY = 'Kosong';
const CLOSE = 'Tutup';
const MOVE = 'Pindahkan';
const UNDO = 'Urungkan';
const SLOT_TAKEN = 'Slot Sudah Diambil.';
const MOVE_ICON = {
  Menunggu: Circle,
  Dikonfirmasi: Check,
  Selesai: CheckCheck,
  Ditolak: X,
};
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const EASE_BOARD = 'cubic-bezier(0.22, 0.8, 0.32, 1)';
const SETTLE_SAME = 480;
const SETTLE_MOVE = 520;

function toastLine(order, status) {
  if (status === 'Ditolak') return order.id_slot ? 'Ditolak. Slot Dibuka Lagi.' : 'Ditolak.';
  return `${status}.`;
}

function dayLabel(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [, monthText, dayText] = iso.split('-');
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(Number(iso.slice(0, 4)), month - 1, day));
  return `${DAYS[date.getUTCDay()]}, ${day} ${MONTHS[month - 1]}`;
}

function cardLabel(order, narrow) {
  const day = dayLabel(order.hari);
  const who = day ? `${order.kode}, ${order.nama_customer}, ${day}` : `${order.kode}, ${order.nama_customer}`;
  if (narrow) return `${who}, ${order.status}`;
  return who;
}

function scrollMetrics(col) {
  const { scrollTop, scrollHeight, clientHeight } = col;
  const overflow = scrollHeight - clientHeight;
  if (overflow <= 1) return null;
  const thumb = Math.max(28, (clientHeight * clientHeight) / scrollHeight);
  const travel = Math.max(1, clientHeight - thumb);
  return { scrollTop, overflow, thumb, travel, y: (scrollTop / overflow) * (clientHeight - thumb) };
}

function paintScroll(col) {
  const wrap = col.parentElement;
  const bar = wrap && wrap.querySelector('.board-scroll');
  if (!bar) return null;
  const metrics = scrollMetrics(col);
  if (!metrics) {
    bar.style.height = '0px';
    wrap.classList.remove('is-scrolling');
    return null;
  }
  bar.style.height = `${metrics.thumb}px`;
  bar.style.transform = `translate3d(0, ${metrics.y}px, 0)`;
  return metrics;
}

function holdScroll(wrap) {
  wrap.classList.add('is-scrolling');
  window.clearTimeout(wrap._scrollFade);
  wrap._scrollFade = window.setTimeout(() => {
    if (!wrap.classList.contains('is-grabbing')) wrap.classList.remove('is-scrolling');
  }, 720);
}

function placeScroll(event) {
  const metrics = paintScroll(event.currentTarget);
  if (metrics) holdScroll(event.currentTarget.parentElement);
}

function dragScroll(event) {
  if (event.button !== 0) return;
  const track = event.currentTarget;
  const wrap = track.parentElement;
  const col = wrap && wrap.querySelector('.board-col');
  const bar = track.querySelector('.board-scroll');
  if (!col || !bar) return;
  const metrics = scrollMetrics(col);
  if (!metrics) return;
  event.preventDefault();
  const thumbBox = bar.getBoundingClientRect();
  const onThumb = thumbBox.height > 0 && event.clientY >= thumbBox.top && event.clientY <= thumbBox.bottom;
  if (!onThumb) {
    const y = event.clientY - track.getBoundingClientRect().top - metrics.thumb / 2;
    const ratio = Math.min(1, Math.max(0, y / metrics.travel));
    col.scrollTop = ratio * metrics.overflow;
  }
  const startY = event.clientY;
  const startTop = col.scrollTop;
  const { overflow, travel } = scrollMetrics(col) || metrics;
  wrap.classList.add('is-grabbing');
  holdScroll(wrap);
  track.setPointerCapture(event.pointerId);
  const move = (ev) => {
    col.scrollTop = startTop + ((ev.clientY - startY) / travel) * overflow;
  };
  const up = (ev) => {
    if (track.hasPointerCapture(ev.pointerId)) track.releasePointerCapture(ev.pointerId);
    wrap.classList.remove('is-grabbing');
    holdScroll(wrap);
    track.removeEventListener('pointermove', move);
    track.removeEventListener('pointerup', up);
    track.removeEventListener('pointercancel', up);
  };
  track.addEventListener('pointermove', move);
  track.addEventListener('pointerup', up);
  track.addEventListener('pointercancel', up);
}

function groupsOf(rows) {
  const groups = new Map(COLUMNS.map((status) => [status, []]));
  for (const row of rows) {
    const bucket = groups.get(row.status);
    if (bucket) bucket.push(row);
  }
  return groups;
}

function placeOrder(rows, kode, status, index, patch) {
  const current = rows.find((row) => row.kode === kode);
  if (!current) return rows;
  const nextCard = patch ? { ...current, ...patch, status } : { ...current, status };
  const rest = rows.filter((row) => row.kode !== kode);
  let seen = 0;
  let at = rest.length;
  let placed = false;
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i].status !== status) continue;
    if (seen === index) {
      at = i;
      placed = true;
      break;
    }
    seen += 1;
  }
  if (!placed) {
    let last = -1;
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i].status === status) last = i;
    }
    at = last + 1;
  }
  const copy = rest.slice();
  copy.splice(at, 0, nextCard);
  return copy;
}

function Glyph({ icon: Icon }) {
  return <Icon className="board-glyph" size={14} strokeWidth={1.75} aria-hidden="true" />;
}

function DeviceIcon({ kategori }) {
  const Icon = kategori === 'Handphone' ? Smartphone : kategori === 'Laptop' ? Laptop : Shirt;
  return <Glyph icon={Icon} />;
}

function CardBody({ order, inSheet }) {
  const konv = order.jenis_layanan === 'Konveksi';
  const day = dayLabel(order.hari);
  const detail = konv
    ? `× ${order.jumlah}`
    : `${order.jam_mulai || ''} ${order.nama_teknisi || ''}`.trim();
  const schedule = [day, detail].filter(Boolean).join(' · ');
  return (
    <>
      <p className={inSheet ? 'board-status is-shown' : 'board-status'}>{order.status}</p>
      <div className="board-topline">
        <p className="board-code">
          <Glyph icon={Hash} />
          <span>{order.kode}</span>
        </p>
        <p className="board-lane">
          <DeviceIcon kategori={order.kategori_perangkat} />
          <span>{order.jenis_layanan}</span>
        </p>
      </div>
      <p className="board-name">
        <Glyph icon={User} />
        <span>{order.nama_customer}</span>
      </p>
      <p className="board-service">{order.nama_layanan}</p>
      {schedule ? (
        <p className="board-meta">
          {konv ? null : <Glyph icon={Clock} />}
          <span>{schedule}</span>
        </p>
      ) : null}
    </>
  );
}

function OrderCard({ order, narrow, grabbed, onOpen, onPointerDown, onPointerMove, onPointerUp, onPointerCancel }) {
  const className = grabbed ? 'board-card is-placeholder' : 'board-card';
  return (
    <article
      className={className}
      data-kode={order.kode}
      tabIndex={0}
      aria-label={cardLabel(order, narrow)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        onOpen(order.kode);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <span className="board-grip" role="img" aria-label={MOVE} data-tip={MOVE}>
        <GripVertical size={14} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="board-card-body">
        <CardBody order={order} />
      </div>
    </article>
  );
}

function OrderFacts({ order }) {
  return (
    <div className="sheet-facts">
      <CardBody order={order} inSheet />
      {order.kalimat ? <p className="sheet-sentence">{order.kalimat}</p> : null}
    </div>
  );
}

function OrderSheet({ order, leaving, onClose, onExited, onMove }) {
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const placedMark = useRef(false);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const exitRef = useRef(onExited);
  exitRef.current = onExited;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const buttons = () => [...root.querySelectorAll('button')];
    buttons()[0]?.focus();
    function onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const list = buttons();
      const first = list[0];
      const last = list[list.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [order.kode]);

  useEffect(() => {
    if (!leaving) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      exitRef.current();
    };
    const onEnd = (event) => {
      if (event.target !== root) return;
      if (event.animationName !== 'sheet-x-out' && event.animationName !== 'sheet-y-out' && event.animationName !== 'toast-fade') return;
      finish();
    };
    root.addEventListener('animationend', onEnd);
    const timer = window.setTimeout(finish, 700);
    return () => {
      root.removeEventListener('animationend', onEnd);
      window.clearTimeout(timer);
    };
  }, [leaving]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const current = list.querySelector('[aria-current="true"]');
    const mark = list.querySelector('.move-indicator');
    if (!current || !mark) return undefined;
    mark.dataset.tone = order.status;
    mark.style.height = `${current.offsetHeight}px`;
    if (!placedMark.current) {
      mark.style.transition = 'none';
      mark.style.transform = `translateY(${current.offsetTop}px)`;
      placedMark.current = true;
      const frame = window.requestAnimationFrame(() => {
        mark.style.transition = '';
      });
      return () => window.cancelAnimationFrame(frame);
    }
    mark.style.transform = `translateY(${current.offsetTop}px)`;
    return undefined;
  }, [order.status, order.kode]);

  function onHandleDown(event) {
    if (event.button !== 0) return;
    const handle = event.currentTarget;
    const startX = event.clientX;
    const startY = event.clientY;
    handle.setPointerCapture(event.pointerId);
    function end(up) {
      if (up.pointerId !== event.pointerId) return;
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      const dx = up.clientX - startX;
      const dy = up.clientY - startY;
      const phone = window.matchMedia('(max-width: 799px)').matches;
      const pulled = phone ? dy > 24 : dx > 24;
      const tapped = dx * dx + dy * dy <= 36;
      if (pulled || tapped) onClose();
    }
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  return createPortal(
    <aside className={leaving ? 'sheet is-leaving' : 'sheet'} aria-label={order.kode} ref={rootRef}>
      <div className="sheet-plate">
        <div className="sheet-bar">
          <div className="sheet-handle" aria-hidden="true" onPointerDown={onHandleDown} />
          <button type="button" className="icon-btn" aria-label={CLOSE} data-tip={CLOSE} onClick={onClose}>
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <OrderFacts order={order} />
        <div className="move-list" ref={listRef}>
          <span className="move-indicator" aria-hidden="true" />
          {COLUMNS.map((word) => {
            const Icon = MOVE_ICON[word];
            const current = order.status === word;
            return (
              <button
                key={word}
                type="button"
                className="move-row"
                aria-current={current ? 'true' : undefined}
                onClick={() => onMove(order, word)}
              >
                <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{word}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>,
    document.body,
  );
}

function BoardBar({ light, reduced, onTheme, replace }) {
  const mark = light ? '/assets/instore_light.svg' : '/assets/instore_dark.svg';
  return (
    <header className="board-bar">
      <a
        href="/"
        className="logo-link"
        aria-label="Beranda"
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          replace('/');
        }}
      >
        <span className="logo-box" data-mark={mark} data-light-mode={light ? 'true' : 'false'}>
          <MetallicPaint
            imageSrc={mark}
            color="#ffffff"
            backgroundColor="transparent"
            scale={3.4}
            mouseTilt={0.2}
            lightMode={light}
            intro={!reduced}
            paused={reduced}
            speed={reduced ? 0 : 1}
          />
        </span>
      </a>
      <button type="button" className="icon-btn" aria-label="Tema" data-tip="Tema" onClick={onTheme}>
        {light ? (
          <Moon size={20} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Sun size={20} strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>
    </header>
  );
}

function Warn({ id, children }) {
  return (
    <p id={id} className="field-error" role="alert">
      <CircleAlert className="cue-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function signPaint(light, quiet) {
  if (quiet) {
    return {
      tint: light ? '#F4F2EF' : '#19191b',
      tintOpacity: 1,
      blur: 0,
      textColor: light ? '#0c0a08' : '#f5f5f6',
      lineColor: light ? '#0c0a08' : '#f5f5f6',
      baseColor: light ? '#F4F2EF' : '#19191b',
      glow: 0,
      idleIntensity: 0,
      intensity: 0,
      followMouse: false,
    };
  }
  return light
    ? {
        tint: '#bbbbbc',
        tintOpacity: 0.06,
        blur: 4,
        textColor: '#0c0a08',
        lineColor: '#ffffff',
        baseColor: '#b7b2a8',
        glow: 1,
        idleIntensity: 0.35,
        intensity: 1,
        followMouse: true,
      }
    : {
        tint: '#19191b',
        tintOpacity: 1,
        blur: 0,
        textColor: '#f5f5f6',
        lineColor: '#ffffff',
        baseColor: '#34383e',
        glow: 0.22,
        idleIntensity: 0.08,
        intensity: 0.4,
        followMouse: true,
      };
}

export function AdminScreen({ pathname, light, reduced, onTheme, replace }) {
  const [gate, setGate] = useState('ask');
  const [nonce, setNonce] = useState(0);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [nameEmpty, setNameEmpty] = useState(false);
  const [passEmpty, setPassEmpty] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const userRef = useRef(null);
  const passRef = useRef(null);
  const [orders, setOrders] = useState(null);
  const [listFail, setListFail] = useState(false);
  const [listNonce, setListNonce] = useState(0);
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 799px)').matches);
  const [openKode, setOpenKode] = useState(null);
  const [sheetLeaving, setSheetLeaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [grab, setGrab] = useState(null);
  const [hover, setHover] = useState(null);
  const dragRef = useRef(null);
  const hoverRef = useRef(null);
  const settleRef = useRef(null);
  const placesRef = useRef(new Map());
  const overlayRef = useRef(null);
  const moving = useRef(false);
  const probeGen = useRef(0);
  const pathRef = useRef(pathname);
  const replaceRef = useRef(replace);
  pathRef.current = pathname;
  replaceRef.current = replace;
  const mark = light ? '/assets/instore_light.svg' : '/assets/instore_dark.svg';
  const paint = signPaint(light, busy);

  useEffect(() => {
    const onBack = () => setNonce((n) => n + 1);
    const onVis = () => {
      if (document.visibilityState === 'visible') onBack();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onBack);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onBack);
    };
  }, []);

  useEffect(() => {
    const gen = ++probeGen.current;
    let cancel = false;
    fetch('/api/admin/masuk', { headers: { accept: 'application/json' } })
      .then(async (res) => {
        await res.text();
        if (cancel || gen !== probeGen.current) return;
        if (res.ok) {
          setGate('in');
          if (pathRef.current !== '/admin') replaceRef.current('/admin');
          return;
        }
        setGate('out');
      })
      .catch(() => {
        if (!cancel && gen === probeGen.current) setGate('out');
      });
    return () => {
      cancel = true;
    };
  }, [nonce]);

  useEffect(() => {
    if (gate !== 'out') return;
    if (!window.matchMedia('(min-width: 800px)').matches) return;
    userRef.current?.focus();
  }, [gate]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 799px)');
    const onChange = () => setNarrow(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (gate !== 'in') return undefined;
    let cancel = false;
    setOrders(null);
    setListFail(false);
    fetch('/api/admin/pesanan', { headers: { accept: 'application/json' } })
      .then(async (res) => {
        const text = await res.text();
        if (cancel) return;
        if (res.status === 401) {
          setGate('out');
          return;
        }
        if (!res.ok) {
          setListFail(true);
          return;
        }
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          setListFail(true);
          return;
        }
        if (!Array.isArray(data)) {
          setListFail(true);
          return;
        }
        setOrders(data);
      })
      .catch(() => {
        if (!cancel) setListFail(true);
      });
    return () => {
      cancel = true;
    };
  }, [gate, listNonce]);

  async function onSubmit(event) {
    event.preventDefault();
    const name = username.trim();
    const missingName = name === '';
    const missingPass = password.trim() === '';
    if (missingName || missingPass) {
      setNameEmpty(missingName);
      setPassEmpty(missingPass);
      setWrong(false);
      return;
    }
    setNameEmpty(false);
    setPassEmpty(false);
    setWrong(false);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/masuk', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ username: name, password }),
      });
      await res.text();
      if (res.status === 401) {
        setWrong(true);
        return;
      }
      if (!res.ok) return;
      probeGen.current += 1;
      setGate('in');
      if (pathRef.current !== '/admin') replaceRef.current('/admin');
    } catch {
      /* leave the form; no sentence for a dead server */
    } finally {
      setBusy(false);
    }
  }

  function placeHover(value) {
    hoverRef.current = value;
    setHover((current) => {
      if (!value && !current) return current;
      if (value && current && value.status === current.status && value.index === current.index && value.h === current.h) return current;
      return value;
    });
  }

  function clearLift(card) {
    if (!card) return;
    card.style.left = '';
    card.style.top = '';
    card.style.width = '';
    card.style.height = '';
    card.style.transform = '';
    card.style.transition = '';
    card.style.pointerEvents = '';
  }

  useLayoutEffect(() => {
    const drag = dragRef.current;
    const node = overlayRef.current;
    if (!grab || !drag || !node || drag.gliding) return;
    node.style.left = `${drag.originLeft}px`;
    node.style.top = `${drag.originTop}px`;
    node.style.width = `${drag.width}px`;
    node.style.transition = 'none';
    node.style.transform = `translate3d(${drag.dx || 0}px, ${drag.dy || 0}px, 0)`;
  }, [grab, orders]);

  useLayoutEffect(() => {
    const job = settleRef.current;
    if (!job || grab) return undefined;
    settleRef.current = null;
    const card = document.querySelector(`[data-kode="${CSS.escape(job.kode)}"]`);
    if (!card) return undefined;
    clearLift(card);
    if (reduced) return undefined;
    const clear = () => {
      card.style.transition = '';
      card.style.transform = '';
    };
    if (job.nudge) {
      card.style.transform = 'translateY(8px)';
    } else {
      const to = card.getBoundingClientRect();
      const dx = job.left - to.left;
      const dy = job.top - to.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return undefined;
      card.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    const frame = window.requestAnimationFrame(() => {
      card.style.transition = `transform ${job.ms}ms ${EASE_BOARD}`;
      card.style.transform = job.nudge ? 'translateY(0px)' : 'translate(0px, 0px)';
    });
    card.addEventListener('transitionend', clear, { once: true });
    return () => window.cancelAnimationFrame(frame);
  }, [grab, orders, reduced]);

  function easeShift(before) {
    if (reduced || before.size === 0) return;
    const cards = [...document.querySelectorAll('.board-card:not(.board-overlay)')];
    const moves = [];
    for (const card of cards) {
      if (card._shiftEnd) {
        card.removeEventListener('transitionend', card._shiftEnd);
        card._shiftEnd = null;
      }
      const from = before.get(card.dataset.kode);
      card.style.transition = 'none';
      card.style.transform = 'none';
      if (!from) {
        card.style.transform = '';
        card.style.transition = '';
        continue;
      }
      const box = card.getBoundingClientRect();
      const dx = from.left - box.left;
      const dy = from.top - box.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
        card.style.transform = '';
        card.style.transition = '';
        continue;
      }
      card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      moves.push(card);
    }
    if (moves.length === 0) return;
    moves[0].getBoundingClientRect();
    for (const card of moves) {
      const end = (event) => {
        if (event.propertyName !== 'transform') return;
        card.removeEventListener('transitionend', end);
        if (card._shiftEnd !== end) return;
        card._shiftEnd = null;
        card.style.transition = '';
        card.style.transform = '';
      };
      card._shiftEnd = end;
      card.addEventListener('transitionend', end);
      card.style.transition = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';
      card.style.transform = 'translate3d(0, 0, 0)';
    }
  }

  function openSheet(kode) {
    setSheetLeaving(false);
    setOpenKode(kode);
  }

  function closeSheet() {
    if (!openKode || sheetLeaving) return;
    setSheetLeaving(true);
  }

  function sheetGone() {
    const kode = openKode;
    setSheetLeaving(false);
    setOpenKode(null);
    if (!kode) return;
    window.requestAnimationFrame(() => {
      document.querySelector(`[data-kode="${CSS.escape(kode)}"]`)?.focus();
    });
  }

  async function sendStatus(order, next) {
    moving.current = true;
    try {
      const res = await fetch(`/api/admin/pesanan/${encodeURIComponent(order.kode)}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = null;
      }
      return { ok: Boolean(res.ok && data && data.kode), status: res.status, data };
    } catch {
      return { ok: false, status: 0, data: null };
    } finally {
      moving.current = false;
    }
  }

  function glideTo(card, dest, ms, done) {
    if (reduced || !dest) {
      done();
      return;
    }
    const left = parseFloat(card.style.left);
    const top = parseFloat(card.style.top);
    if (!Number.isFinite(left) || !Number.isFinite(top)) {
      done();
      return;
    }
    let finished = false;
    const finish = (event) => {
      if (event && event.propertyName && event.propertyName !== 'transform') return;
      if (finished) return;
      finished = true;
      card.removeEventListener('transitionend', finish);
      done();
    };
    const dx = dest.left - left;
    const dy = dest.top - top;
    window.requestAnimationFrame(() => {
      card.style.transition = `transform ${ms}ms ${EASE_BOARD}`;
      card.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    card.addEventListener('transitionend', finish);
    window.setTimeout(() => finish(), ms + 120);
  }

  function releaseDrag(order, fromRect, ms) {
    if (!fromRect) return;
    settleRef.current = { kode: order.kode, left: fromRect.left, top: fromRect.top, ms };
    setGrab(null);
  }

  async function commitMove(order, next, fromRect) {
    if (!order || next === order.status) {
      if (order) releaseDrag(order, fromRect, SETTLE_SAME);
      return;
    }
    if (moving.current) {
      releaseDrag(order, fromRect, SETTLE_SAME);
      return;
    }
    const previous = order.status;
    const outcome = await sendStatus(order, next);
    if (outcome.status === 401) {
      releaseDrag(order, fromRect, SETTLE_SAME);
      setGate('out');
      setToast(null);
      return;
    }
    if (outcome.ok) {
      if (fromRect) settleRef.current = { kode: order.kode, left: fromRect.left, top: fromRect.top, ms: SETTLE_MOVE };
      else settleRef.current = { kode: order.kode, nudge: true, ms: SETTLE_MOVE };
      setOrders((rows) => {
        if (!rows) return rows;
        const index = rows.filter((row) => row.status === next && row.kode !== outcome.data.kode).length;
        return placeOrder(rows, outcome.data.kode, next, index, outcome.data);
      });
      setGrab(null);
      setToast({ id: Date.now(), text: toastLine(order, next), tone: next, kode: order.kode, prev: previous });
      return;
    }
    releaseDrag(order, fromRect, SETTLE_SAME);
    if (outcome.status === 409 && outcome.data && outcome.data.error === SLOT_TAKEN) {
      setToast({ id: Date.now(), text: SLOT_TAKEN, tone: 'gagal', kode: null, prev: null });
    }
  }

  function onCardPointerDown(event) {
    if (event.button !== 0 || moving.current) return;
    const card = event.currentTarget;
    dragRef.current = {
      kode: card.dataset.kode,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originLeft: 0,
      originTop: 0,
      width: 0,
      height: 0,
      originIndex: 0,
      status: '',
      hoverStatus: '',
      hoverIndex: 0,
      dx: 0,
      dy: 0,
      snapshot: null,
      lifted: false,
      gliding: false,
    };
    if (event.pointerType === 'mouse') card.setPointerCapture(event.pointerId);
  }

  function onCardPointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.gliding || event.pointerId !== drag.pointerId) return;
    const card = event.currentTarget;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.lifted) {
      if (dx * dx + dy * dy <= 36) return;
      const rect = card.getBoundingClientRect();
      const column = card.closest('[data-status]');
      const siblings = column ? [...column.querySelectorAll('.board-card')] : [];
      drag.lifted = true;
      drag.originLeft = rect.left;
      drag.originTop = rect.top;
      drag.width = rect.width;
      drag.height = rect.height;
      drag.status = column ? column.dataset.status : '';
      drag.hoverStatus = drag.status;
      drag.originIndex = Math.max(0, siblings.findIndex((node) => node.dataset.kode === drag.kode));
      drag.hoverIndex = drag.originIndex;
      drag.snapshot = orders ? orders.map((row) => ({ ...row })) : [];
      drag.dx = dx;
      drag.dy = dy;
      if (event.pointerType !== 'mouse') card.setPointerCapture(event.pointerId);
      setGrab(drag.kode);
    }
    drag.dx = dx;
    drag.dy = dy;
    const overlay = overlayRef.current;
    if (overlay && !drag.gliding) {
      overlay.style.transition = 'none';
      overlay.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    }
    const previous = card.style.pointerEvents;
    card.style.pointerEvents = 'none';
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    card.style.pointerEvents = previous;
    const col = hit && hit.closest('[data-status]');
    if (!col || !orders) return;
    const stack = col.querySelector('.board-stack');
    const cards = stack
      ? [...stack.querySelectorAll('.board-card')].filter((node) => node.dataset.kode !== drag.kode)
      : [];
    let index = cards.length;
    const stackTop = stack ? stack.getBoundingClientRect().top : 0;
    for (let i = 0; i < cards.length; i += 1) {
      const node = cards[i];
      const mid = stackTop + node.offsetTop + node.offsetHeight / 2;
      if (event.clientY < mid) {
        index = i;
        break;
      }
    }
    const over = col.dataset.status;
    if (drag.hoverStatus === over && drag.hoverIndex === index) return;
    const before = new Map();
    if (!reduced) {
      document.querySelectorAll('.board-card:not(.board-overlay)').forEach((node) => {
        const box = node.getBoundingClientRect();
        before.set(node.dataset.kode, { left: box.left, top: box.top });
      });
    }
    drag.hoverStatus = over;
    drag.hoverIndex = index;
    flushSync(() => {
      setOrders((rows) => (rows ? placeOrder(rows, drag.kode, over, index, null) : rows));
    });
    easeShift(before);
  }

  function finishGesture(event, cancel) {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId || drag.gliding) return;
    if (cancel || !drag.lifted) {
      dragRef.current = null;
      if (drag.snapshot) setOrders(drag.snapshot);
      setGrab(null);
      if (!cancel && !drag.lifted) openSheet(drag.kode);
      return;
    }
    drag.gliding = true;
    const placeholder = document.querySelector(`.board-card.is-placeholder[data-kode="${CSS.escape(drag.kode)}"]`);
    if (placeholder) {
      if (placeholder._shiftEnd) {
        placeholder.removeEventListener('transitionend', placeholder._shiftEnd);
        placeholder._shiftEnd = null;
      }
      placeholder.style.transition = 'none';
      placeholder.style.transform = 'none';
    }
    const dest = placeholder ? placeholder.getBoundingClientRect() : null;
    const node = overlayRef.current;
    const dx = dest ? dest.left - drag.originLeft : drag.dx;
    const dy = dest ? dest.top - drag.originTop : drag.dy;
    const next = drag.hoverStatus || drag.status;
    const statusChanged = next !== drag.status;
    let settled = false;
    const settle = async () => {
      if (settled) return;
      settled = true;
      dragRef.current = null;
      setGrab(null);
      if (!statusChanged) return;
      const order = drag.snapshot.find((row) => row.kode === drag.kode);
      const outcome = await sendStatus(order, next);
      if (outcome.status === 401) {
        setOrders(drag.snapshot);
        setGate('out');
        setToast(null);
        return;
      }
      if (!outcome.ok) {
        setOrders(drag.snapshot);
        if (outcome.status === 409 && outcome.data && outcome.data.error === SLOT_TAKEN) {
          setToast({ id: Date.now(), text: SLOT_TAKEN, tone: 'gagal', kode: null, prev: null });
        }
        return;
      }
      setOrders((rows) => (rows ? rows.map((row) => (row.kode === outcome.data.kode ? { ...row, ...outcome.data } : row)) : rows));
      setToast({
        id: Date.now(),
        text: toastLine(order, next),
        tone: next,
        kode: order.kode,
        prev: drag.status,
      });
    };
    if (reduced || !node || !dest) {
      settle();
      return;
    }
    node.style.transition = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';
    node.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    const onEnd = (ev) => {
      if (ev.propertyName !== 'transform') return;
      node.removeEventListener('transitionend', onEnd);
      settle();
    };
    node.addEventListener('transitionend', onEnd);
    window.setTimeout(settle, 560);
  }

  function undoToast() {
    if (!toast || !toast.prev || !orders) return;
    const order = orders.find((row) => row.kode === toast.kode);
    const prev = toast.prev;
    setToast(null);
    if (order) void commitMove(order, prev);
  }

  if (gate === 'in') {
    const groups = orders ? groupsOf(orders) : null;
    const openOrder = openKode && orders ? orders.find((row) => row.kode === openKode) : null;
    return (
      <div className="page sign-page is-board">
        <BoardBar light={light} reduced={reduced} onTheme={onTheme} replace={replace} />
        {listFail ? (
          <main className="board-fail">
            <p>{BOARD_FAIL}</p>
            <button
              type="button"
              className="icon-btn"
              aria-label={RELOAD}
              data-tip={RELOAD}
              onClick={() => setListNonce((n) => n + 1)}
            >
              <RotateCw size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </main>
        ) : (
          <main className={grab ? 'board is-sorting' : 'board'} aria-busy={groups ? undefined : true}>
            {COLUMNS.map((word) => {
              const rows = groups ? groups.get(word) : null;
              const empty = rows !== null && rows.length === 0;
              return (
                <div key={word} className="board-col-wrap" data-status={word}>
                <section
                  className={empty ? 'board-col is-empty' : 'board-col'}
                  aria-labelledby={`col-${word}`}
                  onScroll={placeScroll}
                >
                  <h2 id={`col-${word}`}>
                    <span>{word}</span>
                    {rows != null ? <span className="board-count">{rows.length}</span> : null}
                  </h2>
                  <div className="board-stack">
                    {rows === null ? (
                      <>
                        <div className="board-skel" aria-hidden="true" />
                        <div className="board-skel" aria-hidden="true" />
                        <div className="board-skel" aria-hidden="true" />
                      </>
                    ) : empty && !(hover && hover.status === word) ? (
                      <p className="board-empty">{EMPTY}</p>
                    ) : (
                      (rows || []).map((order) => (
                        <OrderCard
                          key={order.kode}
                          order={order}
                          narrow={narrow}
                          grabbed={grab === order.kode}
                          onOpen={openSheet}
                          onPointerDown={onCardPointerDown}
                          onPointerMove={onCardPointerMove}
                          onPointerUp={(event) => finishGesture(event, false)}
                          onPointerCancel={(event) => finishGesture(event, true)}
                        />
                      ))
                    )}
                  </div>
                </section>
                <div className="board-scroll-track" aria-hidden="true" onPointerDown={dragScroll}>
                  <span className="board-scroll" />
                </div>
                </div>
              );
            })}
          </main>
        )}
        {grab && orders ? createPortal(
          <article
            className="board-card board-overlay"
            data-tone={(orders.find((row) => row.kode === grab) || {}).status}
            ref={overlayRef}
            aria-hidden="true"
          >
            <span className="board-grip" aria-hidden="true">
              <GripVertical size={14} strokeWidth={1.75} />
            </span>
            <div className="board-card-body">
              <CardBody order={orders.find((row) => row.kode === grab) || orders[0]} />
            </div>
          </article>,
          document.body,
        ) : null}
        {openOrder ? (
          <OrderSheet
            order={openOrder}
            leaving={sheetLeaving}
            onClose={closeSheet}
            onExited={sheetGone}
            onMove={commitMove}
          />
        ) : null}
        {toast ? createPortal(
          <div className={reduced ? 'toast is-quiet' : 'toast'} data-tone={toast.tone} role="status">
            <p>{toast.text}</p>
            {toast.prev ? (
              <button type="button" className="icon-btn toast-undo" aria-label={UNDO} data-tip={UNDO} onClick={undoToast}>
                <Undo2 size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : null}
          </div>,
          document.body,
        ) : null}
      </div>
    );
  }

  if (gate !== 'out') {
    return <div className="page sign-page" aria-busy="true" />;
  }

  const passName = shown ? HIDE_PASS : SHOW_PASS;

  return (
    <div className="page sign-page">
      <main className="sign-screen">
        <div className="form-panel sign-panel">
          <div className="form-plate">
            <div className="sign-top">
              <span
                className="logo-box"
                role="img"
                aria-label="INFORSA STORE"
                data-mark={mark}
                data-light-mode={light ? 'true' : 'false'}
              >
                <MetallicPaint
                  imageSrc={mark}
                  color="#ffffff"
                  backgroundColor="transparent"
                  scale={3.4}
                  mouseTilt={0.2}
                  lightMode={light}
                  intro={!reduced}
                  paused={reduced}
                  speed={reduced ? 0 : 1}
                />
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Tema"
                data-tip="Tema"
                onClick={onTheme}
              >
                {light ? (
                  <Moon size={20} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Sun size={20} strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
            <h1 className="sign-title">Masuk</h1>
            <form onSubmit={onSubmit} noValidate>
              <div className={'field' + (nameEmpty || wrong ? ' is-bad' : '')}>
                <label className="form-label" htmlFor="nama-pengguna">
                  {NAME_LABEL}
                </label>
                <input
                  id="nama-pengguna"
                  ref={userRef}
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={username}
                  aria-invalid={nameEmpty || wrong || undefined}
                  aria-describedby={nameEmpty ? 'nama-error' : wrong ? 'pair-error' : undefined}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setNameEmpty(false);
                    setWrong(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter') return;
                    event.preventDefault();
                    passRef.current?.focus();
                  }}
                />
                {nameEmpty ? <Warn id="nama-error">{NAME_ERROR}</Warn> : null}
              </div>
              <div className={'field' + (passEmpty || wrong ? ' is-bad' : '')}>
                <label className="form-label" htmlFor="kata-sandi">
                  {PASS_LABEL}
                </label>
                <div className="pass-line">
                  <input
                    id="kata-sandi"
                    ref={passRef}
                    name="password"
                    type={shown ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    aria-invalid={passEmpty || wrong || undefined}
                    aria-describedby={passEmpty ? 'sandi-error' : wrong ? 'pair-error' : undefined}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setPassEmpty(false);
                      setWrong(false);
                    }}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={passName}
                    data-tip={passName}
                    onClick={() => setShown((open) => !open)}
                  >
                    {shown ? (
                      <EyeOff size={20} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye size={20} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {passEmpty ? <Warn id="sandi-error">{PASS_ERROR}</Warn> : null}
              </div>
              <SpecularButton
                className="send"
                type="submit"
                radius={12}
                size="md"
                disabled={busy}
                aria-busy={busy || undefined}
                autoAnimate={false}
                {...paint}
                followMouse={!reduced && !busy && paint.followMouse}
              >
                {busy ? 'Memeriksa' : 'Masuk'}
              </SpecularButton>
              {wrong ? <Warn id="pair-error">{WRONG_PAIR}</Warn> : null}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
