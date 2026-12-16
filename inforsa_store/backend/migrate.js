const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('./db');
const { seedTestimoniDefaults } = require('./testimoniDefaults');

const KONVEKSI_AKTIF = [
  {
    id_layanan: 'L13',
    kode_layanan: 'KNV-LNY',
    nama_layanan: 'Lanyard & ID Card',
    harga_rp: 20000,
    butuh_ukuran: false,
    sub_kategori: 'Lanyard',
  },
  {
    id_layanan: 'L14',
    kode_layanan: 'KNV-PDH',
    nama_layanan: 'PDH / Kemeja Organisasi',
    harga_rp: 135000,
    butuh_ukuran: true,
    sub_kategori: 'PDH',
  },
  {
    id_layanan: 'L39',
    kode_layanan: 'KNV-JHK',
    nama_layanan: 'Jaket / Hoodie / Rompi',
    harga_rp: 165000,
    butuh_ukuran: true,
    sub_kategori: 'Jaket',
  },
  {
    id_layanan: 'L40',
    kode_layanan: 'KNV-KSA',
    nama_layanan: 'Kaos Angkatan / Event',
    harga_rp: 65000,
    butuh_ukuran: true,
    sub_kategori: 'Kaos',
  },
];

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      'ALTER TABLE layanan ADD COLUMN IF NOT EXISTS aktif BOOLEAN NOT NULL DEFAULT TRUE',
    );
    await client.query(
      'ALTER TABLE layanan ADD COLUMN IF NOT EXISTS butuh_ukuran BOOLEAN NOT NULL DEFAULT FALSE',
    );
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS detail_ukuran JSONB');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS daftar_layanan JSONB');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS file_desain TEXT');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan TEXT');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS alasan_ditolak TEXT');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS estimasi_hari INTEGER');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_konfirmasi TEXT');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS harga_final_rp INTEGER');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS nominal_dp NUMERIC');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS jumlah_dibayar NUMERIC');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS bukti_dp_url TEXT');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_pembayaran TEXT');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS waktu_upload_dp TIMESTAMPTZ');
    await client.query(
      'ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS dp_terverifikasi BOOLEAN NOT NULL DEFAULT FALSE',
    );
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS alasan_tolak_dp TEXT');
    await client.query(
      'ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS jenis_penolakan VARCHAR(30) DEFAULT NULL',
    );
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS catatan_penolakan TEXT DEFAULT NULL');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS file_revisi TEXT');
    await client.query('ALTER TABLE pesanan ADD COLUMN IF NOT EXISTS akses_token TEXT');
    await client.query('ALTER TABLE pesanan ALTER COLUMN kode_pesanan TYPE VARCHAR(32)');

    const missingTokensRes = await client.query(
      'SELECT id_pesanan FROM pesanan WHERE akses_token IS NULL',
    );
    for (const row of missingTokensRes.rows) {
      const token = crypto.randomBytes(24).toString('base64url');
      await client.query('UPDATE pesanan SET akses_token = $1 WHERE id_pesanan = $2', [
        token,
        row.id_pesanan,
      ]);
    }

    await client.query(`ALTER TABLE pesanan DROP CONSTRAINT IF EXISTS pesanan_status_check`);
    await client.query('ALTER TABLE pesanan ALTER COLUMN status TYPE VARCHAR(30)');
    await client.query(
      "ALTER TABLE pesanan ALTER COLUMN status SET DEFAULT 'Menunggu Konfirmasi'",
    );
    await client.query("UPDATE pesanan SET status = 'Menunggu Konfirmasi' WHERE status = 'Menunggu'");
    await client.query("UPDATE pesanan SET status = 'Diproses' WHERE status = 'Dikonfirmasi'");
    await client.query(
      "UPDATE pesanan SET status = 'Menunggu Konfirmasi' WHERE status IS NULL OR status = ''",
    );
    await client.query(`
      ALTER TABLE pesanan
        ADD CONSTRAINT pesanan_status_check
        CHECK (status IN ('Menunggu Konfirmasi', 'Menunggu Pembayaran DP', 'Diproses', 'Selesai', 'Ditolak'))
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS pengaturan_toko (
        id_pengaturan VARCHAR(20) PRIMARY KEY DEFAULT 'utama',
        qris_url TEXT,
        nama_merchant VARCHAR(120) NOT NULL DEFAULT 'INFORSA STORE',
        rekening_alternatif TEXT,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(`
      INSERT INTO pengaturan_toko (id_pengaturan)
      VALUES ('utama')
      ON CONFLICT (id_pengaturan) DO NOTHING
    `);

    await client.query(`ALTER TABLE layanan ADD COLUMN IF NOT EXISTS sub_kategori VARCHAR(60)`);
    await client.query(
      `ALTER TABLE layanan ADD COLUMN IF NOT EXISTS keterangan_harga TEXT NOT NULL DEFAULT ''`,
    );
    await client.query(
      `ALTER TABLE layanan ADD COLUMN IF NOT EXISTS estimasi_harga INTEGER NOT NULL DEFAULT 0`,
    );
    await client.query(
      `ALTER TABLE layanan ADD COLUMN IF NOT EXISTS harga_mulai BOOLEAN NOT NULL DEFAULT FALSE`,
    );

    await client.query(
      "ALTER TABLE admin ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'admin'",
    );
    await client.query('ALTER TABLE admin ADD COLUMN IF NOT EXISTS id_teknisi VARCHAR(10)');

    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'admin_role_check'
        ) THEN
          ALTER TABLE admin
            ADD CONSTRAINT admin_role_check
            CHECK (role IN ('admin', 'teknisi', 'konveksi'));
        END IF;
      END $$
    `);

    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'admin_id_teknisi_fkey'
        ) THEN
          ALTER TABLE admin
            ADD CONSTRAINT admin_id_teknisi_fkey
            FOREIGN KEY (id_teknisi) REFERENCES teknisi(id_teknisi);
        END IF;
      END $$
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS dokumentasi_testimoni (
        id SERIAL PRIMARY KEY,
        kode_pesanan VARCHAR(32),
        judul VARCHAR(120) NOT NULL,
        bidang VARCHAR(20) NOT NULL CHECK (bidang IN ('Servis', 'Konveksi')),
        kutipan TEXT NOT NULL,
        foto_url TEXT,
        tanggal_selesai DATE,
        dibuat_oleh VARCHAR(20) NOT NULL DEFAULT 'admin',
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS ulasan_pelanggan (
        id SERIAL PRIMARY KEY,
        kode_pesanan VARCHAR(32),
        nama_pelanggan VARCHAR(80) NOT NULL,
        layanan VARCHAR(120) NOT NULL,
        isi_ulasan TEXT NOT NULL,
        tampil BOOLEAN NOT NULL DEFAULT TRUE,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    // Kolom moderasi untuk database lama. Baris lama dianggap sudah tayang.
    await client.query(
      'ALTER TABLE dokumentasi_testimoni ADD COLUMN IF NOT EXISTS kode_pesanan VARCHAR(32)',
    );
    await client.query(
      'ALTER TABLE dokumentasi_testimoni ALTER COLUMN kode_pesanan TYPE VARCHAR(32)',
    );
    await client.query(
      "ALTER TABLE dokumentasi_testimoni ADD COLUMN IF NOT EXISTS dibuat_oleh VARCHAR(20) NOT NULL DEFAULT 'admin'",
    );
    await client.query(
      "ALTER TABLE dokumentasi_testimoni ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'approved'",
    );
    await client.query(
      "ALTER TABLE dokumentasi_testimoni ALTER COLUMN status SET DEFAULT 'pending'",
    );
    await client.query(
      'ALTER TABLE ulasan_pelanggan ADD COLUMN IF NOT EXISTS kode_pesanan VARCHAR(32)',
    );
    await client.query('ALTER TABLE ulasan_pelanggan ALTER COLUMN kode_pesanan TYPE VARCHAR(32)');
    await client.query(
      "ALTER TABLE ulasan_pelanggan ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'approved'",
    );
    await client.query("ALTER TABLE ulasan_pelanggan ALTER COLUMN status SET DEFAULT 'pending'");
    await client.query(`
      UPDATE ulasan_pelanggan
      SET status = CASE WHEN tampil THEN 'approved' ELSE 'hidden' END
      WHERE status IS NULL OR status = ''
    `);
    await client.query(`
      UPDATE ulasan_pelanggan
      SET status = 'hidden'
      WHERE tampil = FALSE AND status = 'approved'
    `);
    await client.query(`
      UPDATE dokumentasi_testimoni
      SET status = 'approved'
      WHERE status IS NULL OR status = ''
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_dokumentasi_status
      ON dokumentasi_testimoni (status, created_at DESC)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_ulasan_status
      ON ulasan_pelanggan (status, created_at DESC)
    `);
    await client.query(`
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
    `);

    await seedTestimoniDefaults(client);

    await client.query("UPDATE admin SET role = 'admin' WHERE role IS NULL OR role = ''");
    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS uq_slot_teknisi_waktu
      ON slot_jadwal (id_teknisi, tanggal, jam_mulai)
    `);

    // Item konveksi lama tetap disimpan agar relasi pesanan historis aman,
    // tetapi tidak lagi tampil di katalog publik.
    await client.query(`
      UPDATE layanan
      SET aktif = FALSE, butuh_ukuran = FALSE
      WHERE jenis_layanan = 'Konveksi' AND id_layanan NOT IN ('L13', 'L14', 'L39', 'L40')
    `);

    for (const item of KONVEKSI_AKTIF) {
      await client.query(
        `INSERT INTO layanan
          (id_layanan, kode_layanan, nama_layanan, jenis_layanan, kategori_perangkat,
           harga_rp, butuh_jadwal, butuh_ukuran, aktif, sumber_harga, sub_kategori,
           keterangan_harga, estimasi_harga, harga_mulai)
         VALUES ($1, $2, $3, 'Konveksi', NULL, $4, FALSE, $5, TRUE,
                 'DUMMY - konfirmasi PIC', $6, '', $4, TRUE)
         ON CONFLICT (id_layanan) DO UPDATE SET
           kode_layanan = EXCLUDED.kode_layanan,
           nama_layanan = EXCLUDED.nama_layanan,
           jenis_layanan = EXCLUDED.jenis_layanan,
           kategori_perangkat = EXCLUDED.kategori_perangkat,
           harga_rp = EXCLUDED.harga_rp,
           butuh_jadwal = EXCLUDED.butuh_jadwal,
           butuh_ukuran = EXCLUDED.butuh_ukuran,
           aktif = EXCLUDED.aktif,
           sumber_harga = EXCLUDED.sumber_harga,
           sub_kategori = EXCLUDED.sub_kategori,
           keterangan_harga = EXCLUDED.keterangan_harga,
           estimasi_harga = EXCLUDED.estimasi_harga,
           harga_mulai = EXCLUDED.harga_mulai`,
        [
          item.id_layanan,
          item.kode_layanan,
          item.nama_layanan,
          item.harga_rp,
          item.butuh_ukuran,
          item.sub_kategori,
        ],
      );
    }

    const teknisiRes = await client.query(`
      SELECT id_teknisi
      FROM teknisi
      ORDER BY (id_teknisi = 'T01') DESC, id_teknisi ASC
      LIMIT 1
    `);
    if (teknisiRes.rows.length === 0) {
      throw new Error('Data teknisi belum tersedia. Jalankan npm run seed terlebih dahulu.');
    }
    const teknisiId = teknisiRes.rows[0].id_teknisi;

    const envDefaultPassword = String(process.env.SEED_DEFAULT_PASSWORD || '').trim();

    const accounts = [
      {
        username: 'admin',
        password: envDefaultPassword || 'admin123',
        role: 'admin',
        id_teknisi: null,
      },
      {
        username: 'teknisi1',
        password: envDefaultPassword || 'teknisi123',
        role: 'teknisi',
        id_teknisi: teknisiId,
      },
      {
        username: 'konveksi1',
        password: envDefaultPassword || 'konveksi123',
        role: 'konveksi',
        id_teknisi: null,
      },
    ];

    for (const account of accounts) {
      const passwordHash = await bcrypt.hash(account.password, 10);
      await client.query(
        `INSERT INTO admin (username, password_hash, role, id_teknisi)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (username) DO NOTHING`,
        [account.username, passwordHash, account.role, account.id_teknisi],
      );
    }

    await client.query('COMMIT');
    console.log(
      'Migrasi selesai: role staf, kolom pesanan (termasuk akses_token), dan katalog konveksi siap.',
    );
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migrasi gagal:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
