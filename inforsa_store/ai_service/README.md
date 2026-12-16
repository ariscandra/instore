# INFORSA STORE AI Service

FastAPI service untuk menghubungkan backend INFORSA STORE dengan model Gemini. Service menyediakan endpoint chatbot dan generator kalimat konfirmasi pesanan. API key Gemini disimpan di environment service, bukan di frontend.

## Endpoint

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/health` | Health check dan status konfigurasi model. |
| `POST` | `/predict` | Menghasilkan balasan chatbot sesuai kontrak adapter AI Express. |
| `POST` | `/order-confirmation` | Menghasilkan satu kalimat konfirmasi dari data pesanan. |

Dokumentasi interaktif tersedia di `http://127.0.0.1:8000/docs` setelah service dijalankan.

## Menjalankan di Windows CMD

Jalankan perintah dari root repository (`instore`):

```cmd
cd inforsa_store\ai_service
py -3.13 -m venv .venv
.venv\Scripts\activate.bat
python -m pip install -r requirements.txt
copy .env.example .env
```

Buka `inforsa_store\ai_service\.env`, lalu isi konfigurasi berikut:

```env
GEMINI_API_KEY=isi_api_key_gemini_di_mesin_lokal
GEMINI_MODEL=gemini-3.1-flash-lite
SERVICE_API_KEY=
```

`SERVICE_API_KEY` bersifat opsional untuk pengujian lokal. Jika diisi, backend Express harus mengirim token yang sama sebagai bearer token. Jangan memasukkan API key ke source code, frontend, atau repository.

Jalankan FastAPI:

```cmd
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Service berjalan pada `http://127.0.0.1:8000`. Biarkan terminal ini tetap aktif selama backend memerlukan AI Service.

## Kontrak chatbot

`POST /predict` menerima payload berikut:

```json
{
  "message": "Apa saja layanan yang tersedia?",
  "history": [
    {"role": "user", "text": "Halo"},
    {"role": "assistant", "text": "Halo, ada yang bisa dibantu?"}
  ],
  "system_prompt": "Instruksi chatbot dari backend"
}
```

Response sukses:

```json
{"reply": "Silakan cek katalog layanan INFORSA STORE..."}
```

`history` dapat berupa array kosong. Nilai `role` yang diterima adalah `user` atau `assistant`. Jika pemanggilan model chatbot gagal, endpoint mengembalikan HTTP error agar adapter/backend dapat menjalankan fallback-nya.

## Kontrak Order Confirmation

`POST /order-confirmation` menerima data pesanan terstruktur:

```json
{
  "kode_pesanan": "INF-261106-002",
  "nama_customer": "Andi",
  "nama_layanan": "Servis Laptop",
  "status": "Menunggu"
}
```

Status yang diterima: `Menunggu`, `Dikonfirmasi`, dan `Ditolak`.

Response ketika teks berhasil dibuat oleh model:

```json
{
  "reply": "Halo Andi, pesanan Servis Laptop dengan kode INF-261106-002 telah kami terima dan sedang menunggu konfirmasi admin.",
  "generated_by_ai": true,
  "model": "gemini-3.1-flash-lite"
}
```

Jika pemanggilan model gagal, endpoint tetap mengembalikan template konfirmasi dengan `generated_by_ai: false` dan `model: "template-fallback"`. Data pesanan dan status resminya tetap menjadi tanggung jawab backend Express.

## Integrasi dengan Express

- Chatbot menggunakan `POST /predict`. Backend mengirim `message`, `history`, dan `system_prompt`. URL lokal umumnya `http://127.0.0.1:8000/predict`, diatur melalui `CUSTOM_AI_URL`.
- Order Confirmation menggunakan `POST /order-confirmation`. Backend membentuk URL dari `AI_SERVICE_BASE_URL`, misalnya `http://127.0.0.1:8000`, lalu menambahkan path `/order-confirmation`.
- Jika proteksi internal diaktifkan, isi `SERVICE_API_KEY` di AI Service dan konfigurasi token yang sama pada backend (`CUSTOM_AI_API_KEY` atau `SERVICE_API_KEY`, sesuai adapter).
- Jangan pernah mengirim `GEMINI_API_KEY` dari browser/frontend.

## Catatan operasional

- `127.0.0.1` hanya dapat diakses dari mesin yang sama. Untuk deployment, atur jaringan, reverse proxy, HTTPS, dan autentikasi internal dengan benar.
- Jika FastAPI tidak aktif, backend tidak dapat mengakses endpoint AI. Pastikan service berjalan sebelum menguji integrasi.
- Evaluasi pemilihan model Order Confirmation dilakukan pada sembilan sampel. Nilai eksperimen merupakan evaluasi awal dan tidak boleh ditafsirkan sebagai jaminan akurasi untuk seluruh pesanan.
