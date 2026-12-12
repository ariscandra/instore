const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dns = require('dns').promises;
const pool = require('./db');
require('dotenv').config();

let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch {
  nodemailer = null;
}

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'inforsa-store-development-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

const UPLOAD_ROOT = path.join(__dirname, 'uploads');
const UPLOAD_DESAIN_DIR = path.join(UPLOAD_ROOT, 'desain');
const UPLOAD_TESTIMONI_DIR = path.join(UPLOAD_ROOT, 'testimoni');
const UPLOAD_QRIS_DIR = path.join(UPLOAD_ROOT, 'qris');
const UPLOAD_BUKTI_DIR = path.join(UPLOAD_ROOT, 'bukti');
const MAX_DESAIN_BYTES = 15 * 1024 * 1024;
const MAX_TESTIMONI_BYTES = 5 * 1024 * 1024;
const MAX_BUKTI_BYTES = 5 * 1024 * 1024;
const QRIS_PLACEHOLDER_PATH = path.join(UPLOAD_QRIS_DIR, 'qris-placeholder.svg');
const QRIS_PLACEHOLDER_URL = '/uploads/qris/qris-placeholder.svg';
const ALLOWED_DESAIN_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
]);
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MIME_EXTENSION = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['application/pdf', '.pdf'],
  ['application/zip', '.zip'],
  ['application/x-zip-compressed', '.zip'],
]);

function uploadExtension(file) {
  return MIME_EXTENSION.get(String(file?.mimetype ?? '').toLowerCase()) || '';
}
const QRIS_PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 720 720" role="img" aria-label="Placeholder QRIS INFORSA STORE">
  <rect width="720" height="720" fill="#FAFAF8"/>
  <rect x="48" y="48" width="624" height="624" rx="24" fill="none" stroke="#0c0a08" stroke-opacity="0.12" stroke-width="2"/>
  <rect x="92" y="92" width="536" height="340" rx="16" fill="#F4F2EF" stroke="#0c0a08" stroke-opacity="0.12"/>
  <text x="360" y="250" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="600" fill="#0c0a08">QRIS belum diunggah</text>
  <text x="360" y="300" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#5f5f5f">Admin INFORSA STORE belum mengganti gambar ini.</text>
  <text x="360" y="342" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#5f5f5f">Hubungi Admin untuk memperoleh QRIS resmi.</text>
  <text x="360" y="540" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#0c0a08">INFORSA STORE</text>
  <text x="360" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#5f5f5f">Placeholder, bukan kode pembayaran aktif</text>
</svg>
`;
const SIZE_KEYS = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'XXXXL'];
const MAX_ORDER_QTY = 2000;
const JUMBO_SURCHARGE_STEP = 10000;
const SESI_KEDATANGAN = ['Pagi', 'Siang', 'Sore'];
const BAHAN_ALIASES = new Map([
  ['american drill', 'American Drill'],
  ['japan drill', 'Japanese Drill'],
  ['japanese drill', 'Japanese Drill'],
]);
const PDH_BASE_PRICE = {
  'American Drill': 135000,
  'Japanese Drill': 150000,
};

fs.mkdirSync(UPLOAD_DESAIN_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_TESTIMONI_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_QRIS_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_BUKTI_DIR, { recursive: true });
if (!fs.existsSync(QRIS_PLACEHOLDER_PATH)) {
  fs.writeFileSync(QRIS_PLACEHOLDER_PATH, QRIS_PLACEHOLDER_SVG, 'utf8');
}

const uploadDesain = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DESAIN_DIR),
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${crypto.randomUUID()}${uploadExtension(file)}`);
    },
  }),
  limits: { fileSize: MAX_DESAIN_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_DESAIN_MIME.has(String(file.mimetype).toLowerCase())) {
      const error = new Error(
        'Format file desain tidak didukung. Gunakan PNG, JPG, JPEG, WEBP, PDF, atau ZIP.',
      );
      error.status = 400;
      return cb(error);
    }
    return cb(null, true);
  },
});

const uploadTestimoni = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_TESTIMONI_DIR),
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${crypto.randomUUID()}${uploadExtension(file)}`);
    },
  }),
  limits: { fileSize: MAX_TESTIMONI_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(String(file.mimetype).toLowerCase())) {
      const error = new Error('Format foto tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.');
      error.status = 400;
      return cb(error);
    }
    return cb(null, true);
  },
});

function createImageUpload(dir, maxBytes, label) {
  return multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, dir),
      filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${crypto.randomUUID()}${uploadExtension(file)}`);
      },
    }),
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter: (req, file, cb) => {
      if (!ALLOWED_IMAGE_MIME.has(String(file.mimetype).toLowerCase())) {
        const error = new Error(
          `Format ${label} tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.`,
        );
        error.status = 400;
        return cb(error);
      }
      return cb(null, true);
    },
  });
}

const uploadQris = createImageUpload(UPLOAD_QRIS_DIR, MAX_BUKTI_BYTES, 'gambar QRIS');
const uploadBukti = createImageUpload(UPLOAD_BUKTI_DIR, MAX_BUKTI_BYTES, 'bukti pembayaran');

app.use('/uploads', express.static(UPLOAD_ROOT));

function createRateLimiter({ windowMs, max, message, standardHeaders = true, legacyHeaders = false }) {
  const buckets = new Map();

  return function rateLimit(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;

    if (buckets.size > 5000) {
      for (const [bucketKey, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(bucketKey);
      }
    }

    if (standardHeaders) {
      res.setHeader('RateLimit-Limit', String(max));
      res.setHeader('RateLimit-Remaining', String(Math.max(0, max - bucket.count)));
      res.setHeader('RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));
    }

    if (bucket.count > max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfter));
      return sendError(res, 429, message);
    }

    return next();
  };
}

const loginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.',
});
const orderRateLimit = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 8,
  message: 'Terlalu banyak pesanan dari alamat ini. Coba lagi dalam 10 menit.',
});
const uploadRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Terlalu banyak unggahan bukti pembayaran. Coba lagi dalam 15 menit.',
});

let schemaPromise = null;
function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = pool
      .query(`
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan TEXT;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS daftar_layanan JSONB;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS tanggal_rencana DATE;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS sesi_kedatangan VARCHAR(20);
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_waktu TEXT;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS jadwal_konfirmasi TEXT;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS bahan VARCHAR(40);
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS email_pelanggan VARCHAR(120);
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS estimasi_hari INTEGER;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_konfirmasi TEXT;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS harga_final_rp INTEGER;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS nominal_dp NUMERIC;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS jumlah_dibayar NUMERIC;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS bukti_dp_url TEXT;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_pembayaran TEXT;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS waktu_upload_dp TIMESTAMPTZ;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS dp_terverifikasi BOOLEAN NOT NULL DEFAULT FALSE;
        ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS alasan_tolak_dp TEXT;
        ALTER TABLE pesanan ALTER COLUMN nama_customer TYPE VARCHAR(100);

        ALTER TABLE pesanan DROP CONSTRAINT IF EXISTS pesanan_status_check;
        ALTER TABLE pesanan ALTER COLUMN status TYPE VARCHAR(30);
        ALTER TABLE pesanan ALTER COLUMN status SET DEFAULT 'Menunggu Konfirmasi';

        UPDATE pesanan SET status = 'Menunggu Konfirmasi' WHERE status = 'Menunggu';
        UPDATE pesanan SET status = 'Diproses' WHERE status = 'Dikonfirmasi';
        UPDATE pesanan SET status = 'Menunggu Konfirmasi' WHERE status IS NULL OR status = '';

        ALTER TABLE pesanan
          ADD CONSTRAINT pesanan_status_check
          CHECK (status IN ('Menunggu Konfirmasi', 'Menunggu Pembayaran DP', 'Diproses', 'Selesai', 'Ditolak'));

        CREATE TABLE IF NOT EXISTS pengaturan_toko (
          id_pengaturan VARCHAR(20) PRIMARY KEY DEFAULT 'utama',
          qris_url TEXT,
          nama_merchant VARCHAR(120) NOT NULL DEFAULT 'INFORSA STORE',
          rekening_alternatif TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        INSERT INTO pengaturan_toko (id_pengaturan)
        VALUES ('utama')
        ON CONFLICT (id_pengaturan) DO NOTHING;

        ALTER TABLE admin ADD COLUMN IF NOT EXISTS nama VARCHAR(80);

        UPDATE layanan SET harga_rp = 20000, harga_mulai = FALSE, butuh_ukuran = FALSE
          WHERE id_layanan = 'L13';
        UPDATE layanan SET harga_rp = 135000, harga_mulai = FALSE, butuh_ukuran = TRUE
          WHERE id_layanan = 'L14';

        CREATE TABLE IF NOT EXISTS dokumentasi_testimoni (
          id SERIAL PRIMARY KEY,
          kode_pesanan VARCHAR(24),
          judul VARCHAR(120) NOT NULL,
          bidang VARCHAR(20) NOT NULL CHECK (bidang IN ('Servis', 'Konveksi')),
          kutipan TEXT NOT NULL,
          foto_url TEXT,
          tanggal_selesai DATE,
          dibuat_oleh VARCHAR(20) NOT NULL DEFAULT 'admin',
          status VARCHAR(20) NOT NULL DEFAULT 'pending',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        ALTER TABLE dokumentasi_testimoni ADD COLUMN IF NOT EXISTS kode_pesanan VARCHAR(24);
        ALTER TABLE dokumentasi_testimoni ADD COLUMN IF NOT EXISTS dibuat_oleh VARCHAR(20) NOT NULL DEFAULT 'admin';
        ALTER TABLE dokumentasi_testimoni ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'approved';
        ALTER TABLE dokumentasi_testimoni ALTER COLUMN status SET DEFAULT 'pending';

        CREATE TABLE IF NOT EXISTS ulasan_pelanggan (
          id SERIAL PRIMARY KEY,
          kode_pesanan VARCHAR(24),
          nama_pelanggan VARCHAR(80) NOT NULL,
          layanan VARCHAR(120) NOT NULL,
          isi_ulasan TEXT NOT NULL,
          tampil BOOLEAN NOT NULL DEFAULT TRUE,
          status VARCHAR(20) NOT NULL DEFAULT 'pending',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        ALTER TABLE ulasan_pelanggan ADD COLUMN IF NOT EXISTS kode_pesanan VARCHAR(24);
        ALTER TABLE ulasan_pelanggan ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'approved';
        ALTER TABLE ulasan_pelanggan ALTER COLUMN status SET DEFAULT 'pending';
        ALTER TABLE ulasan_pelanggan ALTER COLUMN nama_pelanggan TYPE VARCHAR(100);

        CREATE INDEX IF NOT EXISTS idx_dokumentasi_status ON dokumentasi_testimoni (status, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_ulasan_status ON ulasan_pelanggan (status, created_at DESC);

        DO $$
        BEGIN
          BEGIN
            CREATE UNIQUE INDEX IF NOT EXISTS uq_ulasan_kode_pesanan
              ON ulasan_pelanggan (kode_pesanan)
              WHERE kode_pesanan IS NOT NULL;
          EXCEPTION WHEN unique_violation THEN
            RAISE NOTICE 'Indeks unik ulasan dilewati karena ada data duplikat lama.';
          END;
        END $$;
      `)
      .catch((err) => {
        schemaPromise = null;
        throw err;
      });
  }
  return schemaPromise;
}

