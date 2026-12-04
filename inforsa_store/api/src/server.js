const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');
const express = require('express');
const { Pool } = require('pg');

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const NAMA_ERROR = 'Nama wajib diisi.';
const PHONE_ERROR = 'Nomor tidak valid. Contoh: 081234567890.';
const LAYANAN_ERROR = 'Pilih salah satu layanan dari daftar.';
const JUMLAH_ERROR = 'Jumlah minimal 1.';
const JADWAL_ERROR = 'Pilih jadwal teknisi terlebih dahulu.';
const SLOT_TAKEN = 'Slot sudah dipesan. Pilih slot lain.';
const WEEKDAYS = [null, 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

app.use(express.json());

function storeName(value) {
  return value.trim().split(/\s+/).map((word) => word.charAt(0).toLocaleUpperCase('id-ID') + word.slice(1)).join(' ');
}

function normalizePhone(value) {
  let text = value.trim();
  if (text.startsWith('+')) text = text.slice(1);
  text = text.replace(/\D/g, '');
  if (text.startsWith('62')) text = '0' + text.slice(2);
  return text;
}

function jumlahOf(value) {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
  return 0;
}

function dateLine(iso, jam, teknisi) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = WEEKDAYS[date.getUTCDay()];
  const words = (weekday ? weekday + ', ' : '') + day + ' ' + MONTHS[month - 1];
  return words + ' · ' + jam + ' · ' + teknisi;
}

function kalimatFor(nama, layanan, jumlah, line) {
  let text = nama + ', Pesanan ' + layanan + ' Sebanyak ' + jumlah + ' Sudah Tercatat dan Sedang Diproses.';
  if (line) text += ' Jadwal: ' + line + '.';
  return text;
}

async function rollback(client) {
  try {
    await client.query('ROLLBACK');
  } catch {
    // The transaction may already be closed.
  }
}

app.get('/api/layanan', async (req, res) => {
  const jenis = req.query.jenis;
  if (jenis !== 'Servis' && jenis !== 'Konveksi') {
    res.status(404).json({ error: 'not found' });
    return;
  }
  try {
    const { rows } = await pool.query(
      `SELECT id_layanan, kode_layanan, nama_layanan, jenis_layanan,
              kategori_perangkat, harga_rp, butuh_jadwal
       FROM layanan
       WHERE jenis_layanan = $1
       ORDER BY id_layanan`,
      [jenis],
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'not found' });
  }
});

function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

app.get('/api/slot', async (req, res) => {
  if (!isIsoDate(req.query.tanggal)) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  try {
    const { rows } = await pool.query(
      `SELECT s.id_slot,
              to_char(s.jam_mulai, 'HH24:MI') AS jam_mulai,
              s.id_teknisi, t.nama_teknisi, t.bidang
       FROM slot_jadwal s
       JOIN teknisi t ON t.id_teknisi = s.id_teknisi
       WHERE s.tanggal = $1
         AND s.status_slot = 'Tersedia'
       ORDER BY s.id_teknisi, s.jam_mulai`,
      [req.query.tanggal],
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'not found' });
  }
});

