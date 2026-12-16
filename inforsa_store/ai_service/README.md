# INFORSA STORE AI Service

FastAPI service untuk:
- `POST /predict`: kompatibel dengan payload `callCustomModelAdapter()` di Express.
- `POST /order-confirmation`: membuat kalimat konfirmasi menggunakan Gemini 3.1 Flash-Lite.
- `GET /health`: health check.

## Menjalankan (Windows PowerShell)

```powershell
cd inforsa_store/ai_service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Isi `GEMINI_API_KEY` di `.env`, lalu jalankan:

```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Untuk produksi, bind ke `0.0.0.0` di belakang reverse proxy dan isi `SERVICE_API_KEY` di FastAPI serta `CUSTOM_AI_API_KEY` dengan nilai sama di backend Express.

Dokumentasi endpoint tersedia di `http://127.0.0.1:8000/docs`.

## Kontrak endpoint chatbot

`POST /predict`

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

Response:

```json
{"reply": "Silakan cek katalog layanan INFORSA STORE..."}
```

## Kontrak Order Confirmation

`POST /order-confirmation`

```json
{
  "kode_pesanan": "INF-261106-002",
  "nama_customer": "Andi",
  "nama_layanan": "Servis Laptop",
  "status": "Menunggu"
}
```

Response:

```json
{
  "reply": "Halo Andi, pesanan Servis Laptop dengan kode INF-261106-002 telah kami terima dan sedang menunggu konfirmasi admin.",
  "generated_by_ai": true,
  "model": "gemini-3.1-flash-lite"
}
```

Jika pemanggilan model gagal, endpoint Order Confirmation mengembalikan template fallback dengan `generated_by_ai: false`. Data pesanan tetap menjadi tanggung jawab backend Express.

## Catatan integrasi

- Express chatbot dapat diarahkan ke `http://127.0.0.1:8000/predict` melalui `CUSTOM_AI_URL`.
- Order Confirmation dipanggil Express ke `POST ${AI_SERVICE_BASE_URL}/order-confirmation` dengan data pesanan terstruktur.
- Jangan mengirim API key Gemini dari frontend. Simpan hanya di `.env` FastAPI.
- Endpoint ini belum di-deploy; alamat localhost hanya untuk pengujian lokal.
