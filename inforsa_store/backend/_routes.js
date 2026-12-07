// ---------------------------------------------------------------- public API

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
    // Public request with an expired token still resolves as a guest.
  }
  return next();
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
    const isAdmin = req.user?.role === 'admin';
    const requested = String(req.query.status ?? '').trim().toLowerCase();
    const values = [];
    let where = '';

    if (isAdmin) {
      if (requested) {
        if (!['pending', 'approved', 'hidden'].includes(requested)) {
          return sendError(res, 400, 'Status dokumentasi tidak valid.');
        }
        values.push(requested);
        where = 'WHERE status = $1';
      }
    } else {
      values.push('approved');
      where = 'WHERE status = $1';
    }

    const result = await pool.query(
      `SELECT id, kode_pesanan, judul, bidang, kutipan, foto_url,
              to_char(tanggal_selesai, 'YYYY-MM-DD') AS tanggal_selesai,
              dibuat_oleh, status, created_at
       FROM dokumentasi_testimoni
       ${where}
       ORDER BY (status = 'pending') DESC, tanggal_selesai DESC NULLS LAST, id DESC`,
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
       ORDER BY (status = 'pending') DESC, created_at DESC, id DESC`,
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
  const tanggalSelesai = String(req.body?.tanggal_selesai ?? '').trim();
  const bidang = role === 'admin' ? String(req.body?.bidang ?? '').trim() : role === 'teknisi' ? 'Servis' : 'Konveksi';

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
  if (tanggalSelesai && !isValidDateString(tanggalSelesai)) {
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
      if (pesanan.status !== 'Dikonfirmasi') {
        await client.query('ROLLBACK');
        removeUploaded();
        return sendError(
          res,
          400,
          'Pesanan harus berstatus Dikonfirmasi sebelum ditandai Selesai.',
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

app.patch('/api/v1/dokumentasi/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return sendError(res, 400, 'ID dokumentasi tidak valid.');

  const body = req.body || {};

  try {
    const currentRes = await pool.query(
      `SELECT id, judul, bidang, kutipan, tanggal_selesai, status
       FROM dokumentasi_testimoni WHERE id = $1`,
      [id],
    );
    if (currentRes.rows.length === 0) {
      return sendError(res, 404, 'Dokumentasi tidak ditemukan.');
    }

    const current = currentRes.rows[0];
    const judul = String(body.judul ?? current.judul ?? '').trim();
    const bidang = String(body.bidang ?? current.bidang ?? '').trim();
    const kutipan = String(body.kutipan ?? current.kutipan ?? '').trim();
    const status = String(body.status ?? current.status ?? '').trim();
    const tanggalSelesai =
      body.tanggal_selesai === undefined
        ? current.tanggal_selesai
          ? String(current.tanggal_selesai).slice(0, 10)
          : null
        : String(body.tanggal_selesai ?? '').trim() || null;

    if (!judul || judul.length > 120) {
      return sendError(res, 400, 'Judul pekerjaan wajib diisi, maksimal 120 karakter.');
    }
    if (!['Servis', 'Konveksi'].includes(bidang)) {
      return sendError(res, 400, 'Bidang harus Servis atau Konveksi.');
    }
    if (!kutipan || kutipan.length > 1000) {
      return sendError(res, 400, 'Keterangan singkat wajib diisi, maksimal 1000 karakter.');
    }
    if (tanggalSelesai && !isValidDateString(tanggalSelesai)) {
      return sendError(res, 400, 'Tanggal selesai tidak valid. Gunakan format YYYY-MM-DD.');
    }
    if (!['pending', 'approved', 'hidden'].includes(status)) {
      return sendError(res, 400, 'Status dokumentasi tidak valid.');
    }

    const result = await pool.query(
      `UPDATE dokumentasi_testimoni
       SET judul = $1, bidang = $2, kutipan = $3,
           tanggal_selesai = $4, status = $5
       WHERE id = $6
       RETURNING id, kode_pesanan, judul, bidang, kutipan, foto_url,
                 to_char(tanggal_selesai, 'YYYY-MM-DD') AS tanggal_selesai,
                 dibuat_oleh, status, created_at`,
      [judul, bidang, kutipan, tanggalSelesai, status, id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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

  if (isAdmin) {
    const namaPelanggan = String(body.nama_pelanggan ?? '').trim();
    const layanan = String(body.layanan ?? '').trim();
    const isiUlasan = String(body.isi_ulasan ?? '').trim();

    if (namaPelanggan.length < 2 || namaPelanggan.length > 80) {
      return sendError(res, 400, 'Nama pelanggan harus 2 sampai 80 karakter.');
    }
    if (layanan.length < 2 || layanan.length > 120) {
      return sendError(res, 400, 'Layanan harus 2 sampai 120 karakter.');
    }
    if (isiUlasan.length < 5 || isiUlasan.length > 1000) {
      return sendError(res, 400, 'Isi ulasan harus 5 sampai 1000 karakter.');
    }

    try {
      const result = await pool.query(
        `INSERT INTO ulasan_pelanggan
           (kode_pesanan, nama_pelanggan, layanan, isi_ulasan, tampil, status)
         VALUES ($1, $2, $3, $4, TRUE, 'approved')
         RETURNING id, kode_pesanan, nama_pelanggan, layanan, isi_ulasan, status, created_at`,
        [String(body.kode_pesanan ?? '').trim() || null, namaPelanggan, layanan, isiUlasan],
      );
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  const kodePesanan = String(body.kode_pesanan ?? '').trim().toUpperCase();
  const isiUlasan = String(body.isi_ulasan ?? '').trim();

  if (!kodePesanan) return sendError(res, 400, 'Kode pesanan wajib diisi.');
  if (isiUlasan.length < 5 || isiUlasan.length > 1000) {
    return sendError(res, 400, 'Isi ulasan harus 5 sampai 1000 karakter.');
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
      return sendError(res, 409, 'Ulasan untuk pesanan ini sudah pernah dikirim.');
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

    const result = await pool.query(
      `INSERT INTO ulasan_pelanggan
         (kode_pesanan, nama_pelanggan, layanan, isi_ulasan, tampil, status)
       VALUES ($1, $2, $3, $4, FALSE, 'pending')
       RETURNING id, kode_pesanan, nama_pelanggan, layanan, isi_ulasan, status, created_at`,
      [kodePesanan, pesanan.nama_customer, layanan, isiUlasan],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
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

    if (namaPelanggan.length < 2 || namaPelanggan.length > 80) {
      return sendError(res, 400, 'Nama pelanggan harus 2 sampai 80 karakter.');
    }
    if (layanan.length < 2 || layanan.length > 120) {
      return sendError(res, 400, 'Layanan harus 2 sampai 120 karakter.');
    }
    if (isiUlasan.length < 5 || isiUlasan.length > 1000) {
      return sendError(res, 400, 'Isi ulasan harus 5 sampai 1000 karakter.');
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

app.get('/api/v1/slot-jadwal', optionalAuth, async (req, res) => {
  try {
    const tanggal = String(req.query.tanggal ?? '').trim();
    const filters = [];
    const values = [];

    if (tanggal) {
      if (!isValidDateString(tanggal)) {
        return sendError(res, 400, 'Tanggal tidak valid. Gunakan format YYYY-MM-DD.');
      }
      values.push(tanggal);
      filters.push(`s.tanggal = $${values.length}`);
    }
    if (req.user?.role === 'teknisi') {
      if (!req.user.id_teknisi) {
        return sendError(res, 403, 'Akun teknisi belum terhubung ke data teknisi.');
      }
      values.push(req.user.id_teknisi);
      filters.push(`s.id_teknisi = $${values.length}`);
    }

    const where = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
    const result = await pool.query(
      `${SLOT_SELECT} ${where} ORDER BY s.tanggal ASC, s.jam_mulai ASC, t.nama_teknisi ASC`,
      values,
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/v1/teknisi', authMiddleware, requireRole('admin', 'teknisi'), async (req, res) => {
  try {
    const result = await pool.query(
      req.user.role === 'teknisi'
        ? 'SELECT id_teknisi, nama_teknisi, bidang FROM teknisi WHERE id_teknisi = $1'
        : 'SELECT id_teknisi, nama_teknisi, bidang FROM teknisi ORDER BY id_teknisi ASC',
      req.user.role === 'teknisi' ? [req.user.id_teknisi] : [],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/slot-jadwal', authMiddleware, requireRole('admin', 'teknisi'), async (req, res) => {
  const body = req.body || {};
  const tanggal = String(body.tanggal ?? '').trim();
  const jamMulai = String(body.jam_mulai ?? '').trim();
  let idTeknisi = String(body.id_teknisi ?? '').trim();

  if (!isValidDateString(tanggal)) {
    return sendError(res, 400, 'Tanggal slot tidak valid. Gunakan format YYYY-MM-DD.');
  }
  if (!SLOT_TIMES.includes(jamMulai)) {
    return sendError(res, 400, `Jam slot harus salah satu dari ${SLOT_TIMES.join(', ')}.`);
  }

  if (req.user.role === 'teknisi') {
    if (!req.user.id_teknisi) {
      return sendError(res, 403, 'Akun teknisi belum terhubung ke data teknisi.');
    }
    idTeknisi = req.user.id_teknisi;
  }
  if (!idTeknisi) {
    return sendError(res, 400, 'Pilih teknisi untuk slot ini.');
  }

  const client = await pool.connect();
  let begun = false;

  try {
    await client.query('BEGIN');
    begun = true;

    const teknisiRes = await client.query('SELECT id_teknisi FROM teknisi WHERE id_teknisi = $1', [
      idTeknisi,
    ]);
    if (teknisiRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 400, 'Teknisi tidak ditemukan.');
    }

    await client.query("SELECT pg_advisory_xact_lock(hashtext('slot_jadwal_id'))");
    const idRes = await client.query(`
      SELECT COALESCE(MAX((substring(id_slot from 2))::int), 0) + 1 AS next_id
      FROM slot_jadwal
      WHERE id_slot ~ '^S[0-9]+$'
    `);
    const idSlot = `S${String(idRes.rows[0].next_id).padStart(4, '0')}`;

    await client.query(
      `INSERT INTO slot_jadwal (id_slot, tanggal, jam_mulai, id_teknisi, status_slot)
       VALUES ($1, $2, $3, $4, 'Tersedia')`,
      [idSlot, tanggal, jamMulai, idTeknisi],
    );

    const detailRes = await client.query(`${SLOT_SELECT} WHERE s.id_slot = $1`, [idSlot]);
    await client.query('COMMIT');
    res.status(201).json(detailRes.rows[0]);
  } catch (err) {
    if (begun) await client.query('ROLLBACK').catch(() => {});
    if (err.code === '23505') {
      return sendError(
        res,
        409,
        'Slot untuk teknisi tersebut pada tanggal dan jam itu sudah ada.',
      );
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.delete('/api/v1/slot-jadwal/:id', authMiddleware, requireRole('admin', 'teknisi'), async (req, res) => {
  const idSlot = String(req.params.id ?? '').trim();
  const client = await pool.connect();
  let begun = false;

  try {
    await client.query('BEGIN');
    begun = true;

    const slotRes = await client.query(
      'SELECT id_slot, id_teknisi, status_slot FROM slot_jadwal WHERE id_slot = $1 FOR UPDATE',
      [idSlot],
    );
    if (slotRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 404, 'Slot tidak ditemukan.');
    }

    const slot = slotRes.rows[0];
    if (req.user.role === 'teknisi' && slot.id_teknisi !== req.user.id_teknisi) {
      await client.query('ROLLBACK');
      return sendError(res, 403, 'Teknisi hanya dapat menghapus slot miliknya sendiri.');
    }
    if (slot.status_slot !== 'Tersedia') {
      await client.query('ROLLBACK');
      return sendError(res, 409, 'Slot sudah dipesan dan tidak dapat dihapus.');
    }

    await client.query('DELETE FROM slot_jadwal WHERE id_slot = $1', [idSlot]);
    await client.query('COMMIT');
    res.json({ id_slot: idSlot, removed: true });
  } catch (err) {
    if (begun) await client.query('ROLLBACK').catch(() => {});
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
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
          COUNT(*) FILTER (WHERE p.status = 'Menunggu')::int AS menunggu,
          COUNT(*) FILTER (WHERE p.status = 'Dikonfirmasi')::int AS dikonfirmasi,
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
    const pesanan = await getPesananByKode(String(req.params.kode ?? '').trim().toUpperCase());
    if (!pesanan) return sendError(res, 404, 'Pesanan tidak ditemukan.');
    res.json(pesanan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/pesanan', uploadDesain.single('file_desain'), async (req, res) => {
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
          res,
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

    if (uploadedFile) {
      if (!isKonveksi) {
        await client.query('ROLLBACK');
        return fail(400, 'File desain hanya untuk pesanan konveksi.');
      }
      fileDesain = `/uploads/desain/${uploadedFile.filename}`;
    }

    if (isServis) {
      if (butuhJadwal) {
        perangkat = String(body.perangkat ?? '').trim();
        if (!ALLOWED_PERANGKAT.includes(perangkat)) {
          await client.query('ROLLBACK');
          return fail(400, 'Pilih perangkat Handphone atau Laptop.');
        }

        idSlot = String(body.id_slot ?? '').trim();
        if (!idSlot) {
          await client.query('ROLLBACK');
          return fail(400, 'Pilih jadwal teknisi terlebih dahulu.');
        }

        const slotRes = await client.query(
          'SELECT id_slot, status_slot FROM slot_jadwal WHERE id_slot = $1 FOR UPDATE',
          [idSlot],
        );

        if (slotRes.rows.length === 0) {
          await client.query('ROLLBACK');
          return fail(400, 'Pilih jadwal teknisi terlebih dahulu.');
        }
        if (slotRes.rows[0].status_slot !== 'Tersedia') {
          await client.query('ROLLBACK');
          return fail(409, 'Slot sudah dipesan. Pilih slot lain.');
        }

        await client.query(`UPDATE slot_jadwal SET status_slot = 'Dipesan' WHERE id_slot = $1`, [
          idSlot,
        ]);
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
    } else {
      const parsedJumlah = normalizeJumlah(body.jumlah);
      if (parsedJumlah.error) {
        await client.query('ROLLBACK');
        return fail(400, parsedJumlah.error);
      }
      jumlah = parsedJumlah.value;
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
    const totalHarga = isServis
      ? daftarLayanan.reduce((sum, item) => sum + item.harga, 0) * jumlah
      : (Number(layanan.harga_rp) || 0) * jumlah;
    const catatan =
      String(body.catatan ?? body.keluhan ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 300) || null;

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
        (kode_pesanan, tanggal_pesan, nama_customer, no_telepon, id_layanan,
         perangkat, id_slot, jumlah, total_harga_rp, detail_ukuran, daftar_layanan,
         file_desain, catatan, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12, $13, 'Menunggu')
       RETURNING id_pesanan`,
      [
        kodePesanan,
        tanggalPesan,
        nama.value,
        telepon.value,
        idLayanan,
        perangkat,
        idSlot,
        jumlah,
        totalHarga,
        detailUkuran,
        daftarLayanan ? JSON.stringify(daftarLayanan) : null,
        fileDesain,
        catatan,
      ],
    );

    if (idSlot) {
      await client.query(`UPDATE slot_jadwal SET status_slot = 'Dipesan' WHERE id_slot = $1`, [
        idSlot,
      ]);
    }

    const detail = await getPesananByKode(kodePesanan, client);
    await client.query('COMMIT');
    keepUploaded = true;

    res
      .status(201)
      .json(detail || { id_pesanan: insertRes.rows[0].id_pesanan, kode_pesanan: kodePesanan });
  } catch (err) {
    if (begun) await client.query('ROLLBACK').catch(() => {});
    if (!keepUploaded) removeUploaded();
    if (err.code === '23505') {
      return sendError(res, 409, 'Slot sudah dipesan. Pilih slot lain.');
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.patch('/api/v1/pesanan/:kode', authMiddleware, async (req, res) => {
  const body = req.body || {};
  const status = String(body.status ?? '').trim();
  if (!ALLOWED_STATUS.includes(status)) {
    return sendError(res, 400, 'Status harus Menunggu, Dikonfirmasi, Selesai, atau Ditolak.');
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

    if (req.user.role === 'teknisi' && !isServis) {
      await client.query('ROLLBACK');
      return sendError(res, 403, 'Role teknisi hanya dapat mengubah pesanan Servis.');
    }
    if (req.user.role === 'konveksi' && pesanan.jenis_layanan !== 'Konveksi') {
      await client.query('ROLLBACK');
      return sendError(res, 403, 'Role konveksi hanya dapat mengubah pesanan Konveksi.');
    }

    if (status === 'Selesai' && req.user.role !== 'admin') {
      const docs = await client.query(
        `SELECT id FROM dokumentasi_testimoni
         WHERE kode_pesanan = $1 AND dibuat_oleh = $2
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
    }

    if (isServis && pesanan.id_slot) {
      const wasRejected = pesanan.status === 'Ditolak';
      const willBeRejected = status === 'Ditolak';

      if (willBeRejected && !wasRejected) {
        await client.query(`UPDATE slot_jadwal SET status_slot = 'Tersedia' WHERE id_slot = $1`, [
          pesanan.id_slot,
        ]);
      }

      if (!willBeRejected && wasRejected) {
        const slotRes = await client.query(
          'SELECT status_slot FROM slot_jadwal WHERE id_slot = $1 FOR UPDATE',
          [pesanan.id_slot],
        );

        if (slotRes.rows.length === 0) {
          await client.query('ROLLBACK');
          return sendError(res, 409, 'Slot jadwal terkait tidak ditemukan.');
        }
        if (slotRes.rows[0].status_slot !== 'Tersedia') {
          await client.query('ROLLBACK');
          return sendError(res, 409, 'Slot sudah dipesan. Pilih slot lain.');
        }

        await client.query(`UPDATE slot_jadwal SET status_slot = 'Dipesan' WHERE id_slot = $1`, [
          pesanan.id_slot,
        ]);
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
       SET status = $1, dikonfirmasi_oleh = $2, alasan_ditolak = $4
       WHERE kode_pesanan = $3`,
      [status, req.admin.id_admin, kodePesanan, alasanDitolak],
    );

    const detail = await getPesananByKode(kodePesanan, client);
    await client.query('COMMIT');
    res.json(sanitizeOrderForRole(detail, req.user.role));
  } catch (err) {
    if (begun) await client.query('ROLLBACK').catch(() => {});
    if (err.code === '23505') {
      return sendError(res, 409, 'Slot sudah dipesan. Pilih slot lain.');
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.post('/api/v1/chat', async (req, res) => {
  try {
    const result = await buildChatReply(req.body?.message);
    res.json(result);
  } catch {
    res.status(500).json({
      error: 'FAQ chat sedang tidak dapat memuat data. Coba lagi atau hubungi Contact Person.',
    });
  }
});

// ----------------------------------------------------------------- staff API

app.post('/api/v1/auth/login', async (req, res) => {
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
    const [summaryRes, topRes, laneRes, monthlyRes] = await Promise.all([
      pool.query(`
        SELECT
          COUNT(*)::int AS total_orders,
          COALESCE(SUM(p.total_harga_rp) FILTER (WHERE p.status IN ('Dikonfirmasi', 'Selesai')), 0)::int
            AS total_revenue_rp,
          COUNT(*) FILTER (WHERE p.status = 'Menunggu')::int AS menunggu,
          COUNT(*) FILTER (WHERE p.status = 'Dikonfirmasi')::int AS dikonfirmasi,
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
          COALESCE(SUM(p.total_harga_rp) FILTER (WHERE p.status IN ('Dikonfirmasi', 'Selesai')), 0)::int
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
          COALESCE(SUM(p.total_harga_rp) FILTER (WHERE p.status IN ('Dikonfirmasi', 'Selesai')), 0)::int
            AS pendapatan_rp
        FROM pesanan p
        JOIN layanan l ON l.id_layanan = p.id_layanan
        GROUP BY 1
      `),
      pool.query(`
        SELECT
          to_char(date_trunc('month', p.tanggal_pesan), 'YYYY-MM') AS bulan,
          COUNT(*)::int AS jumlah,
          COALESCE(SUM(p.total_harga_rp) FILTER (WHERE p.status IN ('Dikonfirmasi', 'Selesai')), 0)::int
            AS pendapatan_rp
        FROM pesanan p
        GROUP BY 1
        ORDER BY 1 ASC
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
        dikonfirmasi: summary.dikonfirmasi,
        selesai: summary.selesai,
        ditolak: summary.ditolak,
      },
      top_layanan: topRes.rows,
      lanes,
      monthly: monthlyRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan. Gunakan prefix /api/v1.' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof multer.MulterError) {
    const isFoto = err.field === 'foto';
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: isFoto ? 'Ukuran foto maksimal 5 MB.' : 'Ukuran file desain maksimal 15 MB.',
      });
    }
    return res.status(400).json({ error: isFoto ? 'Foto tidak valid.' : 'File desain tidak valid.' });
  }

  if (err.status === 400) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ error: err.message || 'Terjadi kesalahan pada server.' });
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