app.post('/api/pesanan', async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ error: NAMA_ERROR });
    return;
  }
  if (typeof body.nama_customer !== 'string' || body.nama_customer.trim().length < 2 || body.nama_customer.trim().length > 60) {
    res.status(400).json({ error: NAMA_ERROR });
    return;
  }
  const phone = typeof body.no_telepon === 'string' ? normalizePhone(body.no_telepon) : '';
  if (!/^08\d{8,11}$/.test(phone)) {
    res.status(400).json({ error: PHONE_ERROR });
    return;
  }
  if (typeof body.id_layanan !== 'string' || body.id_layanan === '') {
    res.status(400).json({ error: LAYANAN_ERROR });
    return;
  }

  const nama = storeName(body.nama_customer);
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT nama_layanan, jenis_layanan, kategori_perangkat, harga_rp
       FROM layanan WHERE id_layanan = $1`,
      [body.id_layanan],
    );
    const layanan = found.rows[0];
    if (!layanan) {
      await rollback(client);
      res.status(400).json({ error: LAYANAN_ERROR });
      return;
    }

    const servis = layanan.jenis_layanan === 'Servis';
    const jumlah = servis ? 1 : jumlahOf(body.jumlah);
    const total = Number(layanan.harga_rp) * jumlah;
    if (!servis && (jumlah < 1 || !Number.isSafeInteger(total) || total > 2147483647)) {
      await rollback(client);
      res.status(400).json({ error: JUMLAH_ERROR });
      return;
    }

    let line = null;
    if (servis) {
      if (typeof body.id_slot !== 'string' || body.id_slot === '') {
        await rollback(client);
        res.status(400).json({ error: JADWAL_ERROR });
        return;
      }
      const locked = await client.query(
        `SELECT s.status_slot,
                to_char(s.tanggal, 'YYYY-MM-DD') AS tanggal,
                to_char(s.jam_mulai, 'HH24:MI') AS jam_mulai,
                t.nama_teknisi
         FROM slot_jadwal s
         JOIN teknisi t ON t.id_teknisi = s.id_teknisi
         WHERE s.id_slot = $1
         FOR UPDATE OF s`,
        [body.id_slot],
      );
      const slot = locked.rows[0];
      if (!slot || slot.status_slot !== 'Tersedia') {
        await rollback(client);
        res.status(409).json({ error: SLOT_TAKEN });
        return;
      }
      line = dateLine(slot.tanggal, slot.jam_mulai, slot.nama_teknisi);
    }

    const clock = await client.query(
      `SELECT to_char(local_ts, 'YYMMDD') AS yymmdd,
              to_char(local_ts::date, 'YYYY-MM-DD') AS tanggal
       FROM (SELECT timezone('Asia/Makassar', clock_timestamp()) AS local_ts) AS clock`,
    );
    const yymmdd = clock.rows[0].yymmdd;
    const tanggal = clock.rows[0].tanggal;
    const kalimat = kalimatFor(nama, layanan.nama_layanan, jumlah, line);
    let kode = '';
    let inserted = false;
    // ponytail: eight retries on a primary-key clash. A sequence if one day passes 999.
    for (let attempt = 0; attempt < 8 && !inserted; attempt += 1) {
      const max = await client.query(
        `SELECT MAX(substring(kode_pesanan from '[0-9]+$')::integer) AS n
         FROM pesanan
         WHERE kode_pesanan LIKE $1`,
        ['INF-' + yymmdd + '-%'],
      );
      const next = Number(max.rows[0].n || 0) + 1;
      kode = 'INF-' + yymmdd + '-' + String(next).padStart(3, '0');
      try {
        await client.query('SAVEPOINT pesanan_insert');
        await client.query(
          `INSERT INTO pesanan (
             kode_pesanan, tanggal_pesan, nama_customer, no_telepon, id_layanan,
             perangkat, id_slot, jumlah, total_harga_rp, status, kalimat
           ) VALUES ($1, $2::date, $3, $4, $5, $6, $7, $8, $9, 'Menunggu', $10)`,
          [
            kode,
            tanggal,
            nama,
            phone,
            body.id_layanan,
            layanan.kategori_perangkat,
            servis ? body.id_slot : null,
            jumlah,
            total,
            kalimat,
          ],
        );
        await client.query('RELEASE SAVEPOINT pesanan_insert');
        inserted = true;
      } catch (error) {
        await client.query('ROLLBACK TO SAVEPOINT pesanan_insert');
        if (error.code === '23505' && error.constraint === 'pesanan_pkey') continue;
        if (error.code === '23505') {
          await rollback(client);
          res.status(409).json({ error: SLOT_TAKEN });
          return;
        }
        throw error;
      }
    }
    if (!inserted) {
      await rollback(client);
      res.status(500).json({ error: 'not found' });
      return;
    }
    if (servis) {
      const updated = await client.query(
        `UPDATE slot_jadwal SET status_slot = 'Dipesan' WHERE id_slot = $1 AND status_slot = 'Tersedia'`,
        [body.id_slot],
      );
      if (updated.rowCount !== 1) {
        await rollback(client);
        res.status(409).json({ error: SLOT_TAKEN });
        return;
      }
    }
    await client.query('COMMIT');
    res.status(201).json({
      kode,
      tanggal_pesan: tanggal,
      nama_customer: nama,
      nama_layanan: layanan.nama_layanan,
      jenis_layanan: layanan.jenis_layanan,
      perangkat: layanan.kategori_perangkat,
      jumlah,
      slot: line,
      total_harga_rp: total,
      status: 'Menunggu',
      kalimat,
    });
  } catch {
    if (client) await rollback(client);
    if (!res.headersSent) res.status(500).json({ error: 'not found' });
  } finally {
    client?.release();
  }
});

const SESSION_MS = 12 * 60 * 60 * 1000;
// ponytail: sessions live in this process Map. A restart logs the admin out.
const sessions = new Map();
const WRONG_PAIR = 'Nama pengguna atau kata sandi salah.';

function cookieSid(req) {
  const header = req.headers.cookie;
  if (!header) return '';
  const parts = header.split(';');
  for (let i = 0; i < parts.length; i++) {
    const cut = parts[i].indexOf('=');
    if (cut === -1) continue;
    if (parts[i].slice(0, cut).trim() !== 'sid') continue;
    try {
      return decodeURIComponent(parts[i].slice(cut + 1).trim());
    } catch {
      return '';
    }
  }
  return '';
}

function sessionLive(req) {
  const sid = cookieSid(req);
  const until = sid ? sessions.get(sid) : 0;
  if (!until || until <= Date.now()) {
    if (sid) sessions.delete(sid);
    return false;
  }
  return true;
}

function passwordMatches(stored, password) {
  const parts = typeof stored === 'string' ? stored.split(':') : [];
  const shaped = parts.length === 3
    && parts[0] === 'scrypt'
    && /^[0-9a-f]{32}$/i.test(parts[1])
    && /^[0-9a-f]{128}$/i.test(parts[2]);
  const salt = shaped ? Buffer.from(parts[1], 'hex') : Buffer.alloc(16);
  const expect = shaped ? Buffer.from(parts[2], 'hex') : Buffer.alloc(64);
  const got = scryptSync(String(password), salt, 64);
  return shaped && timingSafeEqual(got, expect);
}

function openSession(res) {
  const sid = randomBytes(32).toString('hex');
  sessions.set(sid, Date.now() + SESSION_MS);
  res.cookie('sid', sid, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: SESSION_MS,
  });
}

app.get('/api/admin/masuk', (req, res) => {
  if (!sessionLive(req)) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  res.status(200).json({});
});

app.post('/api/admin/masuk', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const username = typeof body.username === 'string' ? body.username : '';
  const password = typeof body.password === 'string' ? body.password : '';
  let stored = '';
  try {
    const found = await pool.query(
      'SELECT password_hash FROM admin WHERE username = $1',
      [username],
    );
    stored = found.rows[0] ? found.rows[0].password_hash : '';
  } catch {
    if (!res.headersSent) res.status(500).json({ error: 'not found' });
    return;
  }
  if (!passwordMatches(stored, password)) {
    res.status(401).json({ error: WRONG_PAIR });
    return;
  }
  openSession(res);
  res.status(200).json({});
});

const ORDER_FROM = `SELECT p.kode_pesanan AS kode,
            p.nama_customer,
            l.nama_layanan,
            l.jenis_layanan,
            l.kategori_perangkat,
            CASE WHEN p.id_slot IS NULL THEN NULL
                 ELSE to_char(s.jam_mulai, 'HH24:MI') END AS jam_mulai,
            t.nama_teknisi,
            p.status,
            p.jumlah,
            p.id_slot,
            p.kalimat,
            to_char(COALESCE(s.tanggal, p.tanggal_pesan), 'YYYY-MM-DD') AS hari
     FROM pesanan p
     JOIN layanan l ON l.id_layanan = p.id_layanan
     LEFT JOIN slot_jadwal s ON s.id_slot = p.id_slot
     LEFT JOIN teknisi t ON t.id_teknisi = s.id_teknisi`;

const STATUS_WORDS = ['Menunggu', 'Dikonfirmasi', 'Selesai', 'Ditolak'];
const SLOT_TAKEN_ADMIN = 'Slot Sudah Diambil.';

// ponytail: one array; the browser groups it. Filter and summary do not get a route.
app.get('/api/admin/pesanan', async (req, res) => {
  if (!sessionLive(req)) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  try {
    const { rows } = await pool.query(`${ORDER_FROM} ORDER BY p.kode_pesanan`);
    res.json(rows);
  } catch {
    if (!res.headersSent) res.status(500).json({ error: 'not found' });
  }
});

app.patch('/api/admin/pesanan/:kode', async (req, res) => {
  if (!sessionLive(req)) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  const status = req.body && typeof req.body.status === 'string' ? req.body.status : '';
  if (!STATUS_WORDS.includes(status)) {
    res.status(400).json({ error: 'bad status' });
    return;
  }
  const kode = req.params.kode;
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    const found = await client.query(
      'SELECT status, id_slot FROM pesanan WHERE kode_pesanan = $1 FOR UPDATE',
      [kode],
    );
    const order = found.rows[0];
    if (!order) {
      await rollback(client);
      res.status(404).json({ error: 'not found' });
      return;
    }
    if (order.status !== status) {
      if (status === 'Ditolak') {
        if (order.id_slot) {
          await client.query('SELECT id_slot FROM slot_jadwal WHERE id_slot = $1 FOR UPDATE', [order.id_slot]);
        }
        await client.query('UPDATE pesanan SET status = $2 WHERE kode_pesanan = $1', [kode, status]);
        if (order.id_slot) {
          await client.query(
            `UPDATE slot_jadwal SET status_slot = 'Tersedia' WHERE id_slot = $1`,
            [order.id_slot],
          );
        }
      } else if (order.status === 'Ditolak' && order.id_slot) {
        const locked = await client.query(
          'SELECT status_slot FROM slot_jadwal WHERE id_slot = $1 FOR UPDATE',
          [order.id_slot],
        );
        if (!locked.rows[0] || locked.rows[0].status_slot !== 'Tersedia') {
          await rollback(client);
          res.status(409).json({ error: SLOT_TAKEN_ADMIN });
          return;
        }
        const taken = await client.query(
          `UPDATE slot_jadwal SET status_slot = 'Dipesan' WHERE id_slot = $1 AND status_slot = 'Tersedia'`,
          [order.id_slot],
        );
        if (taken.rowCount !== 1) {
          await rollback(client);
          res.status(409).json({ error: SLOT_TAKEN_ADMIN });
          return;
        }
        await client.query('UPDATE pesanan SET status = $2 WHERE kode_pesanan = $1', [kode, status]);
      } else {
        await client.query('UPDATE pesanan SET status = $2 WHERE kode_pesanan = $1', [kode, status]);
      }
    }
    const { rows } = await client.query(`${ORDER_FROM} WHERE p.kode_pesanan = $1`, [kode]);
    if (!rows[0]) {
      await rollback(client);
      res.status(404).json({ error: 'not found' });
      return;
    }
    await client.query('COMMIT');
    res.json(rows[0]);
  } catch (error) {
    if (client) await rollback(client);
    if (res.headersSent) return;
    if (error && error.code === '23505' && error.constraint === 'uq_slot_aktif') {
      res.status(409).json({ error: SLOT_TAKEN_ADMIN });
      return;
    }
    res.status(500).json({ error: 'not found' });
  } finally {
    client?.release();
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'not found' });
});

app.listen(3001, '127.0.0.1');
