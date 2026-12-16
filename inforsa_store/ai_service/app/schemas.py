from typing import Literal
from pydantic import BaseModel, Field


class HistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    text: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=600)
    history: list[HistoryMessage] = Field(default_factory=list)
    system_prompt: str | None = None


class ChatResponse(BaseModel):
    reply: str


class OrderConfirmationRequest(BaseModel):
    kode_pesanan: str = Field(min_length=1, max_length=80)
    nama_customer: str | None = Field(default=None, max_length=120)
    nama_layanan: str = Field(min_length=1, max_length=160)
    status: Literal["Menunggu", "Dikonfirmasi", "Ditolak"]


class OrderConfirmationResponse(BaseModel):
    reply: str
    generated_by_ai: bool
    model: str
