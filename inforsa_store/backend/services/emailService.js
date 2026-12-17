'use strict';

const fs = require('fs');
const path = require('path');
const pool = require('../db');
const { generateOrderConfirmation } = require('./aiService');

let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch {
  nodemailer = null;
}

const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');
const NAVY = '#0F172A';
const NAVY_SOFT = '#1E293B';
const ACCENT = '#2563EB';

const SESI_LABEL = {
  Pagi: 'Pagi · 09.00–12.00 WITA',
  Siang: 'Siang · 13.00–15.30 WITA',
  Sore: 'Sore · 15.30–17.30 WITA',
};

let transporter;

function getTransporter() {
  if (transporter !== undefined) return transporter;

  const host = String(process.env.SMTP_HOST || '').trim();
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASS || '').trim();

  if (!nodemailer || !host || !user || !pass) {
    transporter = null;
    return transporter;
  }

  const port = Number(process.env.SMTP_PORT) || 587;
  const secureSetting = String(process.env.SMTP_SECURE || '').trim().toLowerCase();

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: secureSetting ? ['true', '1', 'yes'].includes(secureSetting) : port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    tls: {
      rejectUnauthorized: process.env.SMTP_TLS_REJECT_UNAUTHORIZED !== 'false',
    },
  });

  return transporter;
}

function isSmtpConfigured() {
  return Boolean(
    nodemailer &&
      String(process.env.SMTP_HOST || '').trim() &&
      String(process.env.SMTP_USER || '').trim() &&
      String(process.env.SMTP_PASS || '').trim(),
  );
}

async function verifyTransporter() {
  const transport = getTransporter();
  if (!transport) {
    return {
      ok: false,
      error: 'SMTP belum dikonfigurasi. Isi SMTP_HOST, SMTP_USER, dan SMTP_PASS.',
    };
  }

  try {
    await transport.verify();
    return { ok: true, error: '' };
  } catch (error) {
    console.error('[EmailService]', 'Verifikasi SMTP gagal:', error?.message || error);
    return { ok: false, error: error?.message || String(error) };
  }
}

function fromAddress() {
  return process.env.SMTP_FROM || process.env.SMTP_USER;
}