app.use('/api/v1', async (req, res, next) => {
  try {
    await ensureSchema();
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const ALLOWED_STATUS = [
  'Menunggu Konfirmasi',
  'Menunggu Pembayaran DP',
  'Diproses',
  'Selesai',
  'Ditolak',
];
const STATUS_ALIASES = new Map([
  ['Menunggu', 'Menunggu Konfirmasi'],
  ['Dikonfirmasi', 'Diproses'],
]);
const STATUS_TRANSITIONS = {
  Servis: {
    'Menunggu Konfirmasi': ['Diproses', 'Ditolak'],
    Diproses: ['Selesai'],
  },
  Konveksi: {
    'Menunggu Konfirmasi': ['Menunggu Pembayaran DP', 'Ditolak'],
    'Menunggu Pembayaran DP': ['Diproses'],
    Diproses: ['Selesai'],
  },
};
const ALLOWED_PERANGKAT = ['Handphone', 'Laptop'];
const STAFF_ROLES = ['admin', 'teknisi', 'konveksi'];
const SLOT_TIMES = ['09:00', '10:00', '11:00', '13:00', '15:00', '16:00'];
const WA_CONTACT = process.env.WA_CONTACT || '6281234567890';
const WA_DISPLAY = process.env.WA_DISPLAY || '+62 812-3456-7890';
const WA_URL = `https://wa.me/${WA_CONTACT}`;

const SESI_LABEL = {
  Pagi: 'Pagi · 09.00–12.00 WITA',
  Siang: 'Siang · 13.00–15.30 WITA',
  Sore: 'Sore · 15.30–17.30 WITA',
};

let mailTransport;
function getMailTransport() {
  if (mailTransport !== undefined) return mailTransport;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!nodemailer || !host || !user || !pass) {
    mailTransport = null;
    return mailTransport;
  }
  const port = Number(process.env.SMTP_PORT) || 587;
  mailTransport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return mailTransport;
}

function formatEmailRupiah(value) {
  const digits = String(Math.round(Number(value) || 0));
  return `Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

function buildOrderEmail(order) {
  const isServis = order.jenis_layanan === 'Servis';
  const lines = [
    `Kode Tiket: ${order.kode_pesanan}`,
    `Nama Pelanggan: ${order.nama_customer}`,
    `No. Telepon: ${order.no_telepon}`,
  ];

  if (isServis) {
    const daftar = Array.isArray(order.daftar_layanan) ? order.daftar_layanan : [];
    lines.push(`Tipe Perangkat: ${order.perangkat || '-'}`);
    lines.push('Daftar Jasa Servis:');
    if (daftar.length > 0) {
      for (const item of daftar) {
        lines.push(`- ${item.nama} (${formatEmailRupiah(item.harga)})`);
      }
    } else {
      lines.push(`- ${order.nama_layanan}`);
    }
    lines.push(
      `Tanggal Rencana Datang: ${order.tanggal_rencana || '-'}`,
    );
    lines.push(
      `Sesi Kedatangan: ${SESI_LABEL[order.sesi_kedatangan] || order.sesi_kedatangan || '-'}`,
    );
    if (order.catatan_waktu) lines.push(`Catatan Waktu: ${order.catatan_waktu}`);
  } else {
    lines.push(`Item: ${order.nama_layanan}`);
    lines.push(`Bahan: ${order.bahan || '-'}`);
    let sizes = order.detail_ukuran;
    if (typeof sizes === 'string') {
      try {
        sizes = JSON.parse(sizes);
      } catch {
        sizes = null;
      }
    }
    if (sizes && typeof sizes === 'object') {
      const rincian = Object.entries(sizes)
        .filter(([, jumlah]) => Number(jumlah) > 0)
        .map(([ukuran, jumlah]) => `${ukuran} ${jumlah}`)
        .join(' · ');
      lines.push(`Rincian Ukuran: ${rincian || '-'} (total ${order.jumlah} pcs)`);
    } else {
      lines.push(`Rincian Jumlah: ${order.jumlah} pcs`);
    }
    lines.push(
      `Lampiran Desain: ${order.file_desain ? 'Ada, cek dasbor staf' : 'Belum ada'}`,
    );
  }

  if (order.catatan) lines.push(`Catatan: ${order.catatan}`);
  lines.push(`Total Estimasi: ${formatEmailRupiah(order.total_harga_rp)}`);
  return lines.join('\n');
}

async function sendOrderNotification(order) {
  try {
    const transport = getMailTransport();
    if (!transport) return;
    const isServis = order.jenis_layanan === 'Servis';
    const to = isServis ? process.env.EMAIL_TEKNISI : process.env.EMAIL_KONVEKSI;
    if (!to) return;
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: `[INFORSA STORE] Pesanan ${order.jenis_layanan} baru ${order.kode_pesanan}`,
      text: buildOrderEmail(order),
    });
  } catch (err) {
    console.error('Notifikasi email gagal:', err.message);
  }
}

async function sendCustomerTicketEmail(order) {
  try {
    const transport = getMailTransport();
    if (!transport || !order?.email_pelanggan) return;
    const lines = [
      'Terima kasih, pesanan Anda sudah kami terima.',
      '',
      `Kode Tiket: ${order.kode_pesanan}`,
      `Nama Pemesan: ${order.nama_customer}`,
      `Layanan: ${order.nama_layanan} (${order.jenis_layanan})`,
      `Jumlah: ${order.jumlah} pcs`,
      `Total Estimasi: ${formatEmailRupiah(order.total_harga_rp)}`,
      `Status: ${order.status || 'Menunggu Konfirmasi'}`,
      '',
      'Simpan kode tiket ini. Pantau status pesanan di halaman Cek Status INFORSA STORE.',
    ];
    if (order.tanggal_rencana) {
      lines.push(
        `Rencana Datang: ${order.tanggal_rencana} · ${SESI_LABEL[order.sesi_kedatangan] || order.sesi_kedatangan || '-'}`,
      );
    }
    if (order.jadwal_konfirmasi) lines.push(`Jadwal Terkonfirmasi: ${order.jadwal_konfirmasi}`);
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: order.email_pelanggan,
      subject: `[INFORSA STORE] Kode Tiket ${order.kode_pesanan}`,
      text: lines.join('\n'),
    });
  } catch (err) {
    console.error('Email tiket pelanggan gagal:', err.message);
  }
}

async function sendScheduleNotification(order, jadwal) {
  try {
    const transport = getMailTransport();
    if (!transport) return;
    const isServis = order.jenis_layanan === 'Servis';
    const to = isServis ? process.env.EMAIL_TEKNISI : process.env.EMAIL_KONVEKSI;
    if (!to) return;
    const lines = [
      `Kode Tiket: ${order.kode_pesanan}`,
      `Nama Pelanggan: ${order.nama_customer}`,
      `No. Telepon: ${order.no_telepon}`,
      `Layanan: ${order.nama_layanan} (${order.jenis_layanan})`,
      `Jadwal Terkonfirmasi: ${jadwal}`,
    ];
    if (order.tanggal_rencana) {
      lines.push(
        `Rencana Datang: ${order.tanggal_rencana} · ${SESI_LABEL[order.sesi_kedatangan] || order.sesi_kedatangan || '-'}`,
      );
    }
    if (order.catatan_waktu) lines.push(`Catatan Waktu: ${order.catatan_waktu}`);
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: `[INFORSA STORE] Konfirmasi jadwal ${order.kode_pesanan}`,
      text: lines.join('\n'),
    });
  } catch (err) {
    console.error('Notifikasi email gagal:', err.message);
  }
}

async function getQrisSettings() {
  const result = await pool.query(
    `SELECT qris_url, nama_merchant, rekening_alternatif, updated_at
     FROM pengaturan_toko
     WHERE id_pengaturan = 'utama'`,
  );
  const row = result.rows[0] || {};
  return {
    qris_url: row.qris_url || QRIS_PLACEHOLDER_URL,
    qris_placeholder: !row.qris_url,
    nama_merchant: row.nama_merchant || 'INFORSA STORE',
    rekening_alternatif: row.rekening_alternatif || '',
    updated_at: row.updated_at || null,
  };
}

function ticketUrl(kodePesanan) {
  const appUrl = String(process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
  return `${appUrl}/tiket?kode=${encodeURIComponent(kodePesanan)}`;
}

function nominalDpFrom(total) {
  return Math.ceil((Number(total) || 0) * 0.5);
}

async function sendCustomerConfirmationEmail(order, extraLines = [], subjectSuffix = '') {
  try {
    const transport = getMailTransport();
    if (!transport || !order?.email_pelanggan) return;
    const lines = [
      `Kode Tiket: ${order.kode_pesanan}`,
      `Nama Pemesan: ${order.nama_customer}`,
      `Layanan: ${order.nama_layanan} (${order.jenis_layanan})`,
      `Status: ${order.status}`,
      '',
      ...extraLines,
      '',
      `Buka tiket: ${ticketUrl(order.kode_pesanan)}`,
    ];
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: order.email_pelanggan,
      subject: `[INFORSA STORE] ${subjectSuffix || 'Pesanan dikonfirmasi'} ${order.kode_pesanan}`,
      text: lines.filter((line, index, arr) => line !== '' || arr[index - 1] !== '').join('\n'),
    });
  } catch (err) {
    console.error('Email konfirmasi pelanggan gagal:', err.message);
  }
}

async function sendKonveksiDpEmail(order, qris) {
  const total = Number(order.harga_final_rp ?? order.total_harga_rp) || 0;
  const dp = Number(order.nominal_dp) || nominalDpFrom(total);
  let sizes = order.detail_ukuran;
  if (typeof sizes === 'string') {
    try {
      sizes = JSON.parse(sizes);
    } catch {
      sizes = null;
    }
  }
  const rincian =
    sizes && typeof sizes === 'object'
      ? Object.entries(sizes)
          .filter(([, jumlah]) => Number(jumlah) > 0)
          .map(([ukuran, jumlah]) => `${ukuran} ${jumlah}`)
          .join(' · ')
      : '-';
  const extra = [
    `Item: ${order.nama_layanan}`,
    `Bahan: ${order.bahan || '-'}`,
    `Rincian Ukuran: ${rincian} (total ${order.jumlah} pcs)`,
    `Estimasi Pengerjaan: ± ${order.estimasi_hari || '-'} hari kerja`,
    `Total Harga: ${formatEmailRupiah(total)}`,
    `Nominal DP Minimal 50%: ${formatEmailRupiah(dp)}`,
    '',
    'Pembayaran DP:',
    `1. Buka ${ticketUrl(order.kode_pesanan)}`,
    `2. Pindai QRIS ${qris.nama_merchant} pada halaman tiket.`,
    `3. Unggah foto atau screenshot bukti transfer minimal ${formatEmailRupiah(dp)}.`,
  ];
  if (qris.rekening_alternatif) {
    extra.push(`Rekening alternatif: ${qris.rekening_alternatif}`);
  }

  try {
    const transport = getMailTransport();
    if (!transport || !order?.email_pelanggan) return;
    const attachments = [];
    if (qris.qris_url && qris.qris_url.startsWith('/uploads/')) {
      const localPath = path.join(UPLOAD_ROOT, qris.qris_url.replace(/^\/uploads\//, ''));
      if (fs.existsSync(localPath)) {
        attachments.push({ filename: path.basename(localPath), path: localPath });
      }
    }
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: order.email_pelanggan,
      subject: `[INFORSA STORE] Konfirmasi & DP ${order.kode_pesanan}`,
      text: [
        `Kode Tiket: ${order.kode_pesanan}`,
        `Nama Pemesan: ${order.nama_customer}`,
        `Status: ${order.status}`,
        '',
        ...extra,
      ].join('\n'),
      attachments,
    });
  } catch (err) {
    console.error('Email DP konveksi gagal:', err.message);
  }
}


const PESANAN_SELECT = `
  SELECT
    p.id_pesanan,
    p.kode_pesanan,
    to_char(p.tanggal_pesan, 'YYYY-MM-DD') AS tanggal_pesan,
    p.nama_customer,
    p.no_telepon,
    p.email_pelanggan,
    p.id_layanan,
    p.perangkat,
    p.id_slot,
    p.jumlah,
    p.detail_ukuran,
    p.daftar_layanan,
    p.file_desain,
    p.catatan,
    p.total_harga_rp,
    p.status,
    p.dikonfirmasi_oleh,
    p.alasan_ditolak,
    p.bahan,
    to_char(p.tanggal_rencana, 'YYYY-MM-DD') AS tanggal_rencana,
    p.sesi_kedatangan,
    p.catatan_waktu,
    p.jadwal_konfirmasi,
    p.estimasi_hari,
    p.catatan_konfirmasi,
    p.harga_final_rp,
    p.nominal_dp,
    p.jumlah_dibayar,
    p.bukti_dp_url,
    p.catatan_pembayaran,
    p.waktu_upload_dp,
    p.dp_terverifikasi,
    p.alasan_tolak_dp,
    p.created_at,
    l.kode_layanan,
    l.nama_layanan,
    l.jenis_layanan,
    l.kategori_perangkat,
    l.harga_rp,
    to_char(s.tanggal, 'YYYY-MM-DD') AS slot_tanggal,
    to_char(s.jam_mulai, 'HH24:MI') AS jam_mulai,
    s.status_slot,
    t.nama_teknisi,
    t.bidang
  FROM pesanan p
  JOIN layanan l ON l.id_layanan = p.id_layanan
  LEFT JOIN slot_jadwal s ON s.id_slot = p.id_slot
  LEFT JOIN teknisi t ON t.id_teknisi = s.id_teknisi
`;

const SLOT_SELECT = `
  SELECT
    s.id_slot,
    to_char(s.tanggal, 'YYYY-MM-DD') AS tanggal,
    to_char(s.jam_mulai, 'HH24:MI') AS jam_mulai,
    s.status_slot,
    s.id_teknisi,
    t.nama_teknisi,
    t.bidang
  FROM slot_jadwal s
  JOIN teknisi t ON t.id_teknisi = s.id_teknisi
`;

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

function normalizeNama(value) {
  const name = String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!name) return { error: 'Nama wajib diisi.' };
  if (name.length < 2 || name.length > 100) {
    return { error: 'Nama harus 2 sampai 100 karakter.' };
  }

  const titleCase = name
    .toLocaleLowerCase('id-ID')
    .replace(/(^|[\s'â€™.-])(\p{L})/gu, (_, separator, letter) => separator + letter.toUpperCase());

  return { value: titleCase };
}

function normalizeTelepon(value) {
  let phone = String(value ?? '').trim();
  phone = phone.replace(/[\s().-]/g, '');

  if (phone.startsWith('+62')) phone = `0${phone.slice(3)}`;
  else if (/^62\d+$/.test(phone)) phone = `0${phone.slice(2)}`;

  if (!/^\d+$/.test(phone) || !/^08\d{8,11}$/.test(phone)) {
    return { error: 'Nomor tidak valid. Contoh: 081234567890.' };
  }

  return { value: phone };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const TEMP_EMAIL_KEYWORDS = [
  '10minutemail',
  'dispostable',
  'fakeinbox',
  'getnada',
  'guerrillamail',
  'mailcatch',
  'maildrop',
  'mailinator',
  'mailnesia',
  'mintemail',
  'mohmal',
  'sharklasers',
  'spamgourmet',
  'temp-mail',
  'tempmail',
  'tempr.email',
  'throwawaymail',
  'trashmail',
  'yopmail',
];
const TRUSTED_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'unmul.ac.id',
  'student.unmul.ac.id',
  'ft.unmul.ac.id',
]);
const DOMAIN_CHECK_TIMEOUT_MS = 2500;
const domainCheckCache = new Map();

function normalizeEmail(value) {
  const email = String(value ?? '').trim().toLowerCase();
  if (!email) return { error: 'Email aktif wajib diisi.' };
  if (email.length > 120 || !EMAIL_PATTERN.test(email)) {
    return { error: 'Format email tidak valid. Contoh: nama@gmail.com.' };
  }
  const domain = email.split('@')[1] || '';
  const isTemporary = TEMP_EMAIL_KEYWORDS.some((temp) => domain.includes(temp));
  if (isTemporary) {
    return { error: 'Email sementara tidak diperbolehkan. Gunakan email aktif.' };
  }
  return { value: email, domain };
}

async function hasMxRecord(domain) {
  let timer;
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error('DNS timeout')),
          DOMAIN_CHECK_TIMEOUT_MS,
        );
      }),
    ]);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function domainAcceptsMail(domain) {
  if (TRUSTED_EMAIL_DOMAINS.has(domain)) return true;
  if (domainCheckCache.has(domain)) return domainCheckCache.get(domain);

  const check = (async () => {
    if (await hasMxRecord(domain)) return true;
    try {
      await dns.lookup(domain);
      return true;
    } catch (err) {
      // Jaringan lokal kadang memblokir resolusi. Hanya domain yang benar-benar
      // tidak terdaftar (ENOTFOUND) yang ditolak.
      return err?.code !== 'ENOTFOUND';
    }
  })();

  domainCheckCache.set(domain, check);
  return check;
}

function normalizeJumlah(value) {
  if (typeof value === 'string' && value.trim() !== '' && !/^\d+$/.test(value.trim())) {
    return { error: 'Jumlah minimal 1.' };
  }
  const jumlah = Number(value);
  if (!Number.isInteger(jumlah) || jumlah < 1) {
    return { error: 'Jumlah minimal 1.' };
  }
  if (jumlah > MAX_ORDER_QTY) {
    return { error: `Jumlah maksimal ${MAX_ORDER_QTY} pcs per pesanan.` };
  }
  return { value: jumlah };
}

function normalizeDetailUkuran(value) {
  let parsed = value;
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value);
    } catch {
      return { error: 'Rincian ukuran tidak valid.' };
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { error: 'Rincian ukuran tidak valid.' };
  }

  const sizes = {};
  for (const key of SIZE_KEYS) {
    if (parsed[key] === undefined || parsed[key] === null) continue;
    const raw = String(parsed[key]).trim();
    if (raw === '') continue;
    if (!/^\d+$/.test(raw)) {
      return { error: 'Jumlah per ukuran harus bilangan bulat 0 atau lebih.' };
    }
    const jumlah = Number(raw);
    if (!Number.isInteger(jumlah) || jumlah < 0 || jumlah > 999) {
      return { error: 'Jumlah per ukuran harus antara 0 dan 999.' };
    }
    if (jumlah > 0) sizes[key] = jumlah;
  }

  const total = Object.values(sizes).reduce((sum, jumlah) => sum + jumlah, 0);
  if (total < 1) {
    return { error: 'Isi minimal 1 unit pada rincian ukuran.' };
  }
  if (total > MAX_ORDER_QTY) {
    return { error: `Total kuantitas maksimal ${MAX_ORDER_QTY} pcs per pesanan.` };
  }

  return { value: { sizes, total } };
}

async function getPesananByKode(kodePesanan, executor = pool) {
  const result = await executor.query(`${PESANAN_SELECT} WHERE p.kode_pesanan = $1`, [kodePesanan]);
  return result.rows[0] || null;
}

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return sendError(res, 401, 'Akses staf diperlukan. Silakan login.');

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const result = await pool.query(
      `SELECT a.id_admin, a.username, a.role, a.id_teknisi, t.nama_teknisi
       FROM admin a
       LEFT JOIN teknisi t ON t.id_teknisi = a.id_teknisi
       WHERE a.id_admin = $1`,
      [payload.id_admin],
    );

    if (result.rows.length === 0) {
      return sendError(res, 401, 'Sesi staf tidak valid atau sudah berakhir.');
    }

    req.user = result.rows[0];
    req.admin = req.user;
    return next();
  } catch {
    return sendError(res, 401, 'Sesi staf tidak valid atau sudah berakhir.');
  }
}

async function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const result = await pool.query(
      `SELECT a.id_admin, a.username, a.role, a.id_teknisi, t.nama_teknisi
       FROM admin a
       LEFT JOIN teknisi t ON t.id_teknisi = a.id_teknisi
       WHERE a.id_admin = $1`,
      [payload.id_admin],
    );
    if (result.rows.length > 0) {
      req.user = result.rows[0];
      req.admin = req.user;
    }
  } catch {
    // Endpoint publik tetap berjalan tanpa sesi bila token tidak valid.
  }
  return next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(res, 403, 'Role akun ini tidak memiliki akses ke fitur tersebut.');
    }
    return next();
  };
}

function sanitizeOrderForRole(order, role) {
  if (role === 'admin' || role === 'konveksi') return order;
  const sanitized = { ...order };
  delete sanitized.total_harga_rp;
  delete sanitized.harga_rp;
  delete sanitized.harga_final_rp;
  delete sanitized.nominal_dp;
  delete sanitized.jumlah_dibayar;
  if (Array.isArray(sanitized.daftar_layanan)) {
    sanitized.daftar_layanan = sanitized.daftar_layanan.map((item) => ({
      id: item?.id,
      nama: item?.nama,
    }));
  }
  return sanitized;
}

function resolveOrderScope(role, requested) {
  const kategori = String(requested ?? '').trim().toLowerCase();

  if (role === 'teknisi') {
    if (kategori && !['all', 'servis'].includes(kategori)) {
      return { error: 'Role teknisi hanya dapat membuka pesanan Servis.' };
    }
    return { value: 'servis' };
  }

  if (role === 'konveksi') {
    if (kategori === 'pdh' || kategori === 'lanyard') return { value: kategori };
    return { value: 'konveksi' };
  }

  if (!kategori || kategori === 'all') return { value: 'all' };
  if (['servis', 'pdh', 'lanyard', 'konveksi'].includes(kategori)) {
    return { value: kategori };
  }
  return { error: 'Kategori pesanan tidak dikenal.' };
}

function orderScopeFilter(scope) {
  if (scope === 'servis') return "l.jenis_layanan = 'Servis'";
  if (scope === 'pdh') return "l.id_layanan = 'L14'";
  if (scope === 'lanyard') return "l.id_layanan = 'L13'";
  if (scope === 'konveksi') return "l.jenis_layanan = 'Konveksi'";
  return null;
}

function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Surge ukuran jumbo progresif: S–XL 0, XXL +10rb, XXXL +20rb,
// XXXXL +30rb, dan +10rb untuk setiap tambahan X berikutnya.
function jumboSurcharge(size) {
  const normalized = String(size ?? '').trim().toUpperCase();
  const match = normalized.match(/^(X{2,})L$/);
  if (!match) return 0;
  return (match[1].length - 1) * JUMBO_SURCHARGE_STEP;
}

const LEGACY_MONTH_NUMBER = {
  jan: 1,
  januari: 1,
  feb: 2,
  februari: 2,
  mar: 3,
  maret: 3,
  apr: 4,
  april: 4,
  mei: 5,
  jun: 6,
  juni: 6,
  jul: 7,
  juli: 7,
  agu: 8,
  ags: 8,
  agustus: 8,
  sep: 9,
  september: 9,
  okt: 10,
  oktober: 10,
  nov: 11,
  november: 11,
  des: 12,
  desember: 12,
};

// Terima `YYYY-MM-DD` maupun teks lama seperti "Des 2026"
// (dikonversi ke tanggal 1) agar edit dokumentasi lama tidak gagal.
function normalizeTanggalSelesai(value) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  const raw = String(value).trim();
  if (!raw) return null;
  if (isValidDateString(raw)) return raw;

  const isoPrefix = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoPrefix && isValidDateString(isoPrefix[0])) return isoPrefix[0];

  const monthYear = raw.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYear) {
    const month = LEGACY_MONTH_NUMBER[monthYear[1].toLowerCase()];
    if (month) {
      const candidate = `${monthYear[2]}-${String(month).padStart(2, '0')}-01`;
      if (isValidDateString(candidate)) return candidate;
    }
  }

  const dayMonthYear = raw.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (dayMonthYear) {
    const month = LEGACY_MONTH_NUMBER[dayMonthYear[2].toLowerCase()];
    if (month) {
      const candidate = `${dayMonthYear[3]}-${String(month).padStart(2, '0')}-${String(
        Number(dayMonthYear[1]),
      ).padStart(2, '0')}`;
      if (isValidDateString(candidate)) return candidate;
    }
  }

  return null;
}

const chatRupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const chatDateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Makassar',
});

const CHAT_STOPWORDS = new Set([
  'harga',
  'biaya',
  'tarif',
  'berapa',
  'pricelist',
  'price',
  'layanan',
  'jasa',
  'katalog',
  'servis',
  'service',
  'konveksi',
  'pdh',
  'lanyard',
  'untuk',
  'yang',
  'dari',
  'pada',
  'dengan',
  'atau',
  'dan',
  'apa',
  'saja',
  'adalah',
  'tolong',
  'minta',
  'info',
  'daftar',
  'per',
  'unit',
  'custom',
  'bisa',
  'bagaimana',
  'gimana',
]);

function formatChatRupiah(value) {
  const digits = String(Math.round(Number(value) || 0));
  return `Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

function formatChatDate(value) {
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00+08:00`);
  return Number.isNaN(date.getTime()) ? String(value) : chatDateFormatter.format(date);
}

function chatPriceList(services) {
  return services
    .map((service) => {
      const nominal = Number(service.harga_rp) || 0;
      let price;
      if (nominal === 0) price = 'Gratis';
      else price = `${service.harga_mulai ? 'Mulai dari ' : ''}${formatChatRupiah(nominal)}`;
      return `â€¢ ${service.nama_layanan}: ${price}`;
    })
    .join('\n');
}


function serviceMatchesCategory(service, category) {
  const nama = String(service.nama_layanan || '').toLowerCase();
  const kode = String(service.kode_layanan || '').toLowerCase();
  const jenis = String(service.jenis_layanan || '').toLowerCase();
  const id = String(service.id_layanan || '').toUpperCase();

  if (category === 'Servis') {
    return jenis === 'servis';
  }

  if (category === 'Konveksi') {
    return jenis === 'konveksi';
  }

  if (category === 'PDH') {
    return (
      nama.includes('pdh') ||
      nama.includes('kemeja organisasi') ||
      kode.includes('pdh') ||
      id === 'L14'
    );
  }

  if (category === 'Lanyard') {
    return (
      nama.includes('lanyard') ||
      kode.includes('lny') ||
      id === 'L13'
    );
  }

  return false;
}


function serviceCategoriesFromText(text) {
  const categories = [];
  if (text.includes('pdh')) categories.push('PDH');
  if (text.includes('lanyard')) categories.push('Lanyard');
  if (/\b(servis|service|laptop|handphone|hp)\b/.test(text)) categories.push('Servis');
  if (text.includes('konveksi')) categories.push('Konveksi');
  return [...new Set(categories)];
}

async function buildChatReply(rawMessage) {
  const message = String(rawMessage ?? '').replace(/\s+/g, ' ').trim();
  const base = { wa_url: WA_URL, wa_display: WA_DISPLAY };

  if (!message) {
    return {
      ...base,
      intent: 'empty',
      reply:
        'Tulis pertanyaan tentang layanan, harga, alur pesan, jadwal, ukuran PDH, file desain, atau cek status.',
    };
  }

  if (message.length > 600) {
    return {
      ...base,
      intent: 'too-long',
      reply:
        'Pertanyaan terlalu panjang. Ringkas menjadi satu pertanyaan, atau hubungi Contact Person via WhatsApp.',
    };
  }

  const text = message.toLocaleLowerCase('id-ID');
  const isGreeting =
    /^(halo|hai|hi|hello|hey|assalamu'?alaikum|selamat (pagi|siang|sore|malam))[\s!.,?]*$/i.test(
      message,
    );

  if (isGreeting) {
    return {
      ...base,
      intent: 'greeting',
      reply:
        'Halo, selamat datang di counter INFORSA STORE. Saya bisa membantu soal layanan, harga, alur pesan, jadwal kedatangan, ukuran PDH, file desain, dan cek status.',
    };
  }

  let activeServices = null;
  async function loadActiveServices() {
    if (activeServices) return activeServices;
    const result = await pool.query(`
      SELECT id_layanan, kode_layanan, nama_layanan, jenis_layanan,
             harga_rp, butuh_jadwal, butuh_ukuran, harga_mulai
      FROM layanan
      WHERE aktif = TRUE
      ORDER BY CASE jenis_layanan WHEN 'Servis' THEN 1 ELSE 2 END, id_layanan ASC
    `);
    activeServices = result.rows;
    return activeServices;
  }

  const wantsContact = /\b(kontak|contact|whatsapp|wa|admin|cp|hubungi)\b/.test(text);
  if (wantsContact) {
    return {
      ...base,
      intent: 'contact',
      reply: `Contact Person INFORSA STORE: WhatsApp ${WA_DISPLAY}.\nBuka ${WA_URL} untuk melanjutkan percakapan.`,
    };
  }

  const wantsLocation = /\b(lokasi|alamat|dimana|di mana|jam buka|buka|tutup)\b/.test(text);
  if (wantsLocation) {
    return {
      ...base,
      intent: 'location',
      reply:
        'Counter INFORSA STORE berada di lingkungan Fakultas Teknik Universitas Mulawarman. Saat mengirim pesanan Servis, pilih tanggal rencana dan sesi kedatangan; admin akan mengonfirmasi jam pastinya. Untuk jam operasional dan kunjungan, konfirmasi lewat Contact Person.',
    };
  }

  const wantsDuration = /\b(berapa lama|durasi|lama pengerjaan|estimasi|kapan selesai)\b/.test(text);
  if (wantsDuration) {
    return {
      ...base,
      intent: 'duration',
      reply:
        'Durasi pengerjaan bergantung pada jenis kerusakan dan antrean teknisi. Setelah pesanan dikonfirmasi, admin akan memberi perkiraan waktu. Untuk kasus mendesak, hubungi Contact Person via WhatsApp.',
    };
  }

  const wantsUnsupported = /\b(motor|mobil|kulkas|mesin cuci|printer|tinta|pulsa|makanan|minuman|sepatu|tas|sepeda|ac)\b/.test(
    text,
  );
  if (wantsUnsupported) {
    return {
      ...base,
      intent: 'fallback',
      reply: `Pertanyaan ini di luar cakupan FAQ counter. Counter hanya melayani Servis handphone/laptop dan Konveksi PDH/Lanyard. Untuk hal lain, hubungi Contact Person via WhatsApp: ${WA_URL}`,
    };
  }

  const wantsSchedule = /\b(jadwal|slot|kosong|booking|appointment|kapan|tanggal|jam)\b/.test(text);
  if (wantsSchedule) {
    return {
      ...base,
      intent: 'schedule',
      reply:
        'Saat mengirim pesanan Servis, pilih Tanggal Rencana Datang dan sesi kedatangan: Pagi 09.00–12.00 WITA, Siang 13.00–15.30 WITA, atau Sore 15.30–17.30 WITA. Admin/teknisi akan mengonfirmasi jam pasti kedatangan lewat tiket pesanan.',
    };
  }

  const wantsSize = /\b(ukuran|size|sml|xl|xxl)\b/.test(text);
  if (wantsSize) {
    return {
      ...base,
      intent: 'size',
      reply:
        'PDH memakai rincian ukuran S, M, L, XL, XXL, XXXL, dan XXXXL. Harga normal untuk S–XL; XXL ke atas +Rp10.000/pcs. Isi jumlah pada ukuran yang dipesan; total unit dan total harga dihitung otomatis.',
    };
  }

  const wantsDesign = /\b(desain|design|file|upload|unggah|cdr|ai|psd|gambar|logo)\b/.test(text);
  if (wantsDesign) {
    return {
      ...base,
      intent: 'design',
      reply:
        'Pesanan Konveksi wajib menyertakan file desain. Format yang diterima: PNG, JPG, JPEG, PDF, ZIP, AI, dan CDR. Ukuran maksimal 15 MB. File akan tersimpan dan bisa diunduh staf dari dasbor.',
    };
  }

  const wantsStatus = /\b(cek status|status pesanan|status order|sudah jadi|sudah selesai|proses|tahap)\b/.test(
    text,
  );
  if (wantsStatus) {
    return {
      ...base,
      intent: 'status',
      reply:
        'Cek status pesanan di halaman /cek-status dengan kode pesanan berformat INF-YYMMDD-XXX. Status yang dipakai: Menunggu, Dikonfirmasi, Selesai, dan Ditolak.',
    };
  }

  const wantsPayment = /\b(bayar|pembayaran|dp|transfer|pelunasan)\b/.test(text);
  if (wantsPayment) {
    return {
      ...base,
      intent: 'payment',
      reply:
        'Total harga dihitung otomatis dari katalog. Prototipe ini belum memproses pembayaran online; konfirmasi pembayaran atau DP dengan admin melalui WhatsApp.',
    };
  }

  const wantsFlow = /\b(cara|alur|langkah|prosedur|bagaimana|gimana)\b/.test(text);
  if (wantsFlow) {
    return {
      ...base,
      intent: 'flow',
      reply:
        'Alur pemesanan:\n1. Buka /servis atau /konveksi.\n2. Pilih item layanan yang dibutuhkan.\n3. Isi data customer; untuk Servis pilih tanggal rencana dan sesi kedatangan, untuk Konveksi isi bahan/jumlah/ukuran dan unggah file desain.\n4. Kirim pesanan dan simpan kode tiket yang terbit.\n5. Cek status di /cek-status.',
    };
  }

  const wantsPrice = /\b(harga|biaya|tarif|berapa|pricelist|price)\b/.test(text);
  if (wantsPrice) {
    const services = await loadActiveServices();
    const tokens = text
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((token) => token.length >= 3 && !CHAT_STOPWORDS.has(token));
    const matches = services.filter((service) => {
      const name = service.nama_layanan.toLocaleLowerCase('id-ID');
      const code = service.kode_layanan.toLocaleLowerCase('id-ID');
      return tokens.some((token) => name.includes(token) || code.includes(token));
    });

    const categories = serviceCategoriesFromText(text);
    const byCategory = categories.length
      ? services.filter((service) =>
          categories.some((category) => serviceMatchesCategory(service, category)),
        )
      : [];
    const selected = matches.length > 0 ? matches : byCategory;
    const shown = selected.length > 0 ? selected : services;

    if (shown.length === 1) {
      const service = shown[0];
      return {
        ...base,
        intent: 'price',
        reply: `${service.nama_layanan}: ${formatChatRupiah(
          service.harga_rp,
        )}/unit. Total akhir dihitung ulang di server setelah jumlah atau rincian ukuran diisi.`,
      };
    }

    if (selected.length > 0) {
      const limited = selected.slice(0, 8);
      const rest = selected.length - limited.length;
      return {
        ...base,
        intent: 'price',
        reply: `Harga layanan yang cocok:\n${chatPriceList(limited)}${
          rest > 0 ? `\nâ€¢ +${rest} layanan lain` : ''
        }\n\nBuka /servis atau /konveksi untuk memilih item dan melihat total otomatis.`,
      };
    }

    const servis = services.filter((service) => service.jenis_layanan === 'Servis');
    const konveksi = services.filter((service) => service.jenis_layanan === 'Konveksi');
    return {
      ...base,
      intent: 'price',
      reply: `Daftar harga aktif (per unit):\n\nServis:\n${chatPriceList(
        servis,
      )}\n\nKonveksi:\n${chatPriceList(
        konveksi,
      )}\n\nSebutkan nama layanan untuk harga yang lebih spesifik.`,
    };
  }

  const wantsService =
    /\b(layanan|jasa|katalog|servis|service|konveksi|pdh|lanyard|kaos|hoodie|kemeja|jaket|laptop|handphone|hp|windows|linux|office|multimedia|tuneup|maintenance|semut|bluescreen|bsod|wifi|ssd|ram|rakit|keyboard|layar|baterai|engsel|mainboard|printer|backup|encrypted|konsul|install|repair|cleaning)\b/i.test(
      text,
    );

  if (wantsService) {
    const services = await loadActiveServices();
    const categories = serviceCategoriesFromText(text);

    let selected = [];

    // Jika pengguna menyebut layanan spesifik,
    // tampilkan hanya layanan yang sesuai.
    if (categories.includes('Lanyard')) {
      selected = services.filter((service) =>
        serviceMatchesCategory(service, 'Lanyard'),
      );
    } else if (categories.includes('PDH')) {
      selected = services.filter((service) =>
        serviceMatchesCategory(service, 'PDH'),
      );
    } else if (categories.includes('Servis')) {
      selected = services.filter((service) =>
        serviceMatchesCategory(service, 'Servis'),
      );
    } else if (categories.includes('Konveksi')) {
      selected = services.filter((service) =>
        serviceMatchesCategory(service, 'Konveksi'),
      );
    } else {
      selected = services;
    }

    if (selected.length === 0) {
      return {
        ...base,
        intent: 'services',
        reply:
          'Maaf, layanan yang kamu cari belum ditemukan. Silakan hubungi admin INFORSA STORE untuk informasi lebih lanjut.',
      };
    }

    const label = categories.length
      ? categories[0]
      : 'Servis dan Konveksi';

    return {
      ...base,
      intent: 'services',
      reply: `Berikut layanan ${label} yang sesuai dengan kebutuhanmu:\n${chatPriceList(
        selected,
      )}\n\nBuka /servis atau /konveksi untuk memilih layanan dan mengirim pesanan.`,
    };
  }


  return {
    ...base,
    intent: 'fallback',
    reply: `Pertanyaan ini di luar cakupan FAQ counter. Saya bisa membantu soal layanan, harga, alur pesan, jadwal, ukuran PDH, file desain, atau cek status. Untuk hal lain, hubungi Contact Person via WhatsApp: ${WA_URL}`,
  };
}

function parseId(raw) {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

app.get('/api/v1/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS now');
    res.json({ status: 'Connected', time: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/layanan', async (req, res) => {
  try {
    const jenis = String(req.query.bidang ?? req.query.jenis ?? '').trim();
    const values = [];
    let filterSql = '';

    if (jenis) {
      if (!['servis', 'konveksi'].includes(jenis.toLowerCase())) {
        return sendError(res, 400, 'Bidang layanan harus Servis atau Konveksi.');
      }
      values.push(jenis);
      filterSql = 'AND LOWER(jenis_layanan) = LOWER($1)';
    }

    const result = await pool.query(
      `
      SELECT id_layanan, kode_layanan, nama_layanan, jenis_layanan,
             kategori_perangkat, harga_rp, butuh_jadwal, butuh_ukuran, sumber_harga,
             sub_kategori, keterangan_harga, estimasi_harga, harga_mulai
      FROM layanan
      WHERE aktif = TRUE ${filterSql}
      ORDER BY CASE jenis_layanan WHEN 'Servis' THEN 1 ELSE 2 END, id_layanan ASC
    `,
      values,
    );
    // Nominal `harga` selalu angka dasar; tampilan "Mulai dari" diputuskan di `isStartingPrice`.
    res.json(
      result.rows.map((row) => ({
        ...row,
        harga: row.harga_rp,
        harga_mulai: row.harga_mulai === true,
        isStartingPrice: row.harga_mulai === true,
      })),
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/dokumentasi', optionalAuth, async (req, res) => {
  try {
    const role = req.user?.role;
    const isAdmin = role === 'admin';
    const mine = String(req.query.mine ?? '') === '1';
    const requested = String(req.query.status ?? '').trim().toLowerCase();
    const values = [];
    const filters = [];

    if (isAdmin) {
      if (requested) {
        if (!['pending', 'approved', 'hidden'].includes(requested)) {
          return sendError(res, 400, 'Status dokumentasi tidak valid.');
        }
        values.push(requested);
        filters.push(`status = $${values.length}`);
      }
    } else if (mine && (role === 'teknisi' || role === 'konveksi')) {
      const bidang = role === 'teknisi' ? 'Servis' : 'Konveksi';
      values.push(bidang);
      filters.push(`bidang = $${values.length}`);
      values.push(role);
      filters.push(`dibuat_oleh = $${values.length}`);
    } else {
      values.push('approved');
      filters.push(`status = $${values.length}`);
    }

    const where = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
    const result = await pool.query(
      `SELECT id, kode_pesanan, judul, bidang, kutipan, foto_url,
              to_char(tanggal_selesai, 'YYYY-MM-DD') AS tanggal_selesai,
              dibuat_oleh, status, created_at
       FROM dokumentasi_testimoni
       ${where}
       ORDER BY created_at DESC, id DESC`,
      values,
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/ulasan', optionalAuth, async (req, res) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const requested = String(req.query.status ?? '').trim().toLowerCase();
    const values = [];
    let where = '';

    if (isAdmin) {
      if (requested) {
        if (!['pending', 'approved', 'hidden'].includes(requested)) {
          return sendError(res, 400, 'Status ulasan tidak valid.');
        }
        values.push(requested);
        where = 'WHERE status = $1';
      }
    } else {
      values.push('approved');
      where = 'WHERE status = $1';
    }

    const result = await pool.query(
      `SELECT id, kode_pesanan, nama_pelanggan, layanan, isi_ulasan, status, created_at
       FROM ulasan_pelanggan
       ${where}
       ORDER BY created_at DESC, id DESC`,
      values,
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/dokumentasi', authMiddleware, uploadTestimoni.single('foto'), async (req, res) => {
  const uploaded = req.file || null;
  const removeUploaded = () => {
    if (uploaded?.path) fs.unlink(uploaded.path, () => {});
  };
  const role = req.user.role;

  if (!['admin', 'teknisi', 'konveksi'].includes(role)) {
    removeUploaded();
    return sendError(res, 403, 'Role akun ini tidak dapat mengunggah dokumentasi.');
  }

  const judul = String(req.body?.judul ?? '').trim();
  const kutipan = String(req.body?.kutipan ?? '').trim();
  const kodePesanan = String(req.body?.kode_pesanan ?? '').trim().toUpperCase() || null;
  const rawTanggalSelesai = String(req.body?.tanggal_selesai ?? '').trim();
  const tanggalSelesai = rawTanggalSelesai ? normalizeTanggalSelesai(rawTanggalSelesai) : null;
  let bidang = role === 'admin' ? String(req.body?.bidang ?? '').trim() : role === 'teknisi' ? 'Servis' : 'Konveksi';

  if (role === 'admin' && !bidang && kodePesanan) {
    const laneRes = await pool.query(
      `SELECT l.jenis_layanan FROM pesanan p
       JOIN layanan l ON l.id_layanan = p.id_layanan
       WHERE p.kode_pesanan = $1`,
      [kodePesanan],
    );
    bidang = laneRes.rows[0]?.jenis_layanan || '';
  }

  if (!judul || judul.length > 120) {
    removeUploaded();
    return sendError(res, 400, 'Judul pengerjaan wajib diisi, maksimal 120 karakter.');
  }
  if (!['Servis', 'Konveksi'].includes(bidang)) {
    removeUploaded();
    return sendError(res, 400, 'Bidang harus Servis atau Konveksi.');
  }
  if (!kutipan || kutipan.length > 1000) {
    removeUploaded();
    return sendError(res, 400, 'Keterangan singkat wajib diisi, maksimal 1000 karakter.');
  }
  if (!uploaded) {
    return sendError(res, 400, 'Foto dokumentasi wajib diunggah.');
  }
  if (rawTanggalSelesai && !tanggalSelesai) {
    removeUploaded();
    return sendError(res, 400, 'Tanggal selesai tidak valid. Gunakan format YYYY-MM-DD.');
  }
  if (role !== 'admin' && !kodePesanan) {
    removeUploaded();
    return sendError(res, 400, 'Kode pesanan wajib disertakan saat menyelesaikan pesanan.');
  }

  const client = await pool.connect();
  let begun = false;

  try {
    await client.query('BEGIN');
    begun = true;

    if (role !== 'admin' && kodePesanan) {
      const pesananRes = await client.query(
        `SELECT p.kode_pesanan, p.status, l.jenis_layanan
         FROM pesanan p
         JOIN layanan l ON l.id_layanan = p.id_layanan
         WHERE p.kode_pesanan = $1
         FOR UPDATE`,
        [kodePesanan],
      );

      if (pesananRes.rows.length === 0) {
        await client.query('ROLLBACK');
        removeUploaded();
        return sendError(res, 404, 'Pesanan tidak ditemukan.');
      }

      const pesanan = pesananRes.rows[0];
      if (pesanan.jenis_layanan !== bidang) {
        await client.query('ROLLBACK');
        removeUploaded();
        return sendError(res, 403, `Role ${role} hanya dapat menyelesaikan pesanan ${bidang}.`);
      }
      if (pesanan.status !== 'Diproses') {
        await client.query('ROLLBACK');
        removeUploaded();
        return sendError(
          res,
          400,
          'Pesanan harus berstatus Diproses sebelum ditandai Selesai.',
        );
      }
    }

    const fotoUrl = `/uploads/testimoni/${uploaded.filename}`;
    const status = role === 'admin' ? 'approved' : 'pending';
    const result = await client.query(
      `INSERT INTO dokumentasi_testimoni
         (kode_pesanan, judul, bidang, kutipan, foto_url, tanggal_selesai, dibuat_oleh, status)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6::date, CURRENT_DATE), $7, $8)
       RETURNING id, kode_pesanan, judul, bidang, kutipan, foto_url,
                 to_char(tanggal_selesai, 'YYYY-MM-DD') AS tanggal_selesai,
                 dibuat_oleh, status, created_at`,
      [kodePesanan, judul, bidang, kutipan, fotoUrl, tanggalSelesai || null, role, status],
    );

    await client.query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (begun) await client.query('ROLLBACK').catch(() => {});
    removeUploaded();
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.patch(
  '/api/v1/dokumentasi/:id',
  authMiddleware,
  uploadTestimoni.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'gambar', maxCount: 1 },
  ]),
  async (req, res) => {
    const id = parseId(req.params.id);
    const uploaded = req.files?.foto?.[0] || req.files?.gambar?.[0] || null;
    const removeUploaded = () => {
      if (uploaded?.path) fs.unlink(uploaded.path, () => {});
    };

    if (!id) {
      removeUploaded();
      return sendError(res, 400, 'ID dokumentasi tidak valid.');
    }

    const body = req.body || {};
    const role = req.user.role;

    try {
      const currentRes = await pool.query(
        `SELECT id, judul, bidang, kutipan,
                to_char(tanggal_selesai, 'YYYY-MM-DD') AS tanggal_selesai,
                status, dibuat_oleh, foto_url
         FROM dokumentasi_testimoni WHERE id = $1`,
        [id],
      );
      if (currentRes.rows.length === 0) {
        removeUploaded();
        return sendError(res, 404, 'Dokumentasi tidak ditemukan.');
      }

      const current = currentRes.rows[0];
      const isAdmin = role === 'admin';

      if (!isAdmin) {
        const ownBidang = role === 'teknisi' ? 'Servis' : role === 'konveksi' ? 'Konveksi' : null;
        if (!ownBidang || current.dibuat_oleh !== role || current.bidang !== ownBidang) {
          removeUploaded();
          return sendError(res, 403, 'Staf hanya dapat mengubah dokumentasi miliknya sendiri.');
        }
      }

      const judul = String(body.judul ?? current.judul ?? '').trim();
      const bidang = isAdmin ? String(body.bidang ?? current.bidang ?? '').trim() : current.bidang;
      const kutipan = String(body.kutipan ?? current.kutipan ?? '').trim();
      const status = isAdmin
        ? String(body.status ?? current.status ?? '').trim()
        : current.status;
      const currentTanggal = current.tanggal_selesai
        ? String(current.tanggal_selesai).slice(0, 10)
        : null;
      // Kosongkan hanya bila memang dikirim kosong. Nilai lama/legacy yang
      // tidak bisa diparse tidak boleh membuat seluruh update ditolak.
      let tanggalSelesai = currentTanggal;
      if (body.tanggal_selesai !== undefined) {
        const rawTanggal = String(body.tanggal_selesai ?? '').trim();
        tanggalSelesai = rawTanggal
          ? normalizeTanggalSelesai(rawTanggal) || currentTanggal
          : null;
      }

      if (!judul || judul.length > 120) {
        removeUploaded();
        return sendError(res, 400, 'Judul pekerjaan wajib diisi, maksimal 120 karakter.');
      }
      if (!['Servis', 'Konveksi'].includes(bidang)) {
        removeUploaded();
        return sendError(res, 400, 'Bidang harus Servis atau Konveksi.');
      }
      if (!kutipan || kutipan.length > 1000) {
        removeUploaded();
        return sendError(res, 400, 'Keterangan singkat wajib diisi, maksimal 1000 karakter.');
      }
      if (tanggalSelesai && !isValidDateString(tanggalSelesai)) {
        removeUploaded();
        return sendError(res, 400, 'Tanggal selesai tidak valid. Gunakan format YYYY-MM-DD.');
      }
      if (!['pending', 'approved', 'hidden'].includes(status)) {
        removeUploaded();
        return sendError(res, 400, 'Status dokumentasi tidak valid.');
      }

      const fotoUrl = uploaded ? `/uploads/testimoni/${uploaded.filename}` : current.foto_url;
      const result = await pool.query(
        `UPDATE dokumentasi_testimoni
         SET judul = $1, bidang = $2, kutipan = $3,
             tanggal_selesai = $4, status = $5, foto_url = $6
         WHERE id = $7
         RETURNING id, kode_pesanan, judul, bidang, kutipan, foto_url,
                   to_char(tanggal_selesai, 'YYYY-MM-DD') AS tanggal_selesai,
                   dibuat_oleh, status, created_at`,
        [judul, bidang, kutipan, tanggalSelesai, status, fotoUrl, id],
      );

      if (uploaded && current.foto_url && current.foto_url.startsWith('/uploads/testimoni/')) {
        fs.unlink(path.join(UPLOAD_TESTIMONI_DIR, path.basename(current.foto_url)), () => {});
      }

      const updated = result.rows[0];
      res.json({
        message: 'Dokumentasi berhasil diperbarui.',
        data: updated,
        dokumentasi: updated,
      });
    } catch (err) {
      removeUploaded();
      res.status(500).json({ error: err.message });
    }
  },
);

app.delete('/api/v1/dokumentasi/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return sendError(res, 400, 'ID dokumentasi tidak valid.');

  try {
    const result = await pool.query(
      'DELETE FROM dokumentasi_testimoni WHERE id = $1 RETURNING foto_url',
      [id],
    );
    if (result.rows.length === 0) {
      return sendError(res, 404, 'Dokumentasi tidak ditemukan.');
    }

    const fotoUrl = result.rows[0].foto_url;
    if (fotoUrl && fotoUrl.startsWith('/uploads/testimoni/')) {
      const fileName = path.basename(fotoUrl);
      fs.unlink(path.join(UPLOAD_TESTIMONI_DIR, fileName), () => {});
    }

    res.json({ id, removed: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/ulasan', optionalAuth, async (req, res) => {
  const body = req.body || {};
  const isAdmin = req.user?.role === 'admin';
  const kodePesanan = String(body.kode_pesanan ?? '').trim().toUpperCase();

  // Input manual Admin: tidak terikat kode pesanan.
  if (isAdmin && !kodePesanan) {
    const namaPelanggan = String(body.nama_pelanggan ?? '').trim();
    const layanan = String(body.layanan ?? '').trim();
    const isiUlasan = String(body.isi_ulasan ?? '').trim();

    if (namaPelanggan.length < 2 || namaPelanggan.length > 100) {
      return sendError(res, 400, 'Nama pelanggan harus 2 sampai 100 karakter.');
    }
    if (layanan.length < 2 || layanan.length > 120) {
      return sendError(res, 400, 'Layanan harus 2 sampai 120 karakter.');
    }
    if (isiUlasan.length < 5 || isiUlasan.length > 500) {
      return sendError(res, 400, 'Isi ulasan harus 5 sampai 500 karakter.');
    }

    try {
      const result = await pool.query(
        `INSERT INTO ulasan_pelanggan
           (kode_pesanan, nama_pelanggan, layanan, isi_ulasan, tampil, status)
         VALUES ($1, $2, $3, $4, TRUE, 'approved')
         RETURNING id, kode_pesanan, nama_pelanggan, layanan, isi_ulasan, status, created_at`,
        [String(body.kode_pesanan ?? '').trim().toUpperCase() || null, namaPelanggan, layanan, isiUlasan],
      );
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      if (err.code === '23505') {
        return sendError(res, 409, 'Ulasan untuk kode pesanan ini sudah pernah dikirim.');
      }
      return res.status(500).json({ error: err.message });
    }
  }

  const kodePesananFinal = kodePesanan;

  const isiUlasan = String(body.isi_ulasan ?? '').trim();

  if (!kodePesananFinal) return sendError(res, 400, 'Kode pesanan wajib diisi.');
  if (isiUlasan.length < 5 || isiUlasan.length > 500) {
    return sendError(res, 400, 'Isi ulasan harus 5 sampai 500 karakter.');
  }

  try {
    const pesanan = await getPesananByKode(kodePesanan);
    if (!pesanan) return sendError(res, 404, 'Pesanan tidak ditemukan.');
    if (pesanan.status !== 'Selesai') {
      return sendError(res, 400, 'Ulasan hanya dapat dikirim setelah pesanan selesai.');
    }

    const existing = await pool.query(
      'SELECT id FROM ulasan_pelanggan WHERE kode_pesanan = $1 LIMIT 1',
      [kodePesanan],
    );
    if (existing.rows.length > 0) {
      return sendError(res, 409, 'Ulasan untuk kode pesanan ini sudah pernah dikirim.');
    }

    const daftar = Array.isArray(pesanan.daftar_layanan) ? pesanan.daftar_layanan : [];
    const namaLayanan = daftar
      .map((item) => String(item?.nama || '').trim())
      .filter(Boolean)
      .join(', ');
    const layanan = `${namaLayanan || pesanan.nama_layanan} · ${pesanan.jenis_layanan}`.slice(
      0,
      120,
    );
    const namaPelanggan = String(body.nama_pelanggan ?? '').trim() || pesanan.nama_customer;
    if (namaPelanggan.length < 2 || namaPelanggan.length > 100) {
      return sendError(res, 400, 'Nama pelanggan harus 2 sampai 100 karakter.');
    }

    const result = await pool.query(
      `INSERT INTO ulasan_pelanggan
         (kode_pesanan, nama_pelanggan, layanan, isi_ulasan, tampil, status)
       VALUES ($1, $2, $3, $4, FALSE, 'pending')
       RETURNING id, kode_pesanan, nama_pelanggan, layanan, isi_ulasan, status, created_at`,
      [kodePesanan, namaPelanggan, layanan, isiUlasan],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return sendError(res, 409, 'Ulasan untuk kode pesanan ini sudah pernah dikirim.');
    }
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/v1/ulasan/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return sendError(res, 400, 'ID ulasan tidak valid.');

  const body = req.body || {};

  try {
    const currentRes = await pool.query(
      `SELECT id, nama_pelanggan, layanan, isi_ulasan, status
       FROM ulasan_pelanggan WHERE id = $1`,
      [id],
    );
    if (currentRes.rows.length === 0) {
      return sendError(res, 404, 'Ulasan tidak ditemukan.');
    }

    const current = currentRes.rows[0];
    const namaPelanggan = String(body.nama_pelanggan ?? current.nama_pelanggan ?? '').trim();
    const layanan = String(body.layanan ?? current.layanan ?? '').trim();
    const isiUlasan = String(body.isi_ulasan ?? current.isi_ulasan ?? '').trim();
    const status = String(body.status ?? current.status ?? '').trim();

    if (namaPelanggan.length < 2 || namaPelanggan.length > 100) {
      return sendError(res, 400, 'Nama pelanggan harus 2 sampai 100 karakter.');
    }
    if (layanan.length < 2 || layanan.length > 120) {
      return sendError(res, 400, 'Layanan harus 2 sampai 120 karakter.');
    }
    if (isiUlasan.length < 5 || isiUlasan.length > 500) {
      return sendError(res, 400, 'Isi ulasan harus 5 sampai 500 karakter.');
    }
    if (!['pending', 'approved', 'hidden'].includes(status)) {
      return sendError(res, 400, 'Status ulasan tidak valid.');
    }

    const tampil = status === 'approved';
    const result = await pool.query(
      `UPDATE ulasan_pelanggan
       SET nama_pelanggan = $1, layanan = $2, isi_ulasan = $3,
           status = $4, tampil = $5
       WHERE id = $6
       RETURNING id, kode_pesanan, nama_pelanggan, layanan, isi_ulasan, status, created_at`,
      [namaPelanggan, layanan, isiUlasan, status, tampil, id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/v1/ulasan/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return sendError(res, 400, 'ID ulasan tidak valid.');

  try {
    const result = await pool.query('DELETE FROM ulasan_pelanggan WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return sendError(res, 404, 'Ulasan tidak ditemukan.');
    }
    res.json({ id, removed: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/pesanan', authMiddleware, async (req, res) => {
  try {
    const scope = resolveOrderScope(req.user.role, req.query.kategori);
    if (scope.error) return sendError(res, 403, scope.error);

    const filters = [];
    const scopeFilter = orderScopeFilter(scope.value);
    if (scopeFilter) filters.push(scopeFilter);
    if (req.user.role === 'teknisi') filters.push("l.jenis_layanan = 'Servis'");
    if (req.user.role === 'konveksi') filters.push("l.jenis_layanan = 'Konveksi'");
    const where = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';

    const [pesananRes, summaryRes] = await Promise.all([
      pool.query(`${PESANAN_SELECT} ${where} ORDER BY p.tanggal_pesan DESC, p.kode_pesanan DESC`),
      pool.query(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE p.status = 'Menunggu Konfirmasi')::int AS menunggu,
          COUNT(*) FILTER (WHERE p.status = 'Menunggu Pembayaran DP')::int AS menunggu_pembayaran,
          COUNT(*) FILTER (WHERE p.status = 'Diproses')::int AS dikonfirmasi,
          COUNT(*) FILTER (WHERE p.status = 'Selesai')::int AS selesai,
          COUNT(*) FILTER (WHERE p.status = 'Ditolak')::int AS ditolak
        FROM pesanan p
        JOIN layanan l ON l.id_layanan = p.id_layanan
        ${where}
      `),
    ]);

    res.json({
      data: pesananRes.rows.map((order) => sanitizeOrderForRole(order, req.user.role)),
      summary: summaryRes.rows[0],
      scope: scope.value,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/pesanan/:kode', async (req, res) => {
  try {
    const kodePesanan = String(req.params.kode ?? '').trim().toUpperCase();
    const pesanan = await getPesananByKode(kodePesanan);
    if (!pesanan) return sendError(res, 404, 'Pesanan tidak ditemukan.');

    const ulasanResult = await pool.query(
      `SELECT id, isi_ulasan, status, created_at
       FROM ulasan_pelanggan
       WHERE kode_pesanan = $1
       ORDER BY created_at ASC, id ASC
       LIMIT 1`,
      [kodePesanan],
    );
    const ulasan = ulasanResult.rows[0] || null;

    res.json({
      ...pesanan,
      sudah_diulas: Boolean(ulasan),
      ulasan,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/pesanan', orderRateLimit, uploadDesain.single('file_desain'), async (req, res) => {
  const body = req.body || {};
  const uploadedFile = req.file || null;
  let keepUploaded = false;

  const removeUploaded = () => {
    if (!uploadedFile?.path) return;
    fs.unlink(uploadedFile.path, () => {});
  };
  const fail = (status, message) => {
    removeUploaded();
    return sendError(res, status, message);
  };

  const nama = normalizeNama(body.nama_customer);
  if (nama.error) return fail(400, nama.error);

  const telepon = normalizeTelepon(body.no_telepon);
  if (telepon.error) return fail(400, telepon.error);

  const email = normalizeEmail(body.email_pelanggan ?? body.email);
  if (email.error) return fail(400, email.error);

  const emailHasMx = await domainAcceptsMail(email.domain);
  if (!emailHasMx) {
    return fail(400, 'Alamat email tidak valid atau domain tidak dapat menerima pesan.');
  }

  const idLayanan = String(body.id_layanan ?? '').trim();
  if (!idLayanan) return fail(400, 'Pilih salah satu layanan dari daftar.');

  const client = await pool.connect();
  let begun = false;

  try {
    await client.query('BEGIN');
    begun = true;

    const layananRes = await client.query(
      'SELECT * FROM layanan WHERE id_layanan = $1 AND aktif = TRUE',
      [idLayanan],
    );
    if (layananRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return fail(400, 'Pilih salah satu layanan dari daftar.');
    }

    const layanan = layananRes.rows[0];
    const isServis = layanan.jenis_layanan === 'Servis';
    const isKonveksi = layanan.jenis_layanan === 'Konveksi';
    const needsSizes = isKonveksi && layanan.butuh_ukuran === true;

    // Servis boleh memuat beberapa jasa dalam satu tiket. Katalog DB jadi sumber harga/nama.
    let requestedIds = [];
    const rawDaftar = body.daftar_layanan;
    let parsedDaftar = rawDaftar;
    if (typeof rawDaftar === 'string' && rawDaftar.trim()) {
      try {
        parsedDaftar = JSON.parse(rawDaftar);
      } catch {
        parsedDaftar = [];
      }
    }
    if (Array.isArray(parsedDaftar)) {
      requestedIds = parsedDaftar
        .map((item) => String(item?.id ?? item?.id_layanan ?? '').trim())
        .filter(Boolean);
    }
    if (requestedIds.length > 20) {
      await client.query('ROLLBACK');
      return fail(400, 'Maksimal 20 layanan servis dalam satu pesanan.');
    }

    let layananList = [layanan];
    if (isServis && requestedIds.length > 0) {
      const uniqueIds = [...new Set([idLayanan, ...requestedIds])];
      const listRes = await client.query(
        'SELECT * FROM layanan WHERE id_layanan = ANY($1::varchar[]) AND aktif = TRUE',
        [uniqueIds],
      );
      const byId = new Map(listRes.rows.map((row) => [row.id_layanan, row]));
      const missing = uniqueIds.find((id) => !byId.has(id));
      if (missing) {
        await client.query('ROLLBACK');
        return fail(400, 'Salah satu layanan servis tidak tersedia. Muat ulang katalog.');
      }
      layananList = uniqueIds.map((id) => byId.get(id));
      if (layananList.some((item) => item.jenis_layanan !== 'Servis')) {
        await client.query('ROLLBACK');
        return fail(400, 'Daftar layanan servis hanya boleh berisi layanan Servis.');
      }
      const kategori = new Set(
        layananList.map(
          (item) =>
            item.sub_kategori ||
            (item.kategori_perangkat === 'Handphone' ? 'Handphone' : 'Laptop & PC'),
        ),
      );
      if (kategori.size > 1) {
        await client.query('ROLLBACK');
        return fail(
          400,
          'Satu pesanan servis hanya boleh berisi layanan dari kategori perangkat yang sama.',
        );
      }
    }

    const butuhJadwal = isServis
      ? layananList.some((item) => item.butuh_jadwal === true)
      : layanan.butuh_jadwal === true;

    let perangkat = null;
    let idSlot = null;
    let jumlah = 1;
    let detailUkuran = null;
    let fileDesain = null;
    let tanggalRencana = null;
    let sesiKedatangan = null;
    let catatanWaktu = null;
    let bahan = null;
    let sizeBreakdown = null;

    if (uploadedFile) {
      if (!isKonveksi) {
        await client.query('ROLLBACK');
        return fail(400, 'File desain hanya untuk pesanan konveksi.');
      }
      fileDesain = `/uploads/desain/${uploadedFile.filename}`;
    }

    if (isKonveksi && !fileDesain) {
      await client.query('ROLLBACK');
      return fail(400, 'Unggah file desain terlebih dahulu (PNG, JPG, JPEG, WEBP, PDF, atau ZIP).');
    }

    if (isServis) {
      if (butuhJadwal) {
        perangkat = String(body.perangkat ?? '').trim();
        if (!ALLOWED_PERANGKAT.includes(perangkat)) {
          await client.query('ROLLBACK');
          return fail(400, 'Pilih perangkat Handphone atau Laptop.');
        }

        const tanggal = String(body.tanggal_rencana ?? '').trim();
        if (!tanggal) {
          await client.query('ROLLBACK');
          return fail(400, 'Pilih tanggal rencana datang terlebih dahulu.');
        }
        if (!isValidDateString(tanggal)) {
          await client.query('ROLLBACK');
          return fail(400, 'Tanggal rencana datang tidak valid. Gunakan format YYYY-MM-DD.');
        }
        const todayRes = await client.query(
          `SELECT to_char(NOW() AT TIME ZONE 'Asia/Makassar', 'YYYY-MM-DD') AS today`,
        );
        if (tanggal < todayRes.rows[0].today) {
          await client.query('ROLLBACK');
          return fail(400, 'Tanggal rencana datang tidak boleh di masa lalu.');
        }
        tanggalRencana = tanggal;

        const sesi = String(body.sesi_kedatangan ?? '').trim();
        if (!SESI_KEDATANGAN.includes(sesi)) {
          await client.query('ROLLBACK');
          return fail(400, 'Pilih sesi kedatangan Pagi, Siang, atau Sore.');
        }
        sesiKedatangan = sesi;

        catatanWaktu =
          String(body.catatan_waktu ?? '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 200) || null;
      }

      jumlah = 1;
    } else if (needsSizes) {
      const parsedDetail = normalizeDetailUkuran(body.detail_ukuran);
      if (parsedDetail.error) {
        await client.query('ROLLBACK');
        return fail(400, parsedDetail.error);
      }
      detailUkuran = JSON.stringify(parsedDetail.value.sizes);
      jumlah = parsedDetail.value.total;
      sizeBreakdown = parsedDetail.value.sizes;
    } else {
      const parsedJumlah = normalizeJumlah(body.jumlah);
      if (parsedJumlah.error) {
        await client.query('ROLLBACK');
        return fail(400, parsedJumlah.error);
      }
      jumlah = parsedJumlah.value;
    }

    if (isKonveksi) {
      const rawBahan = String(body.bahan ?? '').trim();
      if (rawBahan) {
        const normalizedBahan = BAHAN_ALIASES.get(rawBahan.toLowerCase());
        if (!normalizedBahan) {
          await client.query('ROLLBACK');
          return fail(400, 'Bahan harus American Drill atau Japanese Drill.');
        }
        bahan = normalizedBahan;
      }
      if (layanan.id_layanan === 'L14' && !bahan) {
        await client.query('ROLLBACK');
        return fail(400, 'Pilih bahan PDH: American Drill atau Japanese Drill.');
      }
    }

    // Daftar servis: simpan snapshot id, nama, harga, dan label "Mulai dari".
    const daftarLayanan = isServis
      ? layananList.map((item) => ({
          id: item.id_layanan,
          nama: item.nama_layanan,
          harga: Number(item.harga_rp) || 0,
          isStartingPrice: item.harga_mulai === true,
        }))
      : null;

    // Nominal angka dasar; prefix tampilan "Mulai dari" tidak ikut parsing perhitungan.
    // Harga bahan PDH: American Drill Rp135.000, Japanese Drill Rp150.000.
    // Ukuran jumbo memakai surge progresif per pcs.
    const hargaDasar =
      layanan.id_layanan === 'L14'
        ? PDH_BASE_PRICE[bahan] || Number(layanan.harga_rp) || 0
        : Number(layanan.harga_rp) || 0;
    const totalHarga = isServis
      ? daftarLayanan.reduce((sum, item) => sum + item.harga, 0) * jumlah
      : sizeBreakdown
        ? Object.entries(sizeBreakdown).reduce(
            (sum, [size, qty]) => sum + qty * (hargaDasar + jumboSurcharge(size)),
            0,
          )
        : hargaDasar * jumlah;
    const catatan =
      String(body.catatan ?? body.keluhan ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 500) || null;

    const dateRes = await client.query(`
      SELECT to_char(NOW() AT TIME ZONE 'Asia/Makassar', 'YYMMDD') AS kode_tanggal,
             to_char(NOW() AT TIME ZONE 'Asia/Makassar', 'YYYY-MM-DD') AS tanggal_pesan
    `);
    const { kode_tanggal: kodeTanggal, tanggal_pesan: tanggalPesan } = dateRes.rows[0];
    const prefix = `INF-${kodeTanggal}-`;

    // Serialize penomoran per tanggal agar dua request tidak memperoleh nomor yang sama.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [prefix]);

    const nomorRes = await client.query(
      `SELECT COALESCE(MAX(RIGHT(kode_pesanan, 3)::int), 0) AS last_number
       FROM pesanan WHERE kode_pesanan LIKE $1`,
      [`${prefix}%`],
    );
    const nomorUrut = String(nomorRes.rows[0].last_number + 1).padStart(3, '0');
    const kodePesanan = `${prefix}${nomorUrut}`;

    const insertRes = await client.query(
      `INSERT INTO pesanan
        (kode_pesanan, tanggal_pesan, nama_customer, no_telepon, email_pelanggan, id_layanan,
         perangkat, id_slot, jumlah, total_harga_rp, detail_ukuran, daftar_layanan,
         file_desain, catatan, status, tanggal_rencana, sesi_kedatangan, catatan_waktu, bahan)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13, $14, 'Menunggu Konfirmasi',
         $15, $16, $17, $18)
       RETURNING id_pesanan`,
      [
        kodePesanan,
        tanggalPesan,
        nama.value,
        telepon.value,
        email.value,
        idLayanan,
        perangkat,
        idSlot,
        jumlah,
        totalHarga,
        detailUkuran,
        daftarLayanan ? JSON.stringify(daftarLayanan) : null,
        fileDesain,
        catatan,
        tanggalRencana,
        sesiKedatangan,
        catatanWaktu,
        bahan,
      ],
    );

    const detail = await getPesananByKode(kodePesanan, client);
    await client.query('COMMIT');
    keepUploaded = true;

    res
      .status(201)
      .json(detail || { id_pesanan: insertRes.rows[0].id_pesanan, kode_pesanan: kodePesanan });

    if (detail) sendOrderNotification(detail);
    if (detail) sendCustomerTicketEmail(detail);
  } catch (err) {
    if (begun) await client.query('ROLLBACK').catch(() => {});
    if (!keepUploaded) removeUploaded();
    if (err.code === '23505') {
      return sendError(res, 409, 'Pesanan bentrok dengan data lain. Coba kirim ulang.');
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.patch('/api/v1/pesanan/:kode', authMiddleware, async (req, res) => {
  const body = req.body || {};
  const rawStatus = String(body.status ?? '').trim();
  let status = STATUS_ALIASES.get(rawStatus) || rawStatus;
  if (rawStatus === 'Dikonfirmasi') status = 'Diproses';
  if (!ALLOWED_STATUS.includes(status)) {
    return sendError(
      res,
      400,
      'Status harus Menunggu Konfirmasi, Menunggu Pembayaran DP, Diproses, Selesai, atau Ditolak.',
    );
  }

  const kodePesanan = String(req.params.kode ?? '').trim().toUpperCase();
  const client = await pool.connect();
  let begun = false;

  try {
    await client.query('BEGIN');
    begun = true;

    const pesananRes = await client.query(
      `SELECT p.*, l.jenis_layanan
       FROM pesanan p
       JOIN layanan l ON l.id_layanan = p.id_layanan
       WHERE p.kode_pesanan = $1
       FOR UPDATE`,
      [kodePesanan],
    );

    if (pesananRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    const pesanan = pesananRes.rows[0];
    const isServis = pesanan.jenis_layanan === 'Servis';
    const isKonveksi = pesanan.jenis_layanan === 'Konveksi';

    if (req.user.role === 'teknisi' && !isServis) {
      await client.query('ROLLBACK');
      return sendError(res, 403, 'Role teknisi hanya dapat mengubah pesanan Servis.');
    }
    if (req.user.role === 'konveksi' && !isKonveksi) {
      await client.query('ROLLBACK');
      return sendError(res, 403, 'Role konveksi hanya dapat mengubah pesanan Konveksi.');
    }

    if (rawStatus === 'Dikonfirmasi') {
      status = isKonveksi ? 'Menunggu Pembayaran DP' : 'Diproses';
    }

    const allowedTargets = STATUS_TRANSITIONS[pesanan.jenis_layanan]?.[pesanan.status] || [];
    const isEditingDiproses = status === pesanan.status && status === 'Diproses';
    if (!isEditingDiproses && !allowedTargets.includes(status)) {
      await client.query('ROLLBACK');
      return sendError(
        res,
        400,
        `Status tidak dapat diubah dari ${pesanan.status} ke ${status}.`,
      );
    }

    const isConfirmingFromWaiting =
      ['Menunggu', 'Menunggu Konfirmasi'].includes(pesanan.status) &&
      status !== 'Ditolak' &&
      status !== 'Menunggu Konfirmasi';
    const confirmationTarget =
      (isServis && status === 'Diproses') ||
      (isKonveksi && (status === 'Menunggu Pembayaran DP' || status === 'Diproses'));

    let jadwalKonfirmasi = pesanan.jadwal_konfirmasi || null;
    let estimasiHari = pesanan.estimasi_hari;
    let catatanKonfirmasi = pesanan.catatan_konfirmasi || null;
    let hargaFinal = pesanan.harga_final_rp;
    let nominalDp = pesanan.nominal_dp;
    let buktiDpUrl = pesanan.bukti_dp_url || null;
    let jumlahDibayar = pesanan.jumlah_dibayar;
    let waktuUploadDp = pesanan.waktu_upload_dp || null;
    let dpTerverifikasi = pesanan.dp_terverifikasi === true;
    let alasanTolakDp = pesanan.alasan_tolak_dp || null;

    if (confirmationTarget) {
      const incomingJadwal = String(
        body.jadwal_konfirmasi ?? body.jam_kedatangan ?? body.jadwal ?? '',
      )
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 200);
      if (isServis) {
        if (!incomingJadwal && isConfirmingFromWaiting) {
          await client.query('ROLLBACK');
          return sendError(res, 400, 'Isi jam pasti kedatangan atau arahan loket.');
        }
        if (incomingJadwal) jadwalKonfirmasi = incomingJadwal;
      }

      const incomingEstimasi = body.estimasi_hari;
      const parsedEstimasi = Number(incomingEstimasi);
      if (incomingEstimasi !== undefined && incomingEstimasi !== null && incomingEstimasi !== '') {
        if (!Number.isInteger(parsedEstimasi) || parsedEstimasi < 1 || parsedEstimasi > 365) {
          await client.query('ROLLBACK');
          return sendError(res, 400, 'Estimasi hari pengerjaan harus bilangan bulat 1 sampai 365.');
        }
        estimasiHari = parsedEstimasi;
      } else if (isConfirmingFromWaiting && !estimasiHari) {
        await client.query('ROLLBACK');
        return sendError(res, 400, 'Isi estimasi lama pengerjaan dalam hari.');
      }

      const incomingCatatan = String(body.catatan_konfirmasi ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 500);
      if (incomingCatatan) catatanKonfirmasi = incomingCatatan;

      if (isKonveksi) {
        const incomingFinal = body.harga_final_rp ?? body.total_harga_rp;
        if (incomingFinal !== undefined && incomingFinal !== null && incomingFinal !== '') {
          const parsedFinal = Number(incomingFinal);
          if (!Number.isFinite(parsedFinal) || parsedFinal < 0) {
            await client.query('ROLLBACK');
            return sendError(res, 400, 'Harga final harus nominal 0 atau lebih.');
          }
          hargaFinal = Math.round(parsedFinal);
        } else if (hargaFinal === null || hargaFinal === undefined) {
          hargaFinal = Number(pesanan.total_harga_rp) || 0;
        }
        nominalDp = nominalDpFrom(hargaFinal);
        if (isConfirmingFromWaiting) {
          buktiDpUrl = null;
          jumlahDibayar = null;
          waktuUploadDp = null;
          dpTerverifikasi = false;
          alasanTolakDp = null;
        }
      }
    }

    if (
      isKonveksi &&
      status === 'Diproses' &&
      Number(nominalDp) > 0 &&
      dpTerverifikasi !== true
    ) {
      await client.query('ROLLBACK');
      return sendError(res, 400, 'Verifikasi bukti pembayaran DP terlebih dahulu.');
    }

    if (status === 'Selesai') {
      const docs = await client.query(
        `SELECT id FROM dokumentasi_testimoni
         WHERE kode_pesanan = $1 AND dibuat_oleh = $2 AND status IN ('pending', 'approved')
         LIMIT 1`,
        [kodePesanan, req.user.role],
      );
      if (docs.rows.length === 0) {
        await client.query('ROLLBACK');
        return sendError(
          res,
          400,
          'Unggah dokumentasi pengerjaan terlebih dahulu sebelum menandai pesanan Selesai.',
        );
      }
      if (isKonveksi && Number(pesanan.nominal_dp) > 0 && !pesanan.dp_terverifikasi) {
        await client.query('ROLLBACK');
        return sendError(res, 400, 'Verifikasi bukti pembayaran DP terlebih dahulu.');
      }
    }

    if (status === 'Menunggu Konfirmasi') {
      jadwalKonfirmasi = null;
      estimasiHari = null;
      if (isKonveksi) {
        hargaFinal = null;
        nominalDp = null;
        buktiDpUrl = null;
        jumlahDibayar = null;
        waktuUploadDp = null;
        dpTerverifikasi = false;
        alasanTolakDp = null;
      }
    }

    const alasanDitolak =
      status === 'Ditolak'
        ? String(body.alasan_ditolak ?? body.alasan ?? '')
            .trim()
            .slice(0, 500) || null
        : null;

    await client.query(
      `UPDATE pesanan
       SET status = $1,
           dikonfirmasi_oleh = $2,
           alasan_ditolak = $4,
           jadwal_konfirmasi = $5,
           estimasi_hari = $6,
           catatan_konfirmasi = $7,
           harga_final_rp = $8,
           nominal_dp = $9,
           jumlah_dibayar = $10,
           bukti_dp_url = $11,
           waktu_upload_dp = $12,
           dp_terverifikasi = $13,
           alasan_tolak_dp = $14
       WHERE kode_pesanan = $3`,
      [
        status,
        req.admin.id_admin,
        kodePesanan,
        alasanDitolak,
        jadwalKonfirmasi,
        estimasiHari,
        catatanKonfirmasi,
        hargaFinal,
        nominalDp,
        jumlahDibayar,
        buktiDpUrl,
        waktuUploadDp,
        dpTerverifikasi,
        alasanTolakDp,
      ],
    );

    const detail = await getPesananByKode(kodePesanan, client);
    await client.query('COMMIT');
    res.json(sanitizeOrderForRole(detail, req.user.role));

    if (detail && status === 'Diproses' && isServis) {
      if (jadwalKonfirmasi) sendScheduleNotification(detail, jadwalKonfirmasi);
      const extra = [];
      if (jadwalKonfirmasi) extra.push(`Jadwal Kedatangan: ${jadwalKonfirmasi}`);
      if (detail.estimasi_hari) {
        extra.push(`Estimasi selesai: ± ${detail.estimasi_hari} hari kerja`);
      }
      sendCustomerConfirmationEmail(detail, extra, 'Pesanan servis dikonfirmasi');
    } else if (detail && status === 'Menunggu Pembayaran DP' && isKonveksi) {
      const qris = await getQrisSettings();
      sendKonveksiDpEmail(detail, qris);
    }
  } catch (err) {
    if (begun) await client.query('ROLLBACK').catch(() => {});
    if (err.code === '23505') {
      return sendError(res, 409, 'Pesanan bentrok dengan data lain. Coba kirim ulang.');
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.post(
  '/api/v1/pesanan/:kode/pembayaran',
  uploadRateLimit,
  uploadBukti.single('bukti_bayar'),
  async (req, res) => {
    const uploadedFile = req.file || null;
    const removeUploaded = () => {
      if (uploadedFile?.path) fs.unlink(uploadedFile.path, () => {});
    };
    const fail = (statusCode, message) => {
      removeUploaded();
      return sendError(res, statusCode, message);
    };

    const kodePesanan = String(req.params.kode ?? '').trim().toUpperCase();
    const metode = String(req.body?.metode ?? 'QRIS').trim();
    const catatanPembayaran =
      String(req.body?.catatan_pembayaran ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 300) || null;

    if (!['QRIS', 'Transfer'].includes(metode)) {
      return fail(400, 'Metode pembayaran harus QRIS atau Transfer.');
    }
    if (!uploadedFile) {
      return fail(400, 'Unggah foto atau screenshot bukti pembayaran.');
    }

    const client = await pool.connect();
    let begun = false;
    try {
      await client.query('BEGIN');
      begun = true;

      const pesananRes = await client.query(
        `SELECT p.*, l.jenis_layanan
         FROM pesanan p
         JOIN layanan l ON l.id_layanan = p.id_layanan
         WHERE p.kode_pesanan = $1
         FOR UPDATE`,
        [kodePesanan],
      );
      if (pesananRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return fail(404, 'Pesanan tidak ditemukan.');
      }

      const pesanan = pesananRes.rows[0];
      if (pesanan.jenis_layanan !== 'Konveksi') {
        await client.query('ROLLBACK');
        return fail(400, 'Pembayaran DP hanya berlaku untuk pesanan Konveksi.');
      }
      if (pesanan.status !== 'Menunggu Pembayaran DP') {
        await client.query('ROLLBACK');
        return fail(400, 'Pesanan ini tidak sedang menunggu pembayaran DP.');
      }

      const total = Number(pesanan.harga_final_rp ?? pesanan.total_harga_rp) || 0;
      const nominalDp = Number(pesanan.nominal_dp) || nominalDpFrom(total);
      const nominalTransfer = Number(req.body?.nominal_transfer);
      if (!Number.isFinite(nominalTransfer) || nominalTransfer < nominalDp) {
        await client.query('ROLLBACK');
        return fail(
          400,
          `Nominal transfer minimal ${formatEmailRupiah(nominalDp)} (DP 50%).`,
        );
      }

      const buktiUrl = `/uploads/bukti/${uploadedFile.filename}`;
      await client.query(
        `UPDATE pesanan
         SET jumlah_dibayar = $1,
             bukti_dp_url = $2,
             catatan_pembayaran = $3,
             waktu_upload_dp = NOW(),
             dp_terverifikasi = FALSE,
             alasan_tolak_dp = NULL
         WHERE kode_pesanan = $4`,
        [Math.round(nominalTransfer), buktiUrl, catatanPembayaran, kodePesanan],
      );

      const detail = await getPesananByKode(kodePesanan, client);
      await client.query('COMMIT');
      res.json({ ...detail, menunggu_verifikasi_dp: true });
    } catch (err) {
      if (begun) await client.query('ROLLBACK').catch(() => {});
      removeUploaded();
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
  },
);

app.patch(
  '/api/v1/pesanan/:kode/pembayaran',
  authMiddleware,
  requireRole('admin'),
  async (req, res) => {
    const kodePesanan = String(req.params.kode ?? '').trim().toUpperCase();
    const aksi = String(req.body?.aksi ?? '').trim().toLowerCase();
    const alasan = String(req.body?.alasan ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300);

    if (!['verifikasi', 'tolak'].includes(aksi)) {
      return sendError(res, 400, 'Aksi harus verifikasi atau tolak.');
    }
    if (aksi === 'tolak' && !alasan) {
      return sendError(res, 400, 'Isi alasan singkat penolakan bukti DP.');
    }

    try {
      const pesanan = await getPesananByKode(kodePesanan);
      if (!pesanan) return sendError(res, 404, 'Pesanan tidak ditemukan.');
      if (pesanan.jenis_layanan !== 'Konveksi') {
        return sendError(res, 400, 'Verifikasi DP hanya berlaku untuk pesanan Konveksi.');
      }
      if (!pesanan.bukti_dp_url) {
        return sendError(res, 400, 'Pelanggan belum mengunggah bukti pembayaran DP.');
      }

      if (aksi === 'verifikasi') {
        await pool.query(
          `UPDATE pesanan
           SET dp_terverifikasi = TRUE,
               status = 'Diproses',
               alasan_tolak_dp = NULL
           WHERE kode_pesanan = $1`,
          [kodePesanan],
        );
      } else {
        await pool.query(
          `UPDATE pesanan
           SET bukti_dp_url = NULL,
               jumlah_dibayar = NULL,
               waktu_upload_dp = NULL,
               dp_terverifikasi = FALSE,
               alasan_tolak_dp = $1
           WHERE kode_pesanan = $2`,
          [alasan, kodePesanan],
        );
      }

      const detail = await getPesananByKode(kodePesanan);
      res.json(detail);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

app.get('/api/v1/pengaturan/qris', async (req, res) => {
  try {
    res.json(await getQrisSettings());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post(
  '/api/v1/pengaturan/qris',
  authMiddleware,
  requireRole('admin'),
  uploadQris.single('qris'),
  async (req, res) => {
    const uploadedFile = req.file || null;
    const removeUploaded = () => {
      if (uploadedFile?.path) fs.unlink(uploadedFile.path, () => {});
    };

    try {
      const namaMerchant =
        String(req.body?.nama_merchant ?? '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 120) || 'INFORSA STORE';
      const rekening = String(req.body?.rekening_alternatif ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 300);
      const qrisUrl = uploadedFile ? `/uploads/qris/${uploadedFile.filename}` : null;

      await pool.query(
        `INSERT INTO pengaturan_toko (id_pengaturan, qris_url, nama_merchant, rekening_alternatif, updated_at)
         VALUES ('utama', $1, $2, $3, NOW())
         ON CONFLICT (id_pengaturan) DO UPDATE SET
           qris_url = COALESCE(EXCLUDED.qris_url, pengaturan_toko.qris_url),
           nama_merchant = EXCLUDED.nama_merchant,
           rekening_alternatif = EXCLUDED.rekening_alternatif,
           updated_at = NOW()`,
        [qrisUrl, namaMerchant, rekening || null],
      );

      res.json(await getQrisSettings());
    } catch (err) {
      removeUploaded();
      res.status(500).json({ error: err.message });
    }
  },
);




app.post('/api/v1/ai/chat', async (req, res) => {
  try {
    const message = String(req.body?.message ?? '').trim();

    // Validasi pesan customer
    if (!message) {
      return res.status(400).json({
        error: 'Pesan tidak boleh kosong.',
      });
    }

    if (message.length > 600) {
      return res.status(400).json({
        error: 'Pesan terlalu panjang. Maksimal 600 karakter.',
      });
    }

    // Normalisasi teks
    const normalize = (value) =>
      String(value ?? '')
        .toLocaleLowerCase('id-ID')
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const normalizedMessage = normalize(message);
    const searchableMessage = ` ${normalizedMessage} `;

    // Ambil layanan aktif dari tabel layanan
    const serviceResult = await pool.query(`
      SELECT
        id_layanan,
        kode_layanan,
        nama_layanan,
        jenis_layanan,
        kategori_perangkat,
        sub_kategori,
        harga_rp,
        harga_mulai
      FROM layanan
      WHERE aktif = TRUE
      ORDER BY id_layanan ASC
    `);

    const services = serviceResult.rows;

    // Ambil keyword aktif langsung dari database
    const keywordResult = await pool.query(`
      SELECT
        kl.id_layanan,
        kl.keyword
      FROM keyword_layanan AS kl
      INNER JOIN layanan AS l
        ON l.id_layanan = kl.id_layanan
      WHERE kl.aktif = TRUE
        AND l.aktif = TRUE
      ORDER BY kl.id_layanan ASC, kl.id_keyword ASC
    `);

    const matchedIds = new Set();

    // Cocokkan keyword dari database dengan pesan customer
    for (const row of keywordResult.rows) {
      const keyword = normalize(row.keyword);

      if (!keyword) continue;

      if (searchableMessage.includes(` ${keyword} `)) {
        matchedIds.add(String(row.id_layanan).trim());
      }
    }

    // Pencocokan tambahan berdasarkan nama, kode,
    // kategori, dan subkategori layanan
    for (const service of services) {
      const fields = [
        service.nama_layanan,
        service.kode_layanan,
        service.kategori_perangkat,
        service.sub_kategori,
      ];

      const matched = fields.some((field) => {
        const value = normalize(field);
        return value && searchableMessage.includes(` ${value} `);
      });

      if (matched) {
        matchedIds.add(String(service.id_layanan).trim());
      }
    }

    // Ambil layanan yang cocok
    const recommendations = services.filter((service) =>
      matchedIds.has(String(service.id_layanan).trim())
    );

    let reply;

    if (recommendations.length > 0) {
      const serviceNames = recommendations
        .map((service) => service.nama_layanan)
        .join(', ');

      reply = `Berdasarkan kebutuhan yang kamu sampaikan, berikut rekomendasi layanan INFORSA STORE yang sesuai: ${serviceNames}. Silakan pilih layanan tersebut untuk melihat detail dan melanjutkan pemesanan.`;
    } else {
      reply =
        'Maaf, saya belum menemukan layanan yang sesuai dengan kebutuhanmu. Bisa jelaskan lebih detail produk atau kendala perangkat yang kamu alami?';
    }

    return res.json({
      success: true,
      mode: 'dummy-ai',
      message,
      reply,
      recommendations,
    });
  } catch (err) {
    console.error('Dummy AI error:', err);

    return res.status(500).json({
      error: 'Maaf, asisten virtual sedang mengalami kendala.',
    });
  }
});


// ----------------------------------------------------------------- staff API

app.post('/api/v1/auth/login', loginRateLimit, async (req, res) => {
  const body = req.body || {};
  const username = String(body.username ?? '').trim();
  const password = String(body.password ?? '');

  if (!username || !password) {
    return sendError(res, 400, 'Username dan password wajib diisi.');
  }

  try {
    const result = await pool.query(
      `SELECT a.id_admin, a.username, a.password_hash, a.role, a.id_teknisi,
              t.nama_teknisi
       FROM admin a
       LEFT JOIN teknisi t ON t.id_teknisi = a.id_teknisi
       WHERE a.username = $1`,
      [username],
    );
    if (result.rows.length === 0) {
      return sendError(res, 401, 'Username atau password salah.');
    }

    const admin = result.rows[0];
    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) return sendError(res, 401, 'Username atau password salah.');

    if (!STAFF_ROLES.includes(admin.role)) {
      return sendError(res, 403, 'Role akun staf tidak valid.');
    }

    const token = jwt.sign(
      {
        id_admin: admin.id_admin,
        username: admin.username,
        role: admin.role,
        id_teknisi: admin.id_teknisi,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    );

    res.json({
      token,
      admin: {
        id_admin: admin.id_admin,
        username: admin.username,
        role: admin.role,
        id_teknisi: admin.id_teknisi,
        nama_teknisi: admin.nama_teknisi,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/auth/me', authMiddleware, (req, res) => {
  res.json({ admin: req.user });
});

app.get('/api/v1/statistik/ringkasan', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const [summaryRes, topRes, laneRes, monthlyRes, recentRes] = await Promise.all([
      pool.query(`
        SELECT
          COUNT(*)::int AS total_orders,
          COALESCE(SUM(COALESCE(p.harga_final_rp, p.total_harga_rp)) FILTER (WHERE p.status IN ('Diproses', 'Selesai')), 0)::int
            AS total_revenue_rp,
          COUNT(*) FILTER (WHERE p.status = 'Menunggu Konfirmasi')::int AS menunggu,
          COUNT(*) FILTER (WHERE p.status = 'Menunggu Pembayaran DP')::int AS menunggu_pembayaran,
          COUNT(*) FILTER (WHERE p.status = 'Diproses')::int AS dikonfirmasi,
          COUNT(*) FILTER (WHERE p.status = 'Selesai')::int AS selesai,
          COUNT(*) FILTER (WHERE p.status = 'Ditolak')::int AS ditolak
        FROM pesanan p
      `),
      pool.query(`
        SELECT
          l.nama_layanan,
          l.jenis_layanan,
          l.sub_kategori,
          COUNT(*)::int AS jumlah,
          COALESCE(SUM(COALESCE(p.harga_final_rp, p.total_harga_rp)) FILTER (WHERE p.status IN ('Diproses', 'Selesai')), 0)::int
            AS pendapatan_rp
        FROM pesanan p
        JOIN layanan l ON l.id_layanan = p.id_layanan
        GROUP BY l.nama_layanan, l.jenis_layanan, l.sub_kategori
        ORDER BY jumlah DESC, pendapatan_rp DESC
        LIMIT 6
      `),
      pool.query(`
        SELECT
          CASE
            WHEN l.jenis_layanan = 'Servis' THEN 'Servis'
            WHEN l.id_layanan = 'L14' THEN 'PDH'
            WHEN l.id_layanan = 'L13' THEN 'Lanyard'
            ELSE 'Konveksi Lain'
          END AS lane,
          COUNT(*)::int AS jumlah,
          COALESCE(SUM(COALESCE(p.harga_final_rp, p.total_harga_rp)) FILTER (WHERE p.status IN ('Diproses', 'Selesai')), 0)::int
            AS pendapatan_rp
        FROM pesanan p
        JOIN layanan l ON l.id_layanan = p.id_layanan
        GROUP BY 1
      `),
      pool.query(`
        SELECT
          to_char(date_trunc('month', p.tanggal_pesan), 'YYYY-MM') AS bulan,
          COUNT(*)::int AS jumlah,
          COALESCE(SUM(COALESCE(p.harga_final_rp, p.total_harga_rp)) FILTER (WHERE p.status IN ('Diproses', 'Selesai')), 0)::int
            AS pendapatan_rp
        FROM pesanan p
        GROUP BY 1
        ORDER BY 1 ASC
      `),
      pool.query(`
        SELECT
          p.kode_pesanan,
          p.nama_customer,
          l.nama_layanan,
          l.jenis_layanan,
          p.status,
          COALESCE(p.harga_final_rp, p.total_harga_rp) AS total_harga_rp,
          to_char(p.tanggal_pesan, 'YYYY-MM-DD') AS tanggal_pesan,
          p.created_at
        FROM pesanan p
        JOIN layanan l ON l.id_layanan = p.id_layanan
        ORDER BY p.created_at DESC, p.kode_pesanan DESC
        LIMIT 5
      `),
    ]);

    const summary = summaryRes.rows[0];
    const laneMap = new Map(laneRes.rows.map((row) => [row.lane, row]));
    const lanes = ['Servis', 'PDH', 'Lanyard', 'Konveksi Lain'].map((lane) => {
      const row = laneMap.get(lane);
      return {
        lane,
        jumlah: row?.jumlah || 0,
        pendapatan_rp: row?.pendapatan_rp || 0,
      };
    });

    res.json({
      total_revenue_rp: summary.total_revenue_rp,
      total_orders: summary.total_orders,
      status: {
        menunggu: summary.menunggu,
        menunggu_pembayaran: summary.menunggu_pembayaran,
        dikonfirmasi: summary.dikonfirmasi,
        selesai: summary.selesai,
        ditolak: summary.ditolak,
      },
      top_layanan: topRes.rows,
      lanes,
      monthly: monthlyRes.rows,
      recent_orders: recentRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/users', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id_admin, a.nama, a.username, a.role, a.id_teknisi,
              t.nama_teknisi, a.created_at
       FROM admin a
       LEFT JOIN teknisi t ON t.id_teknisi = a.id_teknisi
       ORDER BY a.id_admin ASC`,
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/users', authMiddleware, requireRole('admin'), async (req, res) => {
  const body = req.body || {};
  const nama = String(body.nama ?? '').trim();
  const username = String(body.username ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  const role = String(body.role ?? '').trim().toLowerCase();

  if (!nama || nama.length > 80) {
    return sendError(res, 400, 'Nama wajib diisi, maksimal 80 karakter.');
  }
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    return sendError(
      res,
      400,
      'Username 3-40 karakter, hanya huruf kecil, angka, titik, garis bawah, atau strip.',
    );
  }
  if (password.length < 6 || password.length > 100) {
    return sendError(res, 400, 'Password minimal 6 karakter.');
  }
  if (!STAFF_ROLES.includes(role)) {
    return sendError(res, 400, 'Role harus admin, teknisi, atau konveksi.');
  }

  try {
    const exists = await pool.query('SELECT 1 FROM admin WHERE username = $1', [username]);
    if (exists.rows.length > 0) {
      return sendError(res, 409, 'Username sudah dipakai.');
    }

    let idTeknisi = null;
    if (role === 'teknisi') {
      const t = await pool.query('SELECT id_teknisi FROM teknisi ORDER BY id_teknisi ASC LIMIT 1');
      idTeknisi = t.rows[0]?.id_teknisi || null;
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO admin (nama, username, password_hash, role, id_teknisi)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id_admin, nama, username, role, id_teknisi, created_at`,
      [nama, username, hash, role, idTeknisi],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/v1/users/:id/password', authMiddleware, requireRole('admin'), async (req, res) => {
  const id = parseId(req.params.id);
  const password = String(req.body?.password ?? '');
  if (!id) return sendError(res, 400, 'ID akun tidak valid.');
  if (password.length < 6 || password.length > 100) {
    return sendError(res, 400, 'Password minimal 6 karakter.');
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'UPDATE admin SET password_hash = $1 WHERE id_admin = $2 RETURNING id_admin, username',
      [hash, id],
    );
    if (result.rows.length === 0) return sendError(res, 404, 'Akun tidak ditemukan.');
    res.json({ id_admin: id, reset: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/v1/users/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return sendError(res, 400, 'ID akun tidak valid.');
  if (id === req.user.id_admin) {
    return sendError(res, 400, 'Tidak dapat menghapus akun yang sedang dipakai.');
  }
  try {
    const result = await pool.query('DELETE FROM admin WHERE id_admin = $1 RETURNING id_admin', [
      id,
    ]);
    if (result.rows.length === 0) return sendError(res, 404, 'Akun tidak ditemukan.');
    res.json({ id_admin: id, removed: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/api/v1', (req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint lama tidak tersedia. Gunakan prefix /api/v1.' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Handler untuk JSON yang rusak (SyntaxError)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Format data JSON tidak valid.' });
  }

  if (err instanceof multer.MulterError) {
    const isFoto = ['foto', 'bukti_bayar', 'qris'].includes(err.field);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: isFoto ? 'Ukuran gambar maksimal 5 MB.' : 'Ukuran file desain maksimal 15 MB.',
      });
    }
    return res.status(400).json({ error: isFoto ? 'Gambar tidak valid.' : 'File desain tidak valid.' });
  }

  if (err.status === 400) {
    return res.status(400).json({ error: err.message });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
  });
});

if (require.main === module) {
  ensureSchema()
    .catch((err) => {
      console.error('Peringatan skema awal:', err.message);
    })
    .finally(() => {
      app.listen(PORT, () => {
        console.log(`Server Backend INFORSA STORE berjalan di http://localhost:${PORT}`);
      });
    });
}

module.exports = app;
