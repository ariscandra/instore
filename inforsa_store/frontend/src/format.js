const longDateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Makassar',
});

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  timeZone: 'Asia/Makassar',
});

const dayFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  timeZone: 'Asia/Makassar',
});

const weekdayFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'short',
  timeZone: 'Asia/Makassar',
});

const monthFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Makassar',
});

const longMonthFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Makassar',
});

const shortWeekdayFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Makassar',
});

const dayMonthYearFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Makassar',
});

function toDate(value) {
  if (!value) return null;
  const normalized = String(value).slice(0, 10);
  const date = new Date(`${normalized}T00:00:00+08:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatRupiah(value) {
  const digits = String(Math.round(Number(value) || 0));
  return `Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

// Harga nominal selalu angka dasar (`harga` / `harga_rp`), tidak pernah teks.
// Layanan yang butuh sparepart / tergantung tingkat kerusakan (`isStartingPrice` / `harga_mulai`)
// ditampilkan dengan prefix "Mulai dari "; layanan murni jasa tampil `Rp...`; harga 0 tampil `Gratis`.
export function formatHarga(item) {
  const raw = item?.harga ?? item?.harga_rp ?? 0;
  const harga = Number(raw);
  if (!Number.isFinite(harga)) return 'Gratis';
  if (harga === 0) return 'Gratis';
  const nominal = formatRupiah(harga);
  const isStartingPrice = item?.isStartingPrice ?? item?.harga_mulai ?? false;
  return isStartingPrice ? `Mulai dari ${nominal}` : nominal;
}

export function formatTanggalPanjang(value) {
  const date = toDate(value);
  return date ? longDateFormatter.format(date) : '-';
}

export function formatTanggalPendek(value) {
  const date = toDate(value);
  return date ? shortDateFormatter.format(date) : '-';
}

export function formatHari(value) {
  const date = toDate(value);
  return date ? weekdayFormatter.format(date) : '-';
}

export function formatTanggalAngka(value) {
  const date = toDate(value);
  return date ? dayFormatter.format(date) : '-';
}

export function formatBulanPendek(value) {
  const normalized = String(value ?? '').slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(normalized)) return '-';
  const date = new Date(`${normalized}-01T00:00:00+08:00`);
  return Number.isNaN(date.getTime()) ? '-' : monthFormatter.format(date);
}

export function formatBulanPanjang(value) {
  const normalized = String(value ?? '').slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(normalized)) return '-';
  const date = new Date(`${normalized}-01T00:00:00+08:00`);
  return Number.isNaN(date.getTime()) ? '-' : longMonthFormatter.format(date);
}

export function formatTanggalRingkas(value) {
  const date = toDate(value);
  return date ? shortWeekdayFormatter.format(date) : '-';
}

export function formatJadwal(pesanan) {
  if (!pesanan?.slot_tanggal || !pesanan?.jam_mulai) return null;
  return `${formatTanggalPanjang(pesanan.slot_tanggal)} · ${formatJam(pesanan.jam_mulai)}`;
}

export function formatJam(value) {
  const normalized = String(value ?? '').trim();
  const match = normalized.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return normalized;
  return `${match[1]}.${match[2]}`;
}

export const SESI_KEDATANGAN = [
  { value: 'Pagi', label: 'Pagi · 09.00–12.00 WITA' },
  { value: 'Siang', label: 'Siang · 13.00–15.30 WITA' },
  { value: 'Sore', label: 'Sore · 15.30–17.30 WITA' },
];

export function formatSesiKedatangan(value) {
  const match = SESI_KEDATANGAN.find((item) => item.value === value);
  return match ? match.label : String(value ?? '') || '-';
}

export function formatJadwalTentatif(pesanan) {
  if (!pesanan?.tanggal_rencana) return null;
  const sesi = pesanan.sesi_kedatangan ? ` · ${formatSesiKedatangan(pesanan.sesi_kedatangan)}` : '';
  return `${formatTanggalPanjang(pesanan.tanggal_rencana)}${sesi}`;
}

const SIZE_ORDER = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'XXXXL'];

export function parseDetailUkuran(value) {
  if (!value) return [];

  let data = value;
  if (typeof value === 'string') {
    try {
      data = JSON.parse(value);
    } catch {
      return [];
    }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) return [];

  return SIZE_ORDER.filter((key) => {
    const amount = Number(data[key]);
    return Number.isInteger(amount) && amount > 0;
  }).map((key) => ({ key, value: Number(data[key]) }));
}

export function formatFileSize(bytes) {
  const size = Number(bytes) || 0;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

const MONTH_NUMBER = {
  jan: 1,
  januari: 1,
  feb: 2,
  februari: 2,
  mar: 3,
  maret: 3,
  apr: 4,
  april: 4,
  mei: 5,
  may: 5,
  jun: 6,
  juni: 6,
  jul: 7,
  juli: 7,
  agu: 8,
  ags: 8,
  agustus: 8,
  aug: 8,
  sep: 9,
  sept: 9,
  september: 9,
  okt: 10,
  oktober: 10,
  oct: 10,
  nov: 11,
  november: 11,
  des: 12,
  desember: 12,
  dec: 12,
};

function pad2(value) {
  return String(value).padStart(2, '0');
}

function validYmd(year, month, day) {
  if (year < 1900 || year > 2200) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

// Ubah nilai tanggal dari API (ISO / DATE) maupun teks lama seperti
// "Des 2026" atau "07 Desember 2026" menjadi `YYYY-MM-DD` untuk input date.
export function toDateInputValue(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;
  }

  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const year = Number(iso[1]);
    const month = Number(iso[2]);
    const day = Number(iso[3]);
    return validYmd(year, month, day) ? `${iso[1]}-${iso[2]}-${iso[3]}` : '';
  }

  const yearMonth = raw.match(/^(\d{4})-(\d{2})$/);
  if (yearMonth) {
    const year = Number(yearMonth[1]);
    const month = Number(yearMonth[2]);
    return validYmd(year, month, 1) ? `${yearMonth[1]}-${yearMonth[2]}-01` : '';
  }

  const withDay = raw.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (withDay) {
    const month = MONTH_NUMBER[withDay[2].toLowerCase()];
    const year = Number(withDay[3]);
    const day = Number(withDay[1]);
    return month && validYmd(year, month, day)
      ? `${year}-${pad2(month)}-${pad2(day)}`
      : '';
  }

  const monthYear = raw.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYear) {
    const month = MONTH_NUMBER[monthYear[1].toLowerCase()];
    const year = Number(monthYear[2]);
    return month && validYmd(year, month, 1) ? `${year}-${pad2(month)}-01` : '';
  }

  const numeric = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (numeric) {
    const day = Number(numeric[1]);
    const month = Number(numeric[2]);
    const year = Number(numeric[3]);
    return validYmd(year, month, day) ? `${year}-${pad2(month)}-${pad2(day)}` : '';
  }

  return '';
}

// Tanggal dokumentasi publik: "Des 2026" bila tanpa detail hari,
// atau "07 Des 2026" bila tanggal lengkap.
export function formatTanggalDokumentasi(value) {
  const iso = toDateInputValue(value);
  if (!iso) return '-';
  if (iso.slice(8, 10) === '01') {
    return formatBulanPendek(iso.slice(0, 7));
  }
  const date = new Date(`${iso}T00:00:00+08:00`);
  if (Number.isNaN(date.getTime())) return '-';
  return dayMonthYearFormatter.format(date);
}
