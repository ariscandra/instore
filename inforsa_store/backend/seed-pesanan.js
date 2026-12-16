const pool = require('./db');
const { seedPesananDemo } = require('./seed');

async function main() {
  if (process.env.NODE_ENV === 'production' && process.env.FORCE_SEED !== '1') {
    console.error(
      'Penolakan keamanan: seed-pesanan.js tidak dapat dijalankan pada NODE_ENV=production tanpa FORCE_SEED=1.',
    );
    await pool.end();
    process.exit(1);
  }

  const client = await pool.connect();
  try {
    console.log('Menghapus pesanan lama dan mengisi 50 pesanan demo...');
    await client.query('BEGIN');
    const summary = await seedPesananDemo(client);
    await client.query('COMMIT');

    console.log('\nPesanan demo siap:');
    console.log(`  Total pesanan          : ${summary.total}`);
    console.log(`  Menunggu Konfirmasi    : ${summary.menunggu}`);
    console.log(`  Menunggu Pembayaran DP : ${summary.dp}`);
    console.log(`  Diproses               : ${summary.diproses}`);
    console.log(`  Selesai                : ${summary.selesai}`);
    console.log(`  Ditolak                : ${summary.ditolak}`);
    console.log(`  Servis / Konveksi      : ${summary.servis} / ${summary.konveksi}`);
    console.log(`  Ulasan pesanan         : ${summary.ulasan}`);
    console.log(`  Servis aktif 7 hari    : ${summary.servis_aktif}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\nSeeding pesanan gagal:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
