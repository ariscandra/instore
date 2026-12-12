const GOOGLE_AI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const VERTEX_AI_ENDPOINT = 'https://aiplatform.googleapis.com/v1/publishers/google/models';
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const REQUEST_TIMEOUT_MS = 12000;
const HISTORY_LIMIT = 6;
const HISTORY_CHAR_LIMIT = 1000;
const MESSAGE_CHAR_LIMIT = 500;

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const DEFAULT_SYSTEM_PROMPT = `Anda adalah Asisten Virtual INFORSA STORE, layanan Servis perangkat dan Konveksi Fakultas Teknik, Universitas Mulawarman.

Tugas Anda:
- Menjelaskan layanan Servis: pelanggan memilih tanggal dan sesi kedatangan (Pagi, Siang, atau Sore), lalu teknisi mengonfirmasi jadwal.
- Menjelaskan layanan Konveksi: PDH/kemeja organisasi, lanyard & ID card, jaket/hoodie/rompi, dan kaos angkatan/event.
- Ukuran standar Konveksi adalah S sampai XL. Ukuran jumbo XXL ke atas dikenakan tambahan Rp10.000 per pcs untuk setiap kenaikan X.
- File desain Konveksi wajib diunggah dengan format .png, .jpg, .webp, .pdf, atau .zip.
- Pesanan Konveksi yang sudah dikonfirmasi membayar DP minimum 50% melalui QRIS.
- Pelanggan mengecek progres pesanan dengan kode tiket INF-YYMMDD-XXX pada menu Cek Status atau Tiket.
- Jawab dengan ringkas, ramah, dan sopan. Jangan mengarang harga di luar katalog aktif.`;

function normalizeText(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatRupiah(value) {
  return rupiahFormatter.format(Number(value) || 0);
}

function formatServiceLine(row) {
  const price = Number(row.harga) || 0;
  const priceLabel =
    price <= 0 ? 'Gratis' : `${row.harga_mulai ? 'mulai ' : ''}${formatRupiah(price)}`;
  const category = row.sub_kategori ? ` (${row.sub_kategori})` : '';
  const note = row.keterangan ? ` - ${normalizeText(row.keterangan).slice(0, 160)}` : '';
  return `- ${row.nama_layanan}${category}: ${priceLabel} ${row.satuan}${note}`;
}

async function buildSystemContext(pool) {
  const result = await pool.query(`
    SELECT nama_layanan,
           jenis_layanan AS bidang,
           harga_rp AS harga,
           CASE WHEN jenis_layanan = 'Konveksi' THEN 'per pcs' ELSE 'per unit' END AS satuan,
           NULLIF(TRIM(keterangan_harga), '') AS keterangan,
           harga_mulai,
           sub_kategori
    FROM layanan
    WHERE aktif = TRUE
    ORDER BY jenis_layanan, nama_layanan
  `);

  const groups = { Servis: [], Konveksi: [] };
  for (const row of result.rows) {
    if (!groups[row.bidang]) continue;
    groups[row.bidang].push(formatServiceLine(row));
  }

  const catalog = [
    'Katalog aktif (jangan mengarang harga di luar daftar ini):',
    'Servis:',
    groups.Servis.length > 0 ? groups.Servis.join('\n') : '- Belum ada layanan Servis aktif.',
    'Konveksi:',
    groups.Konveksi.length > 0 ? groups.Konveksi.join('\n') : '- Belum ada layanan Konveksi aktif.',
  ].join('\n');

  return `${DEFAULT_SYSTEM_PROMPT}\n\n${catalog}`;
}

function normalizeHistory(history) {
  if (!Array.isArray(history)) return [];

  return history
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const text = normalizeText(item.text ?? item.message ?? item.content).slice(0, HISTORY_CHAR_LIMIT);
      if (!text) return null;
      const rawRole = String(item.role ?? '').toLowerCase();
      const role = ['assistant', 'model', 'bot'].includes(rawRole) ? 'assistant' : 'user';
      return { role, text };
    })
    .filter(Boolean)
    .slice(-HISTORY_LIMIT);
}

async function readErrorDetail(response) {
  try {
    const raw = await response.text();
    if (!raw) return '';

    try {
      const data = JSON.parse(raw);
      return normalizeText(data?.error?.message || data?.message || raw).slice(0, 800);
    } catch {
      return normalizeText(raw).slice(0, 800);
    }
  } catch {
    return '';
  }
}

