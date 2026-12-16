const { Pool } = require('pg');
require('dotenv').config();

function databaseUrl() {
  const raw = String(process.env.DATABASE_URL || '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    parsed.searchParams.delete('channel_binding');
    return parsed.toString();
  } catch {
    return raw.replace(/([?&])channel_binding=[^&]*&?/g, '$1').replace(/[?&]$/, '');
  }
}

const connectionString = databaseUrl();
const sslEnabled = connectionString
  ? !/sslmode=disable/i.test(connectionString)
  : String(process.env.DB_SSL || '').trim().toLowerCase() === 'true';
const ssl = sslEnabled ? { rejectUnauthorized: false } : null;

const pool = new Pool(
  connectionString
    ? { connectionString, ...(ssl ? { ssl } : {}) }
    : {
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME,
        ...(ssl ? { ssl } : {}),
      },
);

module.exports = pool;
