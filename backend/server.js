const express = require("express");
const cors = require("cors");
const pool = require("./db");
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.json());

const PORT = 3000;
//API ALAT
// MENAMPILKAN SELURUH ALAT
// MENAMPILKAN SEMUA ALAT + NAMA KATEGORI
app.get("/api/alat", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        a.id_alat,
        a.id_kategori,
        k.nama_kategori,
        a.nama_alat,
        a.kondisi,
        a.stok,
        a.lokasi
      FROM alat a
      JOIN kategori_alat k ON a.id_kategori = k.id_kategori
      ORDER BY a.id_alat
    `);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data alat",
    });
  }
});

// MENAMPILKAN ALAT SESUAI ID
app.get("/api/alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "ID alat harus berupa bilangan bulat positif",
    });
  }

  try {
    const result = await pool.query(`
      SELECT 
        a.id_alat,
        a.id_kategori,
        k.nama_kategori,
        a.nama_alat,
        a.kondisi,
        a.stok,
        a.lokasi
      FROM alat a
      JOIN kategori_alat k ON a.id_kategori = k.id_kategori
      WHERE a.id_alat = $1
    `, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "alat tidak ditemukan",
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data alat",
    });
  }
});

//DELETE ALAT
app.delete("/api/alat/:id", async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({
      message: "ID tidak valid",
    });
  }

  try {
    const result = await pool.query("SELECT * FROM alat WHERE id_alat = $1", [
      id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "alat tidak ditemukan.",
      });
    }

    await pool.query(`DELETE FROM alat WHERE id_alat = $1`, [id]);
    return res.status(200).json({ message: "Berhasil hapus data" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

//UNTUK MENAMBAHKAN ALAT
app.post("/api/alat", async (req, res) => {
  const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;
  const stokNum = Number(stok);

  // BUAT VALIDASI
  if (
    !id_kategori ||
    isNaN(id_kategori) ||
    id_kategori <= 0 ||
    !nama_alat ||
    typeof nama_alat !== "string" ||
    nama_alat.trim() === "" ||
    !kondisi ||
    typeof kondisi !== "string" ||
    kondisi.trim() === "" ||
    stok == null ||
    isNaN(stok) ||
    stok < 0 ||
    !id_kategori
  ) {
    return res.status(400).json({ message: "Data alat tidak valid" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO alat
      (id_kategori, nama_alat, kondisi, stok, lokasi)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        id_kategori,
        nama_alat.trim(),
        kondisi ? kondisi.trim() : null,
        stokNum,
        lokasi,
      ],
    );
    res.status(201).json({
      message: "alat berhasil ditambahkan",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Gagal menambahkan alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat menambahkan alat",
    });
  }
});

//UNTUK MEMPERBARUI ALAT
app.put('/api/alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { id_alat, id_kategori,nama_alat, kondisi, stok, lokasi } = req.body;
  const id_alatNum = Number(id_alat);
  const id_kategoriNum = Number(id_kategori);
  const nama_alatTrim = nama_alat?.trim();
  const kondisiTrim = kondisi?.trim();
  const stokNum = Number(stok);
  const lokasiTrim = lokasi?.trim();

  if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ message: 'ID kategori alat tidak valid' });
  try {
    const result = await pool.query(
      `UPDATE alat SET id_kategori=$1, nama_alat=$2, kondisi=$3, stok=$4, lokasi=$5 WHERE id_alat=$6 RETURNING *`,
      [id_kategoriNum, nama_alatTrim, kondisiTrim, stokNum, lokasiTrim, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Data alat tidak ditemukan' });
    res.status(200).json({ message: 'Data alat berhasil diperbarui', data: result.rows[0] });
  } catch (e) { res.status(500).json({ message: e.message }); }
});


//API KATEGORI ALAT
//UNTUK MENAMPILKAN SELURUH KATEGORI
app.get('/api/kategori_alat', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM kategori_alat ORDER BY id_kategori'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil seluruh category:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data category'
    });
  }
});
//UNTUK MENAMPILKAN KATEGORI SESUAI ID
app.get('/api/kategori_alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID category harus berupa bilangan bulat positif'
    });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM kategori_alat WHERE id_kategori = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Category tidak ditemukan'
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil Category:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data Category'
    });
  }
});

// EDIT KATEGORI
app.put('/api/kategori_alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { nama_kategori, deskripsi } = req.body;
  const namaKategoriTrim = nama_kategori?.trim();
  const deskripsiTrim = deskripsi?.trim();

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID kategori tidak valid' });
  }
  if (!namaKategoriTrim) {
    return res.status(400).json({ message: 'Nama kategori wajib diisi' });
  }

  try {
    const result = await pool.query(
      'UPDATE kategori_alat SET nama_kategori = $1, deskripsi = $2 WHERE id_kategori = $3 RETURNING *',
      [namaKategoriTrim, deskripsiTrim, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Data kategori tidak ditemukan' });
    }
    res.status(200).json({ message: 'Data kategori berhasil diperbarui', data: result.rows[0] });
  } catch (e) {
    console.error('Gagal memperbarui kategori:', e.message);
    res.status(500).json({ message: e.message });
  }
});
// 

// DELETE KATEGORI
app.delete('/api/kategori_alat/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID kategori tidak valid' });
  }

  try {
    const result = await pool.query(
      'DELETE FROM kategori_alat WHERE id_kategori = $1 RETURNING *',
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Data kategori tidak ditemukan' });
    }
    res.status(200).json({ message: 'Berhasil hapus kategori' });
  } catch (e) {
    console.error('Gagal menghapus kategori:', e.message);
    res.status(500).json({ message: e.message });
  }
});


//API PEMINJAMAN
//UNTUK MENAMPILKAN SELURUH PEMINJAMAN
app.get('/api/peminjaman', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM peminjaman ORDER BY id_alat'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil seluruh peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data peminjaman'
    });
  }
});
//UNTUK MENAMPILKAN PEMINJAMAN SESUAI ID
app.get('/api/peminjaman/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID category harus berupa bilangan bulat positif'
    });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM peminjaman WHERE id_alat = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Category tidak ditemukan'
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil Category:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data Category'
    });
  }
});

//UNTUK MENAMBAH PEMINJAMAN
app.post("/api/peminjaman", async (req, res) => {
  const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;

  // BUAT VALIDASI
  if (
    !id_alat ||
    !nama_peminjam ||
    !kelas ||
    !tanggal_pinjam ||
    !status    
  ) {
    return res.status(400).json({ message: "Data alat tidak valid" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO peminjaman
      (id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali,jumlah,status)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        id_alat,
        nama_peminjam,
        kelas,
        tanggal_pinjam,
        tanggal_kembali || null,
        jumlah,
        status
      ],
    );
    res.status(201).json({
      message: "alat berhasil ditambahkan",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Gagal menambahkan alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat menambahkan alat",
    });
  }
});

//UNTUK MEMPERBARUI PEMINJAMAN
app.put('/api/peminjaman/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;

  if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ message: 'ID peminjaman tidak valid' });
  try {
    const result = await pool.query(
      `UPDATE peminjaman SET id_alat=$1, nama_peminjam=$2, kelas=$3, tanggal_pinjam=$4, tanggal_kembali=$5, jumlah=$6, status=$7 WHERE id_peminjaman=$8 RETURNING *`,
      [id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali || null, jumlah, status, id] // [DIUBAH: tanggal_kembali || null]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Data peminjaman tidak ditemukan' });
    res.status(200).json({ message: 'Data peminjaman berhasil diperbarui', data: result.rows[0] });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// DELETE PEMINJAMAN
app.delete('/api/peminjaman/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID peminjaman tidak valid' });
  }

  try {
    const result = await pool.query(
      'DELETE FROM peminjaman WHERE id_peminjaman = $1 RETURNING *',
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Data peminjaman tidak ditemukan' });
    }
    res.status(200).json({ message: 'Berhasil hapus data peminjaman' });
  } catch (e) {
    console.error('Gagal menghapus peminjaman:', e.message);
    res.status(500).json({ message: e.message });
  }
});


app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});