async function sendMail(options) {
  const transport = getTransporter();
  if (!transport) {
    console.error(
      '[EmailService]',
      'SMTP belum dikonfigurasi. Email dilewati tanpa mengganggu transaksi.',
    );
    return { ok: false, error: 'SMTP belum dikonfigurasi.' };
  }
  if (!options?.to) {
    console.error('[EmailService]', 'Alamat email tujuan kosong. Email dilewati.');
    return { ok: false, error: 'Alamat email tujuan kosong.' };
  }

  try {
    const info = await transport.sendMail({ from: fromAddress(), ...options });
    console.info('[EmailService]', `Terkirim ke ${options.to} (${info?.messageId || 'ok'})`);
    return { ok: true, error: '' };
  } catch (error) {
    console.error(
      '[EmailService]',
      `Gagal mengirim email ke ${options.to}:`,
      error?.message || error,
    );
    return { ok: false, error: error?.message || String(error) };
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function formatRupiah(value) {
  const digits = String(Math.round(Number(value) || 0));
  return `Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

function ticketUrl(kodePesanan) {
  const appUrl = String(process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const params = new URLSearchParams({ kode: String(kodePesanan || '') });
  return `${appUrl}/tiket?${params.toString()}`;
}

function parseSizes(value) {
  if (value && typeof value === 'object') return value;
  if (typeof value !== 'string') return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function sizeSummary(order) {
  const sizes = parseSizes(order?.detail_ukuran);
  if (!sizes) return `${order?.jumlah || 0} pcs`;

  const details = Object.entries(sizes)
    .filter(([, jumlah]) => Number(jumlah) > 0)
    .map(([ukuran, jumlah]) => `${ukuran} ${jumlah}`)
    .join(' · ');

  return details ? `${details} (total ${order?.jumlah || 0} pcs)` : `${order?.jumlah || 0} pcs`;
}

function serviceSummary(order) {
  const daftar = Array.isArray(order?.daftar_layanan) ? order.daftar_layanan : [];
  if (order?.jenis_layanan === 'Servis' && daftar.length > 0) {
    return daftar
      .map((item) => String(item?.nama || '').trim())
      .filter(Boolean)
      .join(', ');
  }
  return order?.nama_layanan || '-';
}

function orderTotal(order) {
  return Number(order?.harga_final_rp ?? order?.total_harga_rp) || 0;
}

function dpNominal(order) {
  return Number(order?.nominal_dp) || Math.ceil(orderTotal(order) * 0.5);
}

function renderRows(rows) {
  return rows
    .filter((row) => row && row[1] !== undefined && row[1] !== null && row[1] !== '')
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:9px 0;vertical-align:top;width:42%;font-size:13px;line-height:1.5;color:#64748b;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:9px 0;vertical-align:top;font-size:14px;line-height:1.55;color:#0f172a;font-weight:600;">
            ${escapeHtml(value)}
          </td>
        </tr>`,
    )
    .join('');
}

function renderLayout({
  preheader = '',
  title,
  intro = '',
  rows = [],
  paragraphs = [],
  action = null,
  extraHtml = '',
  footerNote = 'Email ini dikirim otomatis oleh sistem INFORSA STORE.',
}) {
  const paragraphsHtml = paragraphs
    .filter(Boolean)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 14px;font-size:14px;line-height:1.7;color:#334155;">${escapeHtml(paragraph)}</p>`,
    )
    .join('');

  const actionHtml = action
    ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 8px;">
        <tr>
          <td style="border-radius:10px;background:${ACCENT};">
            <a href="${escapeHtml(action.href)}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:700;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:10px;">
              ${escapeHtml(action.label)}
            </a>
          </td>
        </tr>
      </table>`
    : '';

  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${escapeHtml(title)}</title>
    <style>
      @media only screen and (max-width: 600px) {
        .email-shell { padding: 12px 8px !important; }
        .email-body { padding: 22px 18px !important; }
        .email-header, .email-footer { padding-left: 18px !important; padding-right: 18px !important; }
        .email-title { font-size: 21px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f1f5f9;-webkit-text-size-adjust:100%;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${escapeHtml(preheader)}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;">
      <tr>
        <td class="email-shell" align="center" style="padding:28px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
            <tr>
              <td class="email-header" style="background:${NAVY};padding:24px 28px;border-bottom:4px solid ${ACCENT};">
                <div style="font-size:18px;font-weight:800;letter-spacing:0.08em;color:#ffffff;">INFORSA STORE</div>
                <div style="margin-top:4px;font-size:12px;letter-spacing:0.04em;color:#94a3b8;">Servis &amp; Konveksi</div>
              </td>
            </tr>
            <tr>
              <td class="email-body" style="padding:30px 28px;">
                <h1 class="email-title" style="margin:0 0 14px;font-size:24px;line-height:1.3;color:${NAVY};">
                  ${escapeHtml(title)}
                </h1>
                ${intro ? `<p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:#475569;">${escapeHtml(intro)}</p>` : ''}
                ${
                  rows.length
                    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
                        ${renderRows(rows)}
                      </table>`
                    : ''
                }
                ${paragraphsHtml}
                ${extraHtml}
                ${actionHtml}
              </td>
            </tr>
            <tr>
              <td class="email-footer" style="background:${NAVY_SOFT};padding:18px 28px;">
                <p style="margin:0 0 4px;font-size:12px;line-height:1.6;color:#cbd5e1;">${escapeHtml(footerNote)}</p>
                <p style="margin:0;font-size:12px;line-height:1.6;color:#94a3b8;">INFORSA STORE · Makassar</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderPlainText({ title, intro = '', rows = [], paragraphs = [], action = null, footerNote }) {
  const lines = [title, '', intro].filter((line) => line !== undefined && line !== '');
  if (rows.length) {
    lines.push('');
    for (const [label, value] of rows) {
      if (value === undefined || value === null || value === '') continue;
      lines.push(`${label}: ${value}`);
    }
  }
  if (paragraphs.length) {
    lines.push('');
    lines.push(...paragraphs.filter(Boolean));
  }
  if (action) {
    lines.push('');
    lines.push(`${action.label}: ${action.href}`);
  }
  if (footerNote) {
    lines.push('', footerNote);
  }
  return lines.join('\n');
}

async function loadQrisAttachment(qris) {
  if (qris?.qris_placeholder) return null;
  const qrisUrl = String(qris?.qris_url || '');
  if (!qrisUrl.startsWith('/uploads/')) return null;

  const rel = qrisUrl.replace(/^\/uploads\//, '');
  const parts = rel.split('/');
  if (parts.length === 2) {
    try {
      const res = await pool.query(
        'SELECT filename, mime_type, data FROM uploaded_files WHERE folder = $1 AND filename = $2',
        [parts[0], parts[1]],
      );
      if (res.rows.length > 0 && res.rows[0].data) {
        return {
          filename: res.rows[0].filename,
          content: res.rows[0].data,
          contentType: res.rows[0].mime_type || undefined,
        };
      }
    } catch {
      // Fall back to disk if uploaded_files is unavailable.
    }
  }

  const localPath = path.join(UPLOAD_ROOT, rel);
  if (!fs.existsSync(localPath)) return null;

  return { filename: path.basename(localPath), path: localPath };
}

function baseOrderRows(order) {
  const rows = [
    ['Kode Tiket', order.kode_pesanan],
    ['Nama Pemesan', order.nama_customer],
    ['Layanan', `${order.nama_layanan || '-'} (${order.jenis_layanan || '-'})`],
    ['Ringkasan', serviceSummary(order)],
  ];

  if (order.jenis_layanan === 'Servis') {
    if (order.perangkat) rows.push(['Perangkat', order.perangkat]);
    if (order.tanggal_rencana) {
      rows.push([
        'Rencana Datang',
        `${order.tanggal_rencana} · ${SESI_LABEL[order.sesi_kedatangan] || order.sesi_kedatangan || '-'}`,
      ]);
    }
  } else {
    if (order.bahan) rows.push(['Bahan', order.bahan]);
    if (order.jumlah) rows.push(['Jumlah', sizeSummary(order)]);
  }

  if (order.jadwal_konfirmasi) rows.push(['Jadwal Terkonfirmasi', order.jadwal_konfirmasi]);
  if (order.estimasi_hari) {
    rows.push(['Estimasi Pengerjaan', `± ${order.estimasi_hari} hari kerja`]);
  }
  return rows;
}

async function resolveConfirmationIntro(order, fallbackStatus, fallbackIntro) {
  const ai = await generateOrderConfirmation({
    kode_pesanan: order.kode_pesanan,
    nama_customer: order.nama_customer,
    nama_layanan: serviceSummary(order),
    status: order.status || fallbackStatus,
  });
  return ai?.reply || fallbackIntro;
}

async function sendTicketCreated(order) {
  if (!order?.email_pelanggan) return { ok: false, error: 'Email pelanggan kosong.' };

  const rows = [
    ...baseOrderRows(order),
    ['Total Estimasi', formatRupiah(orderTotal(order))],
    ['Status', order.status || 'Menunggu Konfirmasi'],
  ];
  const link = ticketUrl(order.kode_pesanan);
  const title = `Tiket ${order.kode_pesanan} berhasil dibuat`;
  const intro = await resolveConfirmationIntro(
    order,
    'Menunggu Konfirmasi',
    'Terima kasih, pesanan Anda sudah kami terima dan sedang menunggu konfirmasi staf.',
  );
  const paragraphs = [
    'Simpan kode tiket ini. Gunakan halaman pelacakan untuk melihat status pesanan, jadwal, estimasi pengerjaan, dan informasi pembayaran.',
  ];
  const action = { label: 'Lacak Status Pesanan', href: link };
  const footerNote = 'Email ini dikirim otomatis setelah pesanan dibuat.';

  return sendMail({
    to: order.email_pelanggan,
    subject: `[INFORSA STORE] Tiket ${order.kode_pesanan} berhasil dibuat`,
    html: renderLayout({ preheader: title, title, intro, rows, paragraphs, action, footerNote }),
    text: renderPlainText({ title, intro, rows, paragraphs, action, footerNote }),
  });
}

async function sendOrderConfirmed(order, { qris } = {}) {
  if (!order?.email_pelanggan) return { ok: false, error: 'Email pelanggan kosong.' };

  const isKonveksi = order.jenis_layanan === 'Konveksi';
  const total = orderTotal(order);
  const dp = dpNominal(order);
  const rows = [
    ...baseOrderRows(order),
    ['Status', order.status],
  ];

  const paragraphs = [];
  if (!isKonveksi) {
    paragraphs.push(
      'Pesanan servis Anda telah dikonfirmasi. Silakan datang sesuai jadwal yang tertera dan tunjukkan kode tiket kepada petugas.',
    );
  }

  if (isKonveksi) {
    rows.push(['Total Biaya', formatRupiah(total)]);
    rows.push(['DP 50%', formatRupiah(dp)]);
    rows.push(['Sisa Pelunasan', formatRupiah(Math.max(0, total - dp))]);
    paragraphs.push(
      `Untuk memulai produksi, lakukan pembayaran DP 50% sebesar ${formatRupiah(dp)}. Sisa pelunasan ${formatRupiah(Math.max(0, total - dp))} dibayarkan setelah produksi selesai.`,
      `Pembayaran dapat dilakukan melalui QRIS ${qris?.nama_merchant || 'INFORSA STORE'}. Buka halaman tiket, pindai QRIS, lalu unggah foto atau screenshot bukti transfer.`,
    );
    if (qris?.rekening_alternatif) {
      paragraphs.push(`Rekening alternatif: ${qris.rekening_alternatif}`);
    }
    if (qris?.qris_url && !qris.qris_placeholder) {
      paragraphs.push('Gambar QRIS resmi juga dilampirkan pada email ini.');
    }
    paragraphs.push(
      'Setelah bukti DP diverifikasi admin, status pesanan berubah menjadi Diproses dan produksi dimulai.',
    );
  }

  const attachment = isKonveksi ? await loadQrisAttachment(qris) : null;
  const title = `Pesanan ${order.kode_pesanan} dikonfirmasi`;
  const fallbackIntro = isKonveksi
    ? 'Pesanan konveksi Anda telah dikonfirmasi. Berikut rincian jadwal, estimasi pengerjaan, dan pembayaran DP.'
    : 'Pesanan servis Anda telah dikonfirmasi. Berikut jadwal dan estimasi pengerjaannya.';
  const intro = await resolveConfirmationIntro(order, 'Dikonfirmasi', fallbackIntro);
  const action = {
    label: isKonveksi ? 'Buka Tiket & Bayar DP' : 'Lihat Detail Tiket',
    href: ticketUrl(order.kode_pesanan),
  };
  const footerNote = isKonveksi
    ? 'Email ini berisi instruksi pembayaran DP 50% untuk pesanan Konveksi.'
    : 'Email ini dikirim otomatis setelah pesanan dikonfirmasi.';

  return sendMail({
    to: order.email_pelanggan,
    subject: `[INFORSA STORE] Konfirmasi pesanan ${order.kode_pesanan}`,
    html: renderLayout({ preheader: title, title, intro, rows, paragraphs, action, footerNote }),
    text: renderPlainText({ title, intro, rows, paragraphs, action, footerNote }),
    attachments: attachment ? [attachment] : undefined,
  });
}

const REJECTION_LABEL = {
  desain: 'Desain perlu diperbaiki',
  qris: 'Bukti pembayaran perlu diperbaiki',
  lainnya: 'Pesanan perlu diperbaiki',
};

async function sendOrderRejected(
  order,
  {
    jenisPenolakan,
    catatanPenolakan,
    jenis_penolakan,
    catatan_penolakan,
  } = {},
) {
  if (!order?.email_pelanggan) return { ok: false, error: 'Email pelanggan kosong.' };

  const jenisValue =
    jenisPenolakan ?? jenis_penolakan ?? order.jenis_penolakan ?? 'lainnya';
  const jenis = REJECTION_LABEL[jenisValue] ? jenisValue : 'lainnya';
  const catatan =
    catatanPenolakan ?? catatan_penolakan ?? order.catatan_penolakan ?? '';
  const rows = [
    ['Kode Tiket', order.kode_pesanan],
    ['Nama Pemesan', order.nama_customer],
    ['Layanan', `${order.nama_layanan || '-'} (${order.jenis_layanan || '-'})`],
    ['Jenis Penolakan', REJECTION_LABEL[jenis]],
    ['Catatan Admin', catatan || order.alasan_ditolak || '-'],
  ];

  const paragraphs = [];
  if (jenis === 'desain') {
    paragraphs.push(
      'Desain yang dikirim belum dapat diproses. Unggah file desain baru melalui halaman tiket agar pesanan masuk kembali ke antrean konfirmasi.',
    );
  } else if (jenis === 'qris') {
    paragraphs.push(
      'Bukti pembayaran QRIS yang dikirim belum valid. Buka halaman tiket, pindai kembali QRIS yang tersedia, lalu unggah bukti pembayaran baru.',
    );
  } else {
    paragraphs.push(
      'Pesanan memerlukan revisi dari pelanggan. Unggah file atau dokumen yang diminta melalui halaman tiket agar pesanan masuk kembali ke antrean konfirmasi.',
    );
  }
  paragraphs.push('Status pesanan akan diperbarui otomatis setelah revisi berhasil dikirim.');

  const title = `Pesanan ${order.kode_pesanan} perlu revisi`;
  const intro = 'Admin menandai pesanan Anda perlu diperbaiki sebelum diproses.';
  const action = { label: 'Buka Tiket & Kirim Revisi', href: ticketUrl(order.kode_pesanan) };
  const footerNote = 'Email ini dikirim otomatis saat pesanan ditolak dan menunggu revisi.';

  return sendMail({
    to: order.email_pelanggan,
    subject: `[INFORSA STORE] Pesanan ${order.kode_pesanan} perlu revisi`,
    html: renderLayout({ preheader: title, title, intro, rows, paragraphs, action, footerNote }),
    text: renderPlainText({ title, intro, rows, paragraphs, action, footerNote }),
  });
}

async function sendDpVerified(order) {
  if (!order?.email_pelanggan) return { ok: false, error: 'Email pelanggan kosong.' };

  const total = orderTotal(order);
  const paid = Number(order.jumlah_dibayar) || dpNominal(order);
  const remaining = Math.max(0, total - paid);
  const rows = [
    ['Kode Tiket', order.kode_pesanan],
    ['Nama Pemesan', order.nama_customer],
    ['Layanan', order.nama_layanan || '-'],
    ['DP Terverifikasi', formatRupiah(paid)],
    ['Total Biaya', formatRupiah(total)],
    ['Sisa Pelunasan', remaining > 0 ? formatRupiah(remaining) : 'Lunas'],
  ];
  if (order.estimasi_hari) {
    rows.push(['Estimasi Pengerjaan', `± ${order.estimasi_hari} hari kerja`]);
  }

  const title = `DP ${order.kode_pesanan} terverifikasi`;
  const intro = 'Pembayaran DP 50% Anda telah kami verifikasi. Produksi pesanan sedang berjalan.';
  const paragraphs = [
    remaining > 0
      ? `Sisa pelunasan sebesar ${formatRupiah(remaining)} dapat dibayarkan saat pengambilan pesanan atau sesuai arahan admin.`
      : 'Pembayaran pesanan Anda sudah lunas.',
    'Pantau perkembangan pesanan melalui halaman tiket. Kami akan mengirim email lagi saat pesanan selesai.',
  ];
  const action = { label: 'Pantau Status Pesanan', href: ticketUrl(order.kode_pesanan) };
  const footerNote = 'Email ini dikirim otomatis setelah bukti DP diverifikasi.';

  return sendMail({
    to: order.email_pelanggan,
    subject: `[INFORSA STORE] DP ${order.kode_pesanan} terverifikasi`,
    html: renderLayout({ preheader: title, title, intro, rows, paragraphs, action, footerNote }),
    text: renderPlainText({ title, intro, rows, paragraphs, action, footerNote }),
  });
}

async function sendOrderCompleted(order) {
  if (!order?.email_pelanggan) return { ok: false, error: 'Email pelanggan kosong.' };

  const total = orderTotal(order);
  const paid = Number(order.jumlah_dibayar) || 0;
  const remaining = Math.max(0, total - paid);
  const rows = [
    ['Kode Tiket', order.kode_pesanan],
    ['Nama Pemesan', order.nama_customer],
    ['Layanan', order.nama_layanan || '-'],
    ['Total Biaya', formatRupiah(total)],
    ['Sudah Dibayar', formatRupiah(paid)],
    ['Sisa Pelunasan', remaining > 0 ? formatRupiah(remaining) : 'Lunas'],
  ];

  const title = `Pesanan ${order.kode_pesanan} selesai`;
  const intro =
    order.jenis_layanan === 'Konveksi'
      ? 'Pesanan konveksi Anda telah rampung dan siap diserahkan.'
      : 'Servis Anda telah rampung dan siap diambil.';
  const paragraphs = [];
  if (remaining > 0) {
    paragraphs.push(
      `Sisa pelunasan sebesar ${formatRupiah(remaining)} dapat diselesaikan saat pengambilan pesanan di loket INFORSA STORE.`,
    );
  } else {
    paragraphs.push('Pembayaran pesanan Anda sudah lunas.');
  }
  paragraphs.push(
    'Silakan ambil pesanan di loket INFORSA STORE pada jam operasional dengan menunjukkan kode tiket. Untuk pengiriman, tim kami akan menghubungi Anda untuk mengatur waktu dan biaya kirim.',
    'Terima kasih telah mempercayakan pesanan Anda kepada INFORSA STORE.',
  );
  const action = { label: 'Lihat Detail Tiket', href: ticketUrl(order.kode_pesanan) };
  const footerNote = 'Email ini dikirim otomatis saat pesanan ditandai selesai.';

  return sendMail({
    to: order.email_pelanggan,
    subject: `[INFORSA STORE] Pesanan ${order.kode_pesanan} selesai`,
    html: renderLayout({ preheader: title, title, intro, rows, paragraphs, action, footerNote }),
    text: renderPlainText({ title, intro, rows, paragraphs, action, footerNote }),
  });
}

async function sendStaffOrderNotification(order) {
  const isServis = order?.jenis_layanan === 'Servis';
  const to = isServis ? process.env.EMAIL_TEKNISI : process.env.EMAIL_KONVEKSI;
  if (!to) return { ok: false, error: 'Email staf belum diisi.' };

  const rows = [
    ...baseOrderRows(order),
    ['No. Telepon', order.no_telepon],
    ['Total Estimasi', formatRupiah(orderTotal(order))],
  ];
  if (order.catatan) rows.push(['Catatan', order.catatan]);

  const title = `Pesanan ${order.jenis_layanan} baru ${order.kode_pesanan}`;
  const intro = 'Ada pesanan baru yang menunggu konfirmasi staf.';
  const action = { label: 'Buka Dasbor Staf', href: String(process.env.APP_URL || 'http://localhost:5173') };

  return sendMail({
    to,
    subject: `[INFORSA STORE] Pesanan ${order.jenis_layanan} baru ${order.kode_pesanan}`,
    html: renderLayout({ preheader: title, title, intro, rows, action }),
    text: renderPlainText({ title, intro, rows, action }),
  });
}

async function sendStaffScheduleNotification(order, jadwal) {
  const isServis = order?.jenis_layanan === 'Servis';
  const to = isServis ? process.env.EMAIL_TEKNISI : process.env.EMAIL_KONVEKSI;
  if (!to) return { ok: false, error: 'Email staf belum diisi.' };

  const rows = [
    ['Kode Tiket', order.kode_pesanan],
    ['Nama Pelanggan', order.nama_customer],
    ['No. Telepon', order.no_telepon],
    ['Layanan', `${order.nama_layanan || '-'} (${order.jenis_layanan || '-'})`],
    ['Jadwal Terkonfirmasi', jadwal],
  ];
  if (order.tanggal_rencana) {
    rows.push([
      'Rencana Datang',
      `${order.tanggal_rencana} · ${SESI_LABEL[order.sesi_kedatangan] || order.sesi_kedatangan || '-'}`,
    ]);
  }
  if (order.catatan_waktu) rows.push(['Catatan Waktu', order.catatan_waktu]);

  const title = `Konfirmasi jadwal ${order.kode_pesanan}`;
  const intro = 'Jadwal pesanan telah dikonfirmasi oleh staf.';
  const action = { label: 'Buka Dasbor Staf', href: String(process.env.APP_URL || 'http://localhost:5173') };

  return sendMail({
    to,
    subject: `[INFORSA STORE] Konfirmasi jadwal ${order.kode_pesanan}`,
    html: renderLayout({ preheader: title, title, intro, rows, action }),
    text: renderPlainText({ title, intro, rows, action }),
  });
}

async function sendTestEmail(to) {
  const rows = [
    ['Waktu Uji', new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' })],
    ['SMTP Host', process.env.SMTP_HOST || '-'],
    ['SMTP Port', process.env.SMTP_PORT || '-'],
    ['Pengirim', fromAddress() || '-'],
  ];
  const title = 'Uji konfigurasi SMTP berhasil';
  const intro = 'Email ini dikirim dari endpoint uji INFORSA STORE untuk memverifikasi konfigurasi SMTP.';
  const paragraphs = ['Jika email ini diterima, konfigurasi SMTP siap dipakai untuk notifikasi pelanggan.'];
  const footerNote = 'Email uji coba. Tidak ada tindakan yang diperlukan.';

  return sendMail({
    to,
    subject: '[INFORSA STORE] Uji konfigurasi SMTP',
    html: renderLayout({ preheader: title, title, intro, rows, paragraphs, footerNote }),
    text: renderPlainText({ title, intro, rows, paragraphs, footerNote }),
  });
}

module.exports = {
  isSmtpConfigured,
  verifyTransporter,
  sendTicketCreated,
  sendOrderConfirmed,
  sendOrderRejected,
  sendDpVerified,
  sendOrderCompleted,
  sendStaffOrderNotification,
  sendStaffScheduleNotification,
  sendTestEmail,
};