function buildGeminiEndpoint(base, apiKey, model) {
  return `${base}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
}

async function callGeminiAdapter({ message, history, systemPrompt, signal }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY belum diisi.');

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const instruction = normalizeText(systemPrompt) || DEFAULT_SYSTEM_PROMPT;
  const contents = [...normalizeHistory(history), { role: 'user', text: message }].map((item) => ({
    role: item.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(item.text ?? '') }],
  }));

  const attempts = apiKey.startsWith('AQ.')
    ? [
        { label: 'Vertex AI Express', base: VERTEX_AI_ENDPOINT },
        { label: 'Google AI Studio fallback', base: GOOGLE_AI_ENDPOINT },
      ]
    : [{ label: 'Google AI Studio', base: GOOGLE_AI_ENDPOINT }];

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: instruction }] },
    contents,
    generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
  });

  for (let index = 0; index < attempts.length; index += 1) {
    const attempt = attempts[index];
    const response = await fetch(buildGeminiEndpoint(attempt.base, apiKey, model), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal,
    });

    if (response.ok) {
      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts;
      const reply = Array.isArray(parts)
        ? parts
            .map((part) => (typeof part?.text === 'string' ? part.text : ''))
            .join(' ')
            .trim()
        : '';

      if (reply) return reply;

      const emptyError = new Error('Gemini tidak mengembalikan balasan.');
      if (index < attempts.length - 1) {
        console.warn(
          '[AI Adapter Fallback]',
          `${attempt.label} tidak mengembalikan balasan. Mencoba ${attempts[index + 1].label}.`,
        );
        continue;
      }
      throw emptyError;
    }

    const detail = await readErrorDetail(response);
    const messageText = `${attempt.label} HTTP ${response.status}${detail ? `: ${detail}` : ''}`;
    console.error('[AI Adapter Error]', messageText);

    const error = new Error(
      `Gemini mengembalikan HTTP ${response.status}${detail ? `: ${detail}` : ''}.`,
    );
    error.status = response.status;

    const canFallback =
      index < attempts.length - 1 && [403, 404].includes(response.status);
    if (!canFallback) throw error;

    console.warn(
      '[AI Adapter Fallback]',
      `${messageText} Mencoba ${attempts[index + 1].label}.`,
    );
  }

  throw new Error('Gemini tidak mengembalikan balasan.');
}

async function callCustomModelAdapter({ message, history, systemPrompt, signal }) {
  const url = process.env.CUSTOM_AI_URL?.trim();
  if (!url) throw new Error('CUSTOM_AI_URL belum diisi.');

  const headers = { 'Content-Type': 'application/json' };
  const apiKey = process.env.CUSTOM_AI_API_KEY?.trim();
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message,
      history: normalizeHistory(history),
      system_prompt: systemPrompt,
    }),
    signal,
  });

  if (!response.ok) {
    const detail = await readErrorDetail(response);
    console.error(
      '[AI Adapter Error]',
      `Custom AI HTTP ${response.status}${detail ? `: ${detail}` : ''}`,
    );
    const error = new Error(
      `Custom AI mengembalikan HTTP ${response.status}${detail ? `: ${detail}` : ''}.`,
    );
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  const reply = normalizeText(data?.reply || data?.response || data?.message);
  if (!reply) throw new Error('Custom AI tidak mengembalikan balasan.');
  return reply;
}

async function callGroqAdapter({ message, history, systemPrompt }) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    console.error('[GroqAdapter]', 'GROQ_API_KEY belum diisi.');
    const error = new Error('GROQ_API_KEY belum diisi.');
    error.logged = true;
    throw error;
  }

  const model = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';
  const messages = [
    { role: 'system', content: normalizeText(systemPrompt) || DEFAULT_SYSTEM_PROMPT },
    ...normalizeHistory(history).map((item) => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: item.text,
    })),
    { role: 'user', content: normalizeText(message) },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 1500,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await readErrorDetail(response);
      const error = new Error(detail || `Groq mengembalikan HTTP ${response.status}.`);
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content
      ?.replace(/<think>[\s\S]*?<\/think>/gi, '')
      .trim();
    if (!reply) throw new Error('Groq tidak mengembalikan balasan.');
    return reply;
  } catch (error) {
    const reason =
      error?.name === 'AbortError'
        ? `Timeout ${REQUEST_TIMEOUT_MS} ms.`
        : error?.message || String(error);
    console.error(
      '[GroqAdapter]',
      error?.status ? `HTTP ${error.status}: ${reason}` : reason,
    );
    error.logged = true;
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

const SERVICE_OVERVIEW_REPLY = [
  'Layanan utama INFORSA STORE:',
  '- Servis Laptop & PC: instalasi ulang, tuneup, cleaning, perbaikan hardware, dan konsultasi gratis.',
  '- Servis Handphone: service minor, mid, dan hard.',
  '- Konveksi PDH / Kemeja Organisasi.',
  '- Konveksi Lanyard & ID Card.',
  '- Konveksi Jaket / Hoodie / Rompi.',
  '- Konveksi Kaos Angkatan / Event.',
  '',
  'Buka menu Servis atau Konveksi untuk detail dan harga. Tanyakan nama layanan bila ingin harga spesifik.',
].join('\n');

function getRuleBasedFallback(message) {
  const text = normalizeText(message).toLowerCase();
  const contact = process.env.WA_DISPLAY || '+62 812-3456-7890';

  if (/inf-\d{6}-\d{3}|tiket|status|progres|cek pesanan/.test(text)) {
    return 'Cek progres pesanan lewat menu Cek Status atau Tiket dengan kode tiket INF-YYMMDD-XXX, misalnya INF-261209-001. Status akan diperbarui setelah staf memproses pesanan.';
  }

  if (/dp|qris|pembayaran|transfer|bayar/.test(text)) {
    return 'Pesanan Konveksi yang sudah dikonfirmasi membayar DP minimum 50% melalui QRIS. Unggah bukti transfer di halaman tiket, lalu admin akan memverifikasinya.';
  }

  if (/jadwal|tanggal|sesi|kedatangan|teknisi/.test(text)) {
    return 'Untuk Servis, pilih tanggal dan sesi kedatangan Pagi, Siang, atau Sore saat mengisi form. Teknisi akan mengonfirmasi jam pastinya melalui tiket pesanan.';
  }

  if (/ukuran|size|jumbo|xxl|xxxl|xxxxl/.test(text)) {
    return 'Ukuran Konveksi standar S sampai XL. Ukuran jumbo XXL ke atas dikenakan tambahan Rp10.000 per pcs untuk setiap kenaikan X. File desain wajib diunggah dalam format .png, .jpg, .webp, .pdf, atau .zip.';
  }

  if (/layanan|jasa|servis|service|konveksi|pdh|lanyard|kaos|jaket|hoodie|rompi/.test(text)) {
    return SERVICE_OVERVIEW_REPLY;
  }

  if (/halo|hai|selamat|pagi|siang|malam/.test(text)) {
    return 'Halo! Saya Asisten INFORSA STORE. Saya bisa membantu soal layanan Servis, Konveksi, harga, jadwal, ukuran, DP, atau cek status tiket.';
  }

  return `Saya bisa membantu soal tiket INF-YYMMDD-XXX, DP 50%, jadwal Servis, ukuran Konveksi, dan harga layanan. Untuk pertanyaan lain, hubungi Contact Person di ${contact}.`;
}

async function generateChatReply(pool, { message, history } = {}) {
  const text = normalizeText(message).slice(0, MESSAGE_CHAR_LIMIT);
  if (!text) return { reply: getRuleBasedFallback(''), provider: 'fallback' };

  let systemPrompt = DEFAULT_SYSTEM_PROMPT;
  try {
    systemPrompt = await buildSystemContext(pool);
  } catch {
    systemPrompt = DEFAULT_SYSTEM_PROMPT;
  }

  const requestedProvider = String(process.env.AI_PROVIDER || 'groq')
    .trim()
    .toLowerCase();
  const provider = ['custom', 'gemini'].includes(requestedProvider)
    ? requestedProvider
    : 'groq';

  const controller = provider === 'groq' ? null : new AbortController();
  const timeout = controller
    ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    : null;

  try {
    let reply;

    if (provider === 'custom') {
      reply = await callCustomModelAdapter({
        message: text,
        history,
        systemPrompt,
        signal: controller.signal,
      });
    } else if (provider === 'groq') {
      reply = await callGroqAdapter({ message: text, history, systemPrompt });
    } else {
      reply = await callGeminiAdapter({
        message: text,
        history,
        systemPrompt,
        signal: controller.signal,
      });
    }

    return { reply, provider };
  } catch (error) {
    if (!error?.status && !error?.logged) {
      console.error('[AI Adapter Error]', `${provider} gagal:`, error?.message || error);
    }
    return { reply: getRuleBasedFallback(text), provider: 'fallback' };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

module.exports = {
  buildSystemContext,
  callGeminiAdapter,
  callCustomModelAdapter,
  callGroqAdapter,
  generateChatReply,
  getRuleBasedFallback,
};
