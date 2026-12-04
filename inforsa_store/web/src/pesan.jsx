import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Copy,
  Info,
  Laptop,
  Minus,
  Plus,
  RotateCw,
  Send,
  Shirt,
  Smartphone,
} from 'lucide-react';
import SpecularButton from './SpecularButton.jsx';

const START = '2026-10-05';
const END = '2026-12-18';
const HOURS = ['09:00', '11:00', '13:00', '15:00'];
const WEEKDAYS = [null, 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const TECHS = [
  { nama: 'Teknisi Raka (dummy)', bidang: 'Laptop' },
  { nama: 'Teknisi Dewi (dummy)', bidang: 'Handphone' },
  { nama: 'Teknisi Bagas (dummy)', bidang: 'Laptop dan Handphone' },
];
const NAMA_ERROR = 'Nama wajib diisi.';
const PHONE_ERROR = 'Nomor tidak valid. Contoh: 081234567890.';
const PHONE_HINT = '081234567890';
const JADWAL = 'Pilih jadwal teknisi terlebih dahulu.';
const SLOT_TAKEN = 'Slot sudah dipesan. Pilih slot lain.';
const JUMLAH_ERROR = 'Jumlah minimal 1.';
const SENT = 'Pesanan sudah terkirim.';

function rupiah(value) {
  const digits = String(Math.round(Number(value)));
  return 'Rp' + digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function ServiceIcon({ kategori }) {
  const Icon = kategori === 'Handphone' ? Smartphone : kategori === 'Laptop' ? Laptop : Shirt;
  return <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="glyph" />;
}

function Cue({ id, tone, children }) {
  const Icon = tone === 'warn' ? CircleAlert : Info;
  return (
    <p id={id} className={tone === 'warn' ? 'field-error' : 'cue'}>
      <Icon className="cue-icon" size={16} strokeWidth={1.75} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function parseIso(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function toIso(date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return date.getUTCFullYear() + '-' + month + '-' + day;
}

function addDays(value, count) {
  const date = parseIso(value);
  date.setUTCDate(date.getUTCDate() + count);
  return toIso(date);
}

function makassarToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (type) => parts.find((item) => item.type === type).value;
  return part('year') + '-' + part('month') + '-' + part('day');
}

function openDay() {
  const today = makassarToday();
  let value = today > START ? today : START;
  const weekday = parseIso(value).getUTCDay();
  if (weekday === 6) value = addDays(value, 2);
  else if (weekday === 0) value = addDays(value, 1);
  return value > END ? END : value;
}

function shiftDay(value, dir) {
  let next = addDays(value, dir);
  const weekday = parseIso(next).getUTCDay();
  if (weekday === 6) next = addDays(next, dir > 0 ? 2 : -1);
  else if (weekday === 0) next = addDays(next, dir > 0 ? 1 : -2);
  if (next < START || next > END) return value;
  return next;
}

function dateWords(value) {
  const date = parseIso(value);
  return WEEKDAYS[date.getUTCDay()] + ', ' + date.getUTCDate() + ' ' + MONTHS[date.getUTCMonth()];
}

function namaOk(value) {
  const length = value.trim().length;
  return length >= 2 && length <= 60;
}

function normalizePhone(value) {
  let text = value.trim();
  if (text.startsWith('+')) text = text.slice(1);
  text = text.replace(/\D/g, '');
  if (text.startsWith('62')) text = '0' + text.slice(2);
  return text;
}

function phoneOk(value) {
  return /^08\d{8,11}$/.test(normalizePhone(value));
}

function hourOf(value) {
  return String(value).slice(0, 5);
}

function freeList(rows) {
  const list = [];
  TECHS.forEach((tech, ti) => {
    HOURS.forEach((hour, hi) => {
      const slot = rows.find((row) => row.nama_teknisi === tech.nama && hourOf(row.jam_mulai) === hour);
      if (slot) list.push({ id: slot.id_slot, ti, hi, hour, nama: tech.nama });
    });
  });
  return list;
}

function sendPaint(light, quiet) {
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

async function loadLane(jenis) {
  const res = await fetch('/api/layanan?jenis=' + encodeURIComponent(jenis));
  if (!res.ok) throw new Error('bad');
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error('bad');
  return rows;
}

function TicketView({ ticket, ticketRef, copyRef, copied, manual, onCopy }) {
  const device = ticket.jenis_layanan === 'Servis' && (ticket.perangkat === 'Handphone' || ticket.perangkat === 'Laptop');
  return (
    <article className="ticket" tabIndex={-1} ref={ticketRef} aria-labelledby="ticket-code">
      <div className="ticket-id">
        <div className="ticket-lane">
          <ServiceIcon kategori={ticket.jenis_layanan === 'Konveksi' ? '' : ticket.perangkat} />
          <span className="form-label">{ticket.jenis_layanan}</span>
        </div>
        <div className="code-row">
          <p id="ticket-code" className="ticket-code">{ticket.kode}</p>
          <button
            type="button"
            ref={copyRef}
            className={'icon-btn copy-code' + (manual ? ' is-manual' : '')}
            aria-label="Salin Kode"
            data-tip={manual ? 'Salin Manual.' : 'Salin Kode'}
            onClick={onCopy}
          >
            {copied ? (
              <Check size={20} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Copy size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      <div className="ticket-order">
        <div className="ticket-name-row">
          <p className="cell-name ticket-name">{ticket.nama_layanan}</p>
          {device ? <p className="ticket-meta">{ticket.perangkat}</p> : null}
          {ticket.jenis_layanan === 'Konveksi' ? (
            <p className="ticket-meta">Jumlah <span className="qty-read">{ticket.jumlah}</span></p>
          ) : null}
        </div>
        {ticket.slot ? <p className="ticket-slot">{ticket.slot}</p> : null}
      </div>
      <div className="ticket-pay">
        <p className="cell-price">{rupiah(ticket.total_harga_rp)}</p>
        <p className="form-label">{ticket.status}</p>
      </div>
      <p className="ticket-sentence" role="status">{ticket.kalimat}</p>
    </article>
  );
}

export function OrderForm({ layananId, light, reduced, go }) {
  const [row, setRow] = useState(null);
  const [load, setLoad] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [nama, setNama] = useState('');
  const [phone, setPhone] = useState('');
  const [namaBad, setNamaBad] = useState(false);
  const [phoneBad, setPhoneBad] = useState(false);
  const [namaPulse, setNamaPulse] = useState(0);
  const [phonePulse, setPhonePulse] = useState(0);
  const [jumlahText, setJumlahText] = useState('1');
  const parsedJumlah = Number.parseInt(jumlahText, 10);
  const jumlah = Number.isFinite(parsedJumlah) && parsedJumlah >= 1 ? parsedJumlah : 1;
  const [day, setDay] = useState(openDay);
  const [slots, setSlots] = useState([]);
  const [slotStatus, setSlotStatus] = useState('loading');
  const [loadedDay, setLoadedDay] = useState('');
  const [slotAttempt, setSlotAttempt] = useState(0);
  const [selected, setSelected] = useState('');
  const [focusId, setFocusId] = useState('');
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [conflict, setConflict] = useState(false);
  const [jumlahBad, setJumlahBad] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const [copyPulse, setCopyPulse] = useState(0);
  const namaWrap = useRef(null);
  const phoneWrap = useRef(null);
  const namaInput = useRef(null);
  const phoneInput = useRef(null);
  const buttonRefs = useRef(new Map());
  const ticketRef = useRef(null);
  const copyRef = useRef(null);
  const sentRef = useRef(false);
  const busyRef = useRef(false);
  const copyTimer = useRef(0);
  const leaveTimer = useRef(0);
  const dayRef = useRef(day);
  const slotsRef = useRef(slots);
  const selectedRef = useRef(selected);
  slotsRef.current = slots;
  selectedRef.current = selected;

  useEffect(() => {
    let cancel = false;
    setLoad('loading');
    setRow(null);
    Promise.allSettled([loadLane('Servis'), loadLane('Konveksi')]).then((results) => {
      if (cancel) return;
      const rows = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
      const found = rows.find((item) => item.id_layanan === layananId);
      if (!found || results.every((result) => result.status === 'rejected')) {
        setLoad('error');
        return;
      }
      setRow(found);
      setLoad('ready');
    });
    return () => {
      cancel = true;
    };
  }, [layananId, attempt]);

  const servis = row?.butuh_jadwal === true;

  useEffect(() => {
    if (!servis) return undefined;
    let cancel = false;
    setSlotStatus('loading');
    fetch('/api/slot?tanggal=' + day)
      .then((res) => {
        if (!res.ok) throw new Error('bad');
        return res.json();
      })
      .then((rows) => {
        if (cancel || !Array.isArray(rows)) return;
        const chosen = selectedRef.current;
        const keep = rows.some((item) => item.id_slot === chosen);
        slotsRef.current = rows;
        setSlots(rows);
        setLoadedDay(day);
        setSlotStatus('ready');
        if (!keep) setSelected('');
        setFocusId(keep ? chosen : (freeList(rows)[0]?.id || ''));
      })
      .catch(() => {
        if (!cancel) setSlotStatus('error');
      });
    return () => {
      cancel = true;
    };
  }, [servis, day, slotAttempt]);

  useEffect(() => {
    const node = namaWrap.current;
    if (!namaPulse || !node) return;
    node.classList.remove('is-shake');
    void node.offsetWidth;
    node.classList.add('is-shake');
  }, [namaPulse]);

  useEffect(() => {
    const node = phoneWrap.current;
    if (!phonePulse || !node) return;
    node.classList.remove('is-shake');
    void node.offsetWidth;
    node.classList.add('is-shake');
  }, [phonePulse]);

  useEffect(() => {
    const node = copyRef.current;
    if (!copyPulse || !node || reduced) return;
    node.classList.remove('is-shake');
    void node.offsetWidth;
    node.classList.add('is-shake');
  }, [copyPulse, reduced]);

  useEffect(() => {
    if (ticket) ticketRef.current?.focus();
  }, [ticket]);

  useEffect(() => () => {
    window.clearTimeout(copyTimer.current);
    window.clearTimeout(leaveTimer.current);
  }, []);

  function step(dir) {
    setDay((current) => {
      const next = shiftDay(current, dir);
      if (next === current) return current;
      dayRef.current = next;
      setSelected('');
      setConflict(false);
      return next;
    });
  }

  function showTicket(body) {
    sentRef.current = true;
    if (reduced) {
      setTicket(body);
      setSending(false);
      return;
    }
    setLeaving(true);
    leaveTimer.current = window.setTimeout(() => {
      setTicket(body);
      setLeaving(false);
      setSending(false);
    }, 240);
  }

  function applyServerError(message) {
    if (message === NAMA_ERROR) {
      setNamaBad(true);
      setNamaPulse((n) => n + 1);
      namaInput.current?.focus();
      return;
    }
    if (message === PHONE_ERROR) {
      setPhoneBad(true);
      setPhonePulse((n) => n + 1);
      phoneInput.current?.focus();
      return;
    }
    if (message === JUMLAH_ERROR) setJumlahBad(true);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(ticket.kode);
      setManual(false);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
      setManual(true);
      if (!reduced) setCopyPulse((n) => n + 1);
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (sentRef.current) {
      setRepeat(true);
      return;
    }
    if (busyRef.current) return;
    const nextPhone = normalizePhone(phone);
    if (nextPhone) setPhone(nextPhone);
    const badNama = !namaOk(nama);
    const badPhone = !phoneOk(nextPhone || phone);
    setNamaBad(badNama);
    setPhoneBad(badPhone);
    if (badNama) setNamaPulse((n) => n + 1);
    if (badPhone) setPhonePulse((n) => n + 1);
    if (badNama) {
      namaInput.current?.focus();
      return;
    }
    if (badPhone) {
      phoneInput.current?.focus();
      return;
    }
    const slotId = selected;
    busyRef.current = true;
    setSending(true);
    try {
      const res = await fetch('/api/pesanan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_customer: nama,
          no_telepon: nextPhone,
          id_layanan: row.id_layanan,
          id_slot: servis ? slotId : null,
          jumlah: servis ? 1 : jumlah,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 201 && data && data.kode) {
        showTicket(data);
        return;
      }
      if (res.status === 409) {
        setSlots((rows) => rows.filter((item) => item.id_slot !== slotId));
        setSelected((current) => (current === slotId ? '' : current));
        setFocusId('');
        setConflict(true);
        return;
      }
      if (data && typeof data.error === 'string') applyServerError(data.error);
    } catch {
      // The form stays. No sentence exists for a dropped request.
    } finally {
      busyRef.current = false;
      if (!sentRef.current) setSending(false);
    }
  }

  function blurNama() {
    const bad = !namaOk(nama);
    setNamaBad(bad);
    if (bad) setNamaPulse((n) => n + 1);
  }

  function blurPhone() {
    const next = normalizePhone(phone);
    if (next) setPhone(next);
    const bad = !phoneOk(next || phone);
    setPhoneBad(bad);
    if (bad) setPhonePulse((n) => n + 1);
  }

  const back = row?.jenis_layanan === 'Konveksi' ? '/konveksi' : '/servis';
  const canSend = !sending && !leaving && !ticket && (servis ? Boolean(selected) : load === 'ready');
  const paint = sendPaint(light, !canSend);
  const heldPaint = sendPaint(light, true);

  return (
    <main className="form-screen">
      <div className="form-panel">
        <div className="form-plate">
          {load === 'error' ? (
            <button
              type="button"
              className="icon-btn"
              aria-label="Muat Ulang"
              data-tip="Muat Ulang"
              onClick={() => setAttempt((n) => n + 1)}
            >
              <RotateCw size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          ) : null}
          {load === 'loading' ? <span className="busy-arc" aria-hidden="true" /> : null}
          {load === 'ready' && row && ticket ? (
            <div className="ticket-wrap">
              <TicketView
                ticket={ticket}
                ticketRef={ticketRef}
                copyRef={copyRef}
                copied={copied}
                manual={manual}
                onCopy={copyCode}
              />
              {repeat ? <Cue id="sent-note" tone="warn">{SENT}</Cue> : null}
              <SpecularButton
                className="send is-held"
                type="button"
                aria-disabled="true"
                aria-describedby={repeat ? 'sent-note' : undefined}
                onClick={() => setRepeat(true)}
                radius={12}
                size="sm"
                autoAnimate={false}
                {...heldPaint}
                followMouse={false}
              >
                <Send size={18} strokeWidth={1.75} aria-hidden="true" className="glyph" />
                Kirim Pesanan
              </SpecularButton>
            </div>
          ) : null}
          {load === 'ready' && row && !ticket ? (
            <form className={leaving ? 'is-leave' : undefined} noValidate onSubmit={onSubmit}>
              <a href={back} className="icon-btn form-back" aria-label="Kembali" data-tip="Kembali" onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                go(back);
              }}>
                <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
              </a>
              <div className="kept">
                <ServiceIcon kategori={row.kategori_perangkat} />
                <span className="cell-name">{row.nama_layanan}</span>
                <span className="cell-price">{rupiah(row.harga_rp)}</span>
              </div>
              <div className={'field' + (namaBad ? ' is-bad' : '')} ref={namaWrap}>
                <label className="form-label" htmlFor="nama">Nama</label>
                <input
                  id="nama"
                  ref={namaInput}
                  value={nama}
                  autoComplete="name"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={namaBad || undefined}
                  aria-describedby={namaBad ? 'nama-error' : undefined}
                  onChange={(event) => setNama(event.target.value)}
                  onBlur={blurNama}
                />
                {namaBad ? <Cue id="nama-error" tone="warn">{NAMA_ERROR}</Cue> : null}
              </div>
              <div className={'field' + (phoneBad ? ' is-bad' : '')} ref={phoneWrap}>
                <label className="form-label" htmlFor="nomor">Nomor Telepon</label>
                <input
                  id="nomor"
                  ref={phoneInput}
                  value={phone}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-invalid={phoneBad || undefined}
                  aria-describedby={phoneBad ? 'phone-error' : 'phone-hint'}
                  onChange={(event) => setPhone(event.target.value)}
                  onBlur={blurPhone}
                />
                {phoneBad ? (
                  <Cue id="phone-error" tone="warn">{PHONE_ERROR}</Cue>
                ) : (
                  <Cue id="phone-hint">{PHONE_HINT}</Cue>
                )}
              </div>
              {servis ? (
                <>
                  <div className="field">
                    <span className="form-label">Perangkat</span>
                    <p className="readonly">{row.kategori_perangkat}</p>
                  </div>
                  <Bench
                    day={day}
                    slots={slots}
                    status={slotStatus === 'ready' && loadedDay !== day ? 'loading' : slotStatus}
                    selected={selected}
                    focusId={focusId}
                    buttonRefs={buttonRefs}
                    dayRef={dayRef}
                    onStep={step}
                    onReload={() => setSlotAttempt((n) => n + 1)}
                    onChoose={(id) => {
                      setSelected(id);
                      setFocusId(id);
                      setConflict(false);
                    }}
                    onFocus={setFocusId}
                  />
                  {conflict ? (
                    <Cue id="slot-conflict" tone="warn">{SLOT_TAKEN}</Cue>
                  ) : selected ? null : (
                    <Cue id="jadwal-hint">{JADWAL}</Cue>
                  )}
                </>
              ) : (
                <>
                  <div className={'field' + (jumlahBad ? ' is-bad' : '')}>
                    <span className="form-label" id="jumlah-label">Jumlah</span>
                    <div className="stepper">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Kurangi Jumlah"
                        data-tip="Kurangi Jumlah"
                        disabled={jumlah <= 1}
                        onClick={() => {
                          setJumlahBad(false);
                          setJumlahText(String(jumlah - 1));
                        }}
                      >
                        <Minus size={20} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <input
                        className="qty"
                        inputMode="numeric"
                        autoComplete="off"
                        aria-labelledby="jumlah-label"
                        aria-invalid={jumlahBad || undefined}
                        aria-describedby={jumlahBad ? 'jumlah-error' : undefined}
                        value={jumlahText}
                        onChange={(event) => {
                          setJumlahBad(false);
                          setJumlahText(event.target.value.replace(/\D/g, '').slice(0, 3));
                        }}
                        onBlur={() => setJumlahText(String(jumlah))}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Tambah Jumlah"
                        data-tip="Tambah Jumlah"
                        onClick={() => {
                          setJumlahBad(false);
                          setJumlahText(String(jumlah + 1));
                        }}
                      >
                        <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                    {jumlahBad ? <Cue id="jumlah-error" tone="warn">{JUMLAH_ERROR}</Cue> : null}
                  </div>
                  <div className="total">
                    <span className="form-label">Perkiraan Total</span>
                    <span className="cell-price">{rupiah(row.harga_rp * jumlah)}</span>
                  </div>
                </>
              )}
              <SpecularButton
                className="send"
                type="submit"
                disabled={!canSend}
                aria-describedby={conflict ? 'slot-conflict' : servis && !selected ? 'jadwal-hint' : undefined}
                aria-busy={sending || leaving || undefined}
                radius={12}
                size="sm"
                autoAnimate={false}
                {...paint}
                followMouse={!reduced && canSend}
              >
                <Send size={18} strokeWidth={1.75} aria-hidden="true" className="glyph" />
                {sending || leaving ? 'Mengirim' : 'Kirim Pesanan'}
              </SpecularButton>
            </form>
          ) : null}
        </div>
      </div>
    </main>
  );
}

function Bench({
  day,
  slots,
  status,
  selected,
  focusId,
  buttonRefs,
  dayRef,
  onStep,
  onReload,
  onChoose,
  onFocus,
}) {
  const list = status === 'ready' ? freeList(slots) : [];
  const tabId = focusId || list[0]?.id || '';
  const arrowed = useRef(false);

  useEffect(() => {
    if (!arrowed.current) return;
    arrowed.current = false;
    buttonRefs.current.get(focusId)?.focus();
  }, [focusId, buttonRefs]);

  function onBlur(event) {
    if (event.currentTarget.getAttribute('data-day') !== dayRef.current) return;
    if (event.currentTarget.contains(event.relatedTarget)) return;
    const back = list.some((item) => item.id === selected) ? selected : (list[0]?.id || '');
    onFocus(back);
  }

  function onKey(event, item) {
    const index = list.findIndex((entry) => entry.id === item.id);
    if (index < 0) return;
    let next = null;
    if (event.key === 'ArrowRight') next = list[index + 1] || null;
    else if (event.key === 'ArrowLeft') next = index > 0 ? list[index - 1] : null;
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const dir = event.key === 'ArrowDown' ? 1 : -1;
      let ti = item.ti + dir;
      while (ti >= 0 && ti < TECHS.length) {
        const hit = list.find((entry) => entry.ti === ti && entry.hi === item.hi);
        if (hit) {
          next = hit;
          break;
        }
        ti += dir;
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      onChoose(item.id);
      return;
    } else return;
    event.preventDefault();
    if (!next) return;
    arrowed.current = true;
    onFocus(next.id);
  }

  return (
    <div className="bench-block">
      <div className="day-row">
        <button
          type="button"
          className="icon-btn"
          aria-label="Hari Sebelumnya"
          data-tip="Hari Sebelumnya"
          disabled={day === START}
          onClick={() => onStep(-1)}
        >
          <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <p className="day-words">
          {dateWords(day)}
          {status === 'loading' ? <span className="busy-arc" aria-hidden="true" /> : null}
        </p>
        <button
          type="button"
          className="icon-btn"
          aria-label="Hari Berikutnya"
          data-tip="Hari Berikutnya"
          disabled={day === END}
          onClick={() => onStep(1)}
        >
          <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      {status === 'error' ? (
        <button
          type="button"
          className="icon-btn"
          aria-label="Muat Ulang"
          data-tip="Muat Ulang"
          onClick={onReload}
        >
          <RotateCw size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      ) : null}
      <div key={day} className="bench" role="grid" data-day={day} onBlur={onBlur}>
        <div role="row" className="bench-row">
          <span />
          {HOURS.map((hour) => (
            <span key={hour} role="columnheader" className="hour">{hour}</span>
          ))}
        </div>
        {TECHS.map((tech) => (
          <TechRow
            key={tech.nama}
            tech={tech}
            list={list}
            selected={selected}
            tabId={tabId}
            buttonRefs={buttonRefs}
            onChoose={onChoose}
            onKey={onKey}
          />
        ))}
      </div>
      {status === 'ready' && list.length === 0 ? <Cue id="empty-day">Tidak Ada Jam Kosong Hari Ini.</Cue> : null}
    </div>
  );
}

function TechRow({ tech, list, selected, tabId, buttonRefs, onChoose, onKey }) {
  return (
    <div role="row" className="bench-row">
      <div role="rowheader" className="tech" title={tech.nama}>
        <span className="tech-name">{tech.nama}</span>
        <span className="tech-field">{tech.bidang}</span>
      </div>
      {HOURS.map((hour) => {
        const item = list.find((entry) => entry.nama === tech.nama && entry.hour === hour);
        if (!item) return <div key={hour} role="gridcell" className="slot-blank" aria-hidden="true" />;
        const on = item.id === selected;
        return (
          <div key={hour} role="gridcell">
            <button
              type="button"
              className={on ? 'slot-btn is-on' : 'slot-btn'}
              aria-label={item.hour + ' ' + item.nama + ' ' + (on ? 'dipilih' : 'tersedia')}
              aria-pressed={on}
              tabIndex={item.id === tabId ? 0 : -1}
              ref={(node) => {
                if (node) buttonRefs.current.set(item.id, node);
                else buttonRefs.current.delete(item.id);
              }}
              onClick={() => onChoose(item.id)}
              onKeyDown={(event) => onKey(event, item)}
            />
          </div>
        );
      })}
    </div>
  );
}
