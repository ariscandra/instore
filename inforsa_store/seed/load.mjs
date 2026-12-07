import { randomBytes, scryptSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, '../api/package.json'));
const { Client } = require('pg');

const databaseUrl = process.env.DATABASE_URL;
const adminPassword = process.env.ADMIN_PASSWORD;
if (!databaseUrl || !adminPassword) {
  console.error('DATABASE_URL and ADMIN_PASSWORD must be set');
  process.exit(1);
}

const csvDir = join(here, '../../active_docs/data_dummy');

function parseCsv(text) {
  // ponytail: quoted fields, no csv package
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let i = 0;
  let quoted = false;
  while (i < text.length) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
        i += 1;
        continue;
      }
      field += c;
      i += 1;
      continue;
    }
    if (c === '"') {
      quoted = true;
      i += 1;
      continue;
    }
    if (c === ',') {
      row.push(field);
      field = '';
      i += 1;
      continue;
    }
    if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      if (row.some((cell) => cell.length)) rows.push(row);
      row = [];
      field = '';
      i += 1;
      continue;
    }
    field += c;
    i += 1;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function readCsv(file, expected) {
  const rows = parseCsv(readFileSync(join(csvDir, file), 'utf8'));
  const header = rows[0];
  if (!header || header.join('\0') !== expected.join('\0')) {
    throw new Error(`${file} header does not match`);
  }
  return rows.slice(1).map((cells) => {
    if (cells.length !== header.length) throw new Error(`${file} has a row with the wrong width`);
    return Object.fromEntries(header.map((name, index) => [name, cells[index]]));
  });
}

function integer(value) {
  if (!/^\d+$/.test(value)) throw new Error('expected an integer');
  return Number(value);
}

function butuhJadwal(value) {
  if (value === 'Ya') return true;
  if (value === 'Tidak') return false;
  throw new Error('butuh_jadwal must be Ya or Tidak');
}

function statements(sql) {
  return sql.split(';').map((part) => part.trim()).filter((part) => part.length > 0);
}

const layanan = readCsv('layanan.csv', [
  'id_layanan', 'kode_layanan', 'nama_layanan', 'jenis_layanan',
  'kategori_perangkat', 'harga_rp', 'butuh_jadwal', 'sumber_harga',
]);
const teknisi = readCsv('teknisi.csv', ['id_teknisi', 'nama_teknisi', 'bidang']);
const slotJadwal = readCsv('slot_jadwal.csv', [
  'id_slot', 'tanggal', 'jam_mulai', 'id_teknisi', 'status_slot',
]);
const pesanan = readCsv('pesanan.csv', [
  'kode_pesanan', 'tanggal_pesan', 'nama_customer', 'no_telepon',
  'jenis_layanan', 'id_layanan', 'nama_layanan', 'perangkat',
  'id_slot', 'jumlah', 'total_harga_rp', 'status',
]);

const salt = randomBytes(16);
const passwordHash = `scrypt:${salt.toString('hex')}:${scryptSync(adminPassword, salt, 64).toString('hex')}`;

function maintenanceUrl(connectionString) {
  const url = new URL(connectionString);
  const name = decodeURIComponent(url.pathname.replace(/^\/+|\/+$/g, ''));
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    throw new Error('database name is not a simple identifier');
  }
  url.pathname = '/postgres';
  return { name, connectionString: url.toString() };
}

async function open() {
  const client = new Client({ connectionString: databaseUrl, connectionTimeoutMillis: 4000 });
  try {
    await client.connect();
    return client;
  } catch (error) {
    try {
      await client.end();
    } catch {
      // connect() failed before a session existed
    }
    if (error.code !== '3D000') throw error;
  }
  const maintenance = maintenanceUrl(databaseUrl);
  const admin = new Client({
    connectionString: maintenance.connectionString,
    connectionTimeoutMillis: 4000,
  });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${maintenance.name}`);
  await admin.end();
  const again = new Client({ connectionString: databaseUrl, connectionTimeoutMillis: 4000 });
  await again.connect();
  return again;
}

try {
  const client = await open();
  try {
    await client.query('BEGIN');
    for (const statement of statements(readFileSync(join(here, 'schema.sql'), 'utf8'))) {
      await client.query(statement);
    }
    for (const row of layanan) {
      await client.query(
        `INSERT INTO layanan (
          id_layanan, kode_layanan, nama_layanan, jenis_layanan,
          kategori_perangkat, harga_rp, butuh_jadwal
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          row.id_layanan, row.kode_layanan, row.nama_layanan, row.jenis_layanan,
          row.kategori_perangkat, integer(row.harga_rp), butuhJadwal(row.butuh_jadwal),
        ],
      );
    }
    for (const row of teknisi) {
      await client.query(
        'INSERT INTO teknisi (id_teknisi, nama_teknisi, bidang) VALUES ($1, $2, $3)',
        [row.id_teknisi, row.nama_teknisi, row.bidang],
      );
    }
    for (const row of slotJadwal) {
      await client.query(
        `INSERT INTO slot_jadwal (id_slot, tanggal, jam_mulai, id_teknisi, status_slot)
         VALUES ($1, $2::date, $3::time, $4, $5)`,
        [row.id_slot, row.tanggal, row.jam_mulai, row.id_teknisi, row.status_slot],
      );
    }
    for (const row of pesanan) {
      await client.query(
        `INSERT INTO pesanan (
          kode_pesanan, tanggal_pesan, nama_customer, no_telepon, id_layanan,
          perangkat, id_slot, jumlah, total_harga_rp, status
        ) VALUES ($1, $2::date, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          row.kode_pesanan, row.tanggal_pesan, row.nama_customer, row.no_telepon,
          row.id_layanan, row.perangkat, row.id_slot === '' ? null : row.id_slot,
          integer(row.jumlah), integer(row.total_harga_rp),
          row.status === 'Menunggu'
            ? 'Menunggu Konfirmasi'
            : row.status === 'Dikonfirmasi'
              ? 'Diproses'
              : row.status,
        ],
      );
    }
    await client.query(
      'INSERT INTO admin (username, password_hash) VALUES ($1, $2)',
      ['admin', passwordHash],
    );
    await client.query('COMMIT');
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // The connection may already be closed.
    }
    throw error;
  } finally {
    await client.end();
  }
} catch (error) {
  const message = String(error.message || error).replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted]');
  console.error(error.code || '', message);
  process.exit(1);
}
