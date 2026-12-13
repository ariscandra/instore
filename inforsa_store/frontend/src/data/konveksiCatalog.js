// Satu sumber katalog Konveksi untuk Beranda dan halaman /konveksi.
// Semua item mengarah ke OrderForm; form memuat rincian ukuran S–XXXXL
// dan upload file desain wajib `.png/.jpg/.pdf/.zip/.ai/.cdr` (maks 15MB).
export const KONVEKSI_SIZE_KEYS = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'XXXXL'];
export const KONVEKSI_JUMBO_SIZES = ['XXL', 'XXXL', 'XXXXL'];
export const KONVEKSI_JUMBO_SURCHARGE = 10000;

// Ukuran S–XL harga normal. Setiap tambahan huruf X menambah Rp10.000/pcs:
// XXL +Rp10.000, XXXL +Rp20.000, XXXXL +Rp30.000, dan seterusnya.
export function konveksiJumboSurcharge(size) {
  const normalized = String(size ?? '').trim().toUpperCase();
  if (!normalized.endsWith('L')) return 0;
  const xCount = (normalized.match(/X/g) || []).length;
  if (xCount < 2) return 0;
  return (xCount - 1) * KONVEKSI_JUMBO_SURCHARGE;
}

// Size chart PDH memakai titik ukur A–F dan kolom S–XXXL.
// Di atas XXXL (XXXXL / custom jumbo), detail ditulis di catatan pesanan.
export const PDH_SIZE_COLUMNS = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export const PDH_SIZE_CHART = [
  {
    key: 'A',
    label: 'Lebar Bahu',
    values: { S: 42, M: 44, L: 46, XL: 48, XXL: 50, XXXL: 52 },
  },
  {
    key: 'B',
    label: 'Lebar Badan',
    values: { S: 49, M: 52, L: 54, XL: 56, XXL: 58, XXXL: 60 },
  },
  {
    key: 'C',
    label: 'Lebar Pinggul',
    values: { S: 48, M: 51, L: 53, XL: 55, XXL: 57, XXXL: 59 },
  },
  {
    key: 'D',
    label: 'Panjang Bahu',
    values: { S: 68, M: 70, L: 72, XL: 74, XXL: 76, XXXL: 78 },
  },
  {
    key: 'E',
    label: 'Panjang Lengan',
    values: { S: 60, M: 60, L: 62, XL: 62, XXL: 63, XXXL: 64 },
  },
  {
    key: 'F',
    label: 'Lebar Manset',
    values: { S: 10, M: 11, L: 12, XL: 13, XXL: 14, XXXL: 15 },
  },
];

export const PDH_SIZE_NOTE =
  'Untuk ukuran di atas XXXL (XXXXL / custom jumbo), silakan tulis detail ukuran di catatan pesanan.';

export const KONVEKSI_SIZE_NOTE =
  'Ukuran S–XL menggunakan harga dasar. Ukuran jumbo dikenakan tambahan +Rp10.000/pcs per kenaikan X (XXL +Rp10.000, XXXL +Rp20.000, XXXXL +Rp30.000).';

export const PDH_BAHAN_OPTIONS = [
  {
    value: 'American Drill',
    label: 'American Drill',
    harga_rp: 135000,
    description:
      'Serat kain lebih tebal, kokoh, dan tegas—tidak mudah kusut serta tahan gesekan untuk aktivitas lapangan.',
  },
  {
    value: 'Japanese Drill',
    label: 'Japanese Drill',
    harga_rp: 150000,
    description:
      'Tekstur lebih halus, lembut, dan jatuh di badan—lebih adem serta nyaman dipakai seharian di dalam maupun luar ruangan.',
  },
];

export const KONVEKSI_CATALOG = [
  {
    id_layanan: 'konveksi-pdh-kemeja-organisasi',
    kode_layanan: 'KNV-PDH',
    nama_layanan: 'PDH / Kemeja Organisasi',
    jenis_layanan: 'Konveksi',
    kategori_perangkat: null,
    harga_rp: 135000,
    butuh_jadwal: false,
    butuh_ukuran: true,
    sub_kategori: 'PDH',
    keterangan_harga: 'American Drill Rp135.000 · Japanese Drill Rp150.000',
    sumber_harga: 'DUMMY - konfirmasi PIC',
    isStartingPrice: true,
    bahanOptions: PDH_BAHAN_OPTIONS,
  },
  {
    id_layanan: 'konveksi-kaos-angkatan-event',
    kode_layanan: 'KNV-KSA',
    nama_layanan: 'Kaos Angkatan / Event',
    jenis_layanan: 'Konveksi',
    kategori_perangkat: null,
    harga_rp: 65000,
    butuh_jadwal: false,
    butuh_ukuran: true,
    sub_kategori: 'Kaos',
    keterangan_harga: '',
    sumber_harga: 'DUMMY - konfirmasi PIC',
    isStartingPrice: true,
  },
  {
    id_layanan: 'konveksi-lanyard-id-card',
    kode_layanan: 'KNV-LNY',
    nama_layanan: 'Lanyard & ID Card',
    jenis_layanan: 'Konveksi',
    kategori_perangkat: null,
    harga_rp: 20000,
    butuh_jadwal: false,
    butuh_ukuran: false,
    sub_kategori: 'Lanyard',
    keterangan_harga: 'Minimal harga normal 20 pcs; di bawah 20 pcs Rp 23.000/pcs.',
    sumber_harga: 'DUMMY - konfirmasi PIC',
    isStartingPrice: false,
  },
  {
    id_layanan: 'konveksi-jaket-hoodie-rompi',
    kode_layanan: 'KNV-JKT',
    nama_layanan: 'Jaket / Hoodie / Rompi',
    jenis_layanan: 'Konveksi',
    kategori_perangkat: null,
    harga_rp: 165000,
    butuh_jadwal: false,
    butuh_ukuran: true,
    sub_kategori: 'Jaket',
    keterangan_harga: '',
    sumber_harga: 'DUMMY - konfirmasi PIC',
    isStartingPrice: true,
  },
];

export const KONVEKSI_PRICE_NOTE =
  'Harga akhir menyesuaikan bahan, desain, dan jumlah pesanan. Ukuran S–XL harga normal; XXL +Rp10.000, XXXL +Rp20.000, XXXXL +Rp30.000 / pcs.';

// Keep backend-friendly IDs available for integrations that consume this module.
export const KONVEKSI_CATALOG_ORDER_IDS = {
  'konveksi-pdh-kemeja-organisasi': 'L14',
  'konveksi-kaos-angkatan-event': 'L40',
  'konveksi-lanyard-id-card': 'L13',
  'konveksi-jaket-hoodie-rompi': 'L39',
};

export function konveksiOrderId(service) {
  return KONVEKSI_CATALOG_ORDER_IDS[service?.id_layanan] || service?.id_layanan;
}

// Cari item katalog dari slug maupun ID pesanan backend (mis. L14).
export function konveksiServiceByKey(key) {
  const normalized = String(key ?? '').trim();
  if (!normalized) return null;
  return (
    KONVEKSI_CATALOG.find(
      (item) => item.id_layanan === normalized || konveksiOrderId(item) === normalized,
    ) || null
  );
}
