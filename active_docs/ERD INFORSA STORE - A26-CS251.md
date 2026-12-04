# ERD INFORSA STORE

Sistem Order dan Appointment Scheduling. Tim A26-CS251. Usulan dari jalur Data Science, perlu disepakati FS dan AI Engineer.

PK = primary key. FK = foreign key. UQ = unik. Angka di ujung garis = jumlah: 1 (tepat satu), N (banyak), 0..1 (nol atau satu).

Tipe yang tidak dicetak ulang di kotak FK sama dengan PK tujuan. Diagram menulis `FK?` pada `dikonfirmasi_oleh`: kolom itu usulan opsional, bertanda garis putus-putus.

## layanan

| Kolom | Tipe | Kunci | Catatan di diagram |
| --- | --- | --- | --- |
| id_layanan | VARCHAR(4) | PK | |
| kode_layanan | VARCHAR(10) | UQ | |
| nama_layanan | VARCHAR(80) | | |
| jenis_layanan | | | Servis/Konveksi |
| kategori_perangkat | VARCHAR(12) | | |
| harga_rp | INTEGER | | |
| butuh_jadwal | BOOLEAN | | |

## pesanan

| Kolom | Tipe | Kunci | Catatan di diagram |
| --- | --- | --- | --- |
| kode_pesanan | VARCHAR(16) | PK | |
| tanggal_pesan | DATE | | |
| nama_customer | VARCHAR(60) | | |
| no_telepon | VARCHAR(13) | | |
| id_layanan | VARCHAR(4) | FK → layanan | |
| perangkat | VARCHAR(12) | | |
| id_slot | VARCHAR(5) | FK → slot_jadwal | |
| jumlah | INTEGER | | >= 1 |
| total_harga_rp | INTEGER | | |
| status | | | Menunggu, Dikonfirmasi, Selesai, Ditolak |
| dikonfirmasi_oleh | | FK? → admin | Usulan opsional |

## slot_jadwal

| Kolom | Tipe | Kunci | Catatan di diagram |
| --- | --- | --- | --- |
| id_slot | VARCHAR(5) | PK | |
| tanggal | DATE | | |
| jam_mulai | TIME | | |
| id_teknisi | VARCHAR(4) | FK → teknisi | |
| status_slot | | | Tersedia/Dipesan |

## teknisi

| Kolom | Tipe | Kunci | Catatan di diagram |
| --- | --- | --- | --- |
| id_teknisi | VARCHAR(4) | PK | |
| nama_teknisi | VARCHAR(60) | | |
| bidang | VARCHAR(30) | | |

## admin

| Kolom | Tipe | Kunci | Catatan di diagram |
| --- | --- | --- | --- |
| id_admin | SERIAL | PK | |
| username | VARCHAR(30) | UQ | |
| password_hash | TEXT (hash) | | |

## Relasi

Label garis mengikuti diagram.

| Dari | Kardinalitas | Ke | Label |
| --- | --- | --- | --- |
| layanan | 1 — N | pesanan | dipesan dalam |
| teknisi | 1 — N | slot_jadwal | dikerjakan oleh |
| slot_jadwal | 0..1 — 0..1 | pesanan | dijadwalkan di |
| admin | 1 — N | pesanan | usulan opsional, garis putus-putus |

Pada garis slot, angka 0..1 tercetak di kedua ujung. Ringkasan di diagram menulis relasi itu sebagai `slot_jadwal 0..1 — 0..1 pesanan (aktif)`.

```mermaid
erDiagram
  layanan ||--o{ pesanan : "dipesan dalam"
  teknisi ||--o{ slot_jadwal : "dikerjakan oleh"
  slot_jadwal |o--o| pesanan : "dijadwalkan di"
  admin |o--o{ pesanan : "usulan opsional"
```

## Aturan penting

- Satu slot hanya untuk satu pesanan aktif: indeks unik parsial pada `pesanan(id_slot)` untuk `status <> 'Ditolak'`. Pesanan Ditolak membebaskan slot. Pesanan Selesai tetap memegang slot.
- Servis wajib punya `id_slot`. Konveksi `id_slot = NULL`. Total harga dihitung server (`harga_rp × jumlah`), bukan diisi customer. Satu `harga_rp` per layanan. Subtipe perangkat tidak menambah harga.
- `jenis_layanan` dan `nama_layanan` tidak disimpan di pesanan karena turunan dari layanan (ada di `pesanan.csv` hanya untuk keterbacaan).
- Tabel jadwal pada Project Plan = `slot_jadwal`. Slot berisi tanggal, jam, dan teknisi.
- Relasi admin ke pesanan (garis putus-putus) opsional, untuk mencatat siapa yang mengonfirmasi. Tanpa itu, admin hanya untuk login.

Diagram asli menulis status sebagai "3 pilihan". Nilai yang disebut di aturan lama: Ditolak. Pada 4 Desember 2026 status dikunci menjadi empat: Menunggu, Dikonfirmasi, Selesai, Ditolak. Data bersih tidak dirombak. Selesai pada data mentah tetap terpetakan ke Dikonfirmasi.
