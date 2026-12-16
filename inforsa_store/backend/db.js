const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

function parseBoolean(value, fallback = false) {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (!normalized) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(normalized);
}

const sslEnabled = parseBoolean(process.env.DB_SSL, false);
const connectionString = String(process.env.DATABASE_URL || '').trim() || undefined;
const ssl = sslEnabled
  ? { rejectUnauthorized: parseBoolean(process.env.DB_SSL_REJECT_UNAUTHORIZED, true) }
  : undefined;

const poolConfig = {
  connectionString,
  user: connectionString ? undefined : process.env.DB_USER,
  password: connectionString ? undefined : process.env.DB_PASSWORD,
  host: connectionString ? undefined : process.env.DB_HOST,
  port: connectionString ? undefined : process.env.DB_PORT,
  database: connectionString ? undefined : process.env.DB_NAME,
  ssl,
  max: Number(process.env.DB_POOL_MAX) || 10,
  idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT_MS) || 30000,
  connectionTimeoutMillis: Number(process.env.DB_CONNECT_TIMEOUT_MS) || 10000,
  application_name: 'inforsa-store-backend',
};

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('[DB] Koneksi idle PostgreSQL terputus:', err?.message || err);
});

module.exports = pool;
