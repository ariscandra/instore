'use strict';

const { promises: dns } = require('dns');

const EMAIL_PATTERN =
  /^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i;
const MAX_EMAIL_LENGTH = 120;
const MX_TIMEOUT_MS = 3000;
const VALID_CACHE_TTL_MS = 10 * 60 * 1000;
const INVALID_CACHE_TTL_MS = 60 * 1000;

const DUMMY_DOMAINS = [
  'example.com',
  'example.net',
  'example.org',
  'test.com',
  'test.net',
  'invalid',
  'localhost',
];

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

const mxCache = new Map();

function isBlockedDomain(domain) {
  const labels = domain.toLowerCase().split('.');
  if (DUMMY_DOMAINS.some((dummy) => domain === dummy || domain.endsWith(`.${dummy}`))) {
    return true;
  }

  return TEMP_EMAIL_KEYWORDS.some((keyword) => {
    const normalized = keyword.toLowerCase();
    if (normalized.includes('.')) {
      return domain === normalized || domain.endsWith(`.${normalized}`);
    }
    return labels.includes(normalized);
  });
}

function normalizeEmail(value) {
  if (typeof value !== 'string' || value.length > 320) {
    return {
      email: '',
      domain: '',
      error: 'Format email tidak valid. Contoh: nama@gmail.com.',
    };
  }
  const email = value.trim().toLowerCase();

  if (!email) {
    return { email: '', domain: '', error: 'Email aktif wajib diisi.' };
  }
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return {
      email,
      domain: '',
      error: 'Format email tidak valid. Contoh: nama@gmail.com.',
    };
  }

  const atIndex = email.lastIndexOf('@');
  const localPart = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  if (
    !localPart ||
    localPart.length > 64 ||
    !domain ||
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.includes('..') ||
    localPart.includes('..')
  ) {
    return {
      email,
      domain: '',
      error: 'Format email tidak valid. Contoh: nama@gmail.com.',
    };
  }

  if (isBlockedDomain(domain)) {
    return {
      email,
      domain,
      error: 'Email sementara atau domain contoh tidak diperbolehkan. Gunakan email aktif.',
    };
  }

  return { email, domain, error: '' };
}

async function resolveMxOverHttps(domain, timeoutMs = MX_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(200, timeoutMs));
  timer.unref?.();

  try {
    const response = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      {
        headers: { accept: 'application/dns-json' },
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      const error = new Error(`DNS-over-HTTPS HTTP ${response.status}.`);
      error.code = 'DOH_HTTP';
      return { records: [], error };
    }

    const data = await response.json();
    if (data?.Status === 3) {
      const error = new Error('Domain tidak ditemukan.');
      error.code = 'ENOTFOUND';
      return { records: [], error };
    }
    if (data?.Status !== 0) {
      const error = new Error(`DNS status ${data?.Status}.`);
      error.code = 'DOH_STATUS';
      return { records: [], error };
    }

    const records = Array.isArray(data?.Answer)
      ? data.Answer.filter((answer) => answer?.type === 15)
      : [];
    return { records, error: null };
  } catch (error) {
    if (error?.name === 'AbortError') {
      const timeoutError = new Error(`Pengecekan MX melebihi ${MX_TIMEOUT_MS} ms.`);
      timeoutError.code = 'ETIMEOUT';
      return { records: [], error: timeoutError };
    }
    return { records: [], error };
  } finally {
    clearTimeout(timer);
  }
}

async function resolveMxRecords(domain) {
  let timer;
  const deadline = Date.now() + MX_TIMEOUT_MS;
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          const error = new Error(`Pengecekan MX melebihi ${MX_TIMEOUT_MS} ms.`);
          error.code = 'ETIMEOUT';
          reject(error);
        }, MX_TIMEOUT_MS);
        timer.unref?.();
      }),
    ]);

    return { records: Array.isArray(records) ? records : [], error: null };
  } catch (error) {
    const resolverFailure = ['ECONNREFUSED', 'ESERVFAIL', 'EREFUSED', 'ETIMEOUT'].includes(
      error?.code,
    );
    if (resolverFailure) {
      const remaining = deadline - Date.now();
      if (remaining > 0) return resolveMxOverHttps(domain, remaining);
    }
    return { records: [], error };
  } finally {
    clearTimeout(timer);
  }
}

function hasActiveMx(records) {
  return records.some((record) => {
    let exchange = String(record?.exchange ?? '').trim();
    if (!exchange && record?.data) {
      exchange = String(record.data).trim().split(/\s+/).at(-1) || '';
    }
    return Boolean(exchange) && exchange !== '.';
  });
}

function cacheResult(domain, result) {
  const ttl = result.valid ? VALID_CACHE_TTL_MS : INVALID_CACHE_TTL_MS;
  mxCache.set(domain, { result, expiresAt: Date.now() + ttl });
  return result;
}

async function checkDomainMx(domain) {
  const cached = mxCache.get(domain);
  if (cached && cached.expiresAt > Date.now()) return cached.result;

  const { records, error } = await resolveMxRecords(domain);

  if (error) {
    if (error.code === 'ETIMEOUT') {
      return cacheResult(domain, {
        valid: false,
        code: 'ETIMEOUT',
        message: 'Pengecekan domain email melebihi 3 detik. Coba lagi.',
      });
    }
    if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
      return cacheResult(domain, {
        valid: false,
        code: error.code,
        message: 'Domain email tidak ditemukan. Periksa kembali alamat email.',
      });
    }
    return cacheResult(domain, {
      valid: false,
      code: 'DNS_ERROR',
      message: 'Domain email tidak dapat diverifikasi saat ini. Coba lagi.',
    });
  }

  if (!hasActiveMx(records)) {
    return cacheResult(domain, {
      valid: false,
      code: 'NO_MX',
      message: 'Domain email tidak memiliki mail server aktif.',
    });
  }

  return cacheResult(domain, { valid: true, code: 'OK', message: '' });
}

async function validateEmailWithMx(value) {
  const normalized = normalizeEmail(value);

  if (normalized.error) {
    return {
      valid: false,
      email: normalized.email,
      domain: normalized.domain,
      code: 'INVALID_EMAIL',
      message: normalized.error,
    };
  }

  const mx = await checkDomainMx(normalized.domain);
  return {
    valid: mx.valid,
    email: normalized.email,
    domain: normalized.domain,
    code: mx.code,
    message: mx.message,
  };
}

function clearEmailValidationCache() {
  mxCache.clear();
}

module.exports = {
  EMAIL_PATTERN,
  normalizeEmail,
  validateEmailWithMx,
  clearEmailValidationCache,
};
