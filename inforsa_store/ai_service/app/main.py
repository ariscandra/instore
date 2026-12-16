import hmac
import os
from fastapi import FastAPI, HTTPException, Header
from dotenv import load_dotenv
from google import genai
from google.genai import types

from .schemas import ChatRequest, ChatResponse, OrderConfirmationRequest, OrderConfirmationResponse

load_dotenv()

app = FastAPI(
    title="INFORSA STORE AI Service",
    description="AI service for chatbot and order confirmation generation.",
    version="1.0.0",
)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite").strip()
SERVICE_API_KEY = (os.getenv("SERVICE_API_KEY") or os.getenv("INTERNAL_API_KEY") or "").strip()
try:
    GEMINI_TIMEOUT_MS = max(1000, int(os.getenv("GEMINI_TIMEOUT_MS", "15000")))
except ValueError:
    GEMINI_TIMEOUT_MS = 15000

client = (
    genai.Client(
        api_key=GEMINI_API_KEY,
        http_options=types.HttpOptions(timeout=GEMINI_TIMEOUT_MS),
    )
    if GEMINI_API_KEY
    else None
)

ORDER_SYSTEM_PROMPT = """
Kamu adalah asisten konfirmasi pesanan INFORSA STORE.

Tugasmu adalah membuat kalimat konfirmasi singkat berdasarkan informasi pesanan yang diberikan.

Aturan:
1. Gunakan bahasa Indonesia yang sopan dan natural.
2. Gunakan kode pesanan dan nama layanan sesuai input.
3. Jangan mengubah atau mengarang status pesanan.
4. Jika status Menunggu, jelaskan bahwa pesanan sudah tercatat dan menunggu konfirmasi admin.
5. Jika status Dikonfirmasi, jelaskan bahwa pesanan telah dikonfirmasi oleh admin.
6. Jika status Ditolak, sampaikan bahwa pesanan ditolak tanpa mengarang alasan penolakan.
7. Jangan mengarang harga, jadwal, atau informasi teknisi.
8. Hasilkan hanya satu kalimat konfirmasi.
""".strip()


def check_service_key(
    authorization: str | None,
    internal_api_key: str | None = None,
):
    # Optional internal service protection. Configure SERVICE_API_KEY (or
    # INTERNAL_API_KEY) on FastAPI and CUSTOM_AI_API_KEY on Express with the
    # same value. Left open when empty for local development.
    if not SERVICE_API_KEY:
        return
    expected_bearer = f"Bearer {SERVICE_API_KEY}"
    bearer_ok = bool(authorization) and hmac.compare_digest(authorization, expected_bearer)
    header_ok = bool(internal_api_key) and hmac.compare_digest(internal_api_key, SERVICE_API_KEY)
    if not (bearer_ok or header_ok):
        raise HTTPException(status_code=401, detail="Unauthorized")


def require_client():
    if client is None:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY belum dikonfigurasi.")
    return client


def generate_text(prompt: str, system_instruction: str) -> str:
    ai = require_client()
    response = ai.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.2,
            max_output_tokens=512,
        ),
    )
    result = (response.text or "").strip()
    if not result:
        raise HTTPException(status_code=502, detail="Model tidak mengembalikan teks.")
    return result


def order_confirmation_fallback(data: OrderConfirmationRequest) -> str:
    name = f"Halo {data.nama_customer}, " if data.nama_customer else "Halo, "
    code = f" dengan kode {data.kode_pesanan}" if data.kode_pesanan else ""
    service = data.nama_layanan or "pesanan Anda"
    status = data.status.strip().lower()

    if status == "menunggu":
        ending = "telah kami terima dan sedang menunggu konfirmasi admin."
    elif status == "dikonfirmasi":
        ending = "telah dikonfirmasi oleh admin."
    elif status == "ditolak":
        ending = "belum dapat kami proses karena status pesanan ditolak."
    else:
        ending = "sedang kami proses."

    return f"{name}pesanan {service}{code} {ending}"


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "inforsa-ai-service",
        "model_configured": bool(GEMINI_API_KEY),
        "model": GEMINI_MODEL,
    }


@app.post("/predict", response_model=ChatResponse)
def predict(
    payload: ChatRequest,
    authorization: str | None = Header(default=None),
    x_internal_api_key: str | None = Header(default=None),
):
    """Compatible with the existing Express callCustomModelAdapter contract."""
    check_service_key(authorization, x_internal_api_key)

    history_text = "\n".join(
        f"{item.role}: {item.text}" for item in payload.history
    )
    prompt = (
        f"Riwayat percakapan:\n{history_text}\n\n"
        f"Pesan customer:\n{payload.message}"
        if history_text else payload.message
    )

    try:
        reply = generate_text(
            prompt=prompt,
            system_instruction=payload.system_prompt or (
                "Kamu adalah asisten layanan pelanggan INFORSA STORE. "
                "Jawab berdasarkan informasi yang tersedia. Jangan mengarang informasi. "
                "Jika tidak tahu, arahkan customer ke Contact Person."
            ),
        )
        return ChatResponse(reply=reply)
    except HTTPException:
        raise
    except Exception as exc:
        # Returning an error lets the existing Express AI service apply its own fallback.
        raise HTTPException(status_code=502, detail=f"Chat model request failed: {type(exc).__name__}") from exc


@app.post("/order-confirmation", response_model=OrderConfirmationResponse)
def order_confirmation(
    payload: OrderConfirmationRequest,
    authorization: str | None = Header(default=None),
    x_internal_api_key: str | None = Header(default=None),
):
    check_service_key(authorization, x_internal_api_key)

    try:
        prompt = (
            "Buat satu kalimat konfirmasi berdasarkan data pesanan berikut:\n"
            f"Kode pesanan: {payload.kode_pesanan}\n"
            f"Nama customer: {payload.nama_customer or 'Tidak tersedia'}\n"
            f"Nama layanan: {payload.nama_layanan}\n"
            f"Status: {payload.status}"
        )
        reply = generate_text(prompt=prompt, system_instruction=ORDER_SYSTEM_PROMPT)
        return OrderConfirmationResponse(
            reply=reply,
            generated_by_ai=True,
            model=GEMINI_MODEL,
        )
    except Exception as exc:
        print(f"[ORDER CONFIRMATION ERROR] {type(exc).__name__}")
        return OrderConfirmationResponse(
            reply=order_confirmation_fallback(payload),
            generated_by_ai=False,
            model="template-fallback",
        )
