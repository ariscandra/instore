import { useEffect, useId, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send } from 'lucide-react';
import api, { getApiError } from '../api';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

const FAQS = [
  {
    question: 'Bagaimana alur jadwal servis laptop atau HP?',
    answer:
      'Pilih tanggal dan sesi rencana datang (Pagi, Siang, atau Sore) saat mengisi form. Tim teknisi kami akan mengonfirmasi jam pastinya di loket lewat tiket pesanan Anda.',
  },
  {
    question: 'Apakah bisa pesan lebih dari 1 jasa servis sekaligus?',
    answer:
      "Bisa. Di form pemesanan servis, gunakan tombol '+ Tambah Jasa Lain' untuk menggabungkan beberapa layanan dalam kategori perangkat yang sama (Laptop & PC saja atau HP saja).",
  },
  {
    question: 'Berapa harga konveksi PDH dan ukuran jumbo?',
    answer:
      'PDH American Drill mulai Rp135.000 dan Japanese Drill mulai Rp150.000 untuk ukuran S–XL. Ukuran di atas XL dikenakan tambahan +Rp10.000/pcs per kenaikan X (XXL +10k, XXXL +20k, XXXXL +30k), sedangkan Lanyard harga normal Rp20.000/pcs untuk minimal 20 pcs; di bawah 20 pcs Rp23.000/pcs.',
  },
  {
    question: 'Format file desain apa saja yang diterima untuk konveksi?',
    answer:
      'Anda wajib melampirkan file desain saat memesan (format PNG, JPG, WEBP, PDF, atau ZIP) agar tim konveksi bisa langsung mengecek detail bordir maupun sablon. File mentah AI atau CDR bisa diarsipkan ke ZIP terlebih dahulu.',
  },
  {
    question: 'Bagaimana cara mengecek progres pesanan saya?',
    answer:
      'Masukkan kode tiket (contoh: INF-261209-001) pada kolom Cek Status Pesanan di Beranda atau menu Cek Pesanan di bagian atas halaman.',
  },
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'bot',
  text: 'Halo! Saya Asisten INFORSA Store. Pilih pertanyaan di kiri atau tulis pertanyaanmu di bawah, ya.',
};

const markdownComponents = {
  p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  ul: ({ children }) => <ul className="list-disc pl-4 mb-1.5 space-y-0.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-4 mb-1.5 space-y-0.5">{children}</ol>,
  a: ({ children, href }) => (
    <a
      href={href}
      className="break-all underline"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => <pre className="overflow-x-auto">{children}</pre>,
};

function nextMessageId(ref) {
  ref.current += 1;
  return `help-${ref.current}`;
}

export default function HelpCenterPanel({ className }) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const logRef = useRef(null);
  const idRef = useRef(0);
  const inputId = useId();

  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  function askFaq(faq, index) {
    setActiveFaq(index);
    setMessages((current) => [
      ...current,
      { id: nextMessageId(idRef), role: 'user', text: faq.question },
      { id: nextMessageId(idRef), role: 'bot', text: faq.answer },
    ]);
  }

  async function sendMessage(rawMessage) {
    const text = String(rawMessage ?? '').replace(/\s+/g, ' ').trim();
    if (!text || sending) return;

    const history = messages
      .filter((message) => message.id !== 'welcome' && !message.error)
      .slice(-6)
      .map(({ role, text: messageText }) => ({ role, text: messageText }));

    setInput('');
    setActiveFaq(null);
    setMessages((current) => [...current, { id: nextMessageId(idRef), role: 'user', text }]);
    setSending(true);

    try {
      const response = await api.post('/chat', { message: text, history });
      const reply = String(response.data?.reply || '').trim();
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId(idRef),
          role: 'bot',
          text: reply || 'Pertanyaan belum dapat dijawab. Coba tulis dengan kalimat yang lebih spesifik.',
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId(idRef),
          role: 'bot',
          error: true,
          text: getApiError(error, 'Asisten sedang tidak dapat terhubung. Coba beberapa saat lagi.'),
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div className={cn('grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]', className)}>
      <aside className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5">
        <h3 className="text-sm font-semibold tracking-tight text-ink">
          Pertanyaan yang sering diajukan
        </h3>
        <div className="mt-3 grid gap-2">
          {FAQS.map((faq, index) => (
            <button
              key={faq.question}
              type="button"
              className={cn(
                'rounded-xl border p-3 text-left text-sm leading-snug transition-colors',
                activeFaq === index
                  ? 'border-ink/35 bg-canvas text-ink'
                  : 'border-hairline bg-surface text-ink hover:border-ink/25',
              )}
              aria-pressed={activeFaq === index}
              onClick={() => askFaq(faq, index)}
            >
              {faq.question}
            </button>
          ))}
        </div>
      </aside>

      <section
        className="flex h-[420px] min-w-0 flex-col rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5"
        aria-label="Obrolan dengan asisten"
      >
        <h3 className="border-b border-hairline pb-3 text-sm font-semibold tracking-tight text-ink">
          Tanya Admin
        </h3>
        <div
          ref={logRef}
          className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1"
          role="log"
          aria-live="polite"
          aria-label="Riwayat percakapan"
        >
          {messages.map((message) =>
            message.role === 'assistant' || message.role === 'bot' ? (
              <div key={message.id} className="flex min-w-0 justify-start">
                <div className="min-w-0 max-w-[85%]">
                  <p className="mb-1 text-[0.6875rem] font-medium uppercase tracking-wider text-quiet">
                    Asisten INFORSA Store
                  </p>
                  <div className="min-w-0 overflow-x-auto break-words rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm leading-relaxed">
                    <ReactMarkdown components={markdownComponents}>{message.text}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ) : (
              <div key={message.id} className="flex justify-end">
                <p className="max-w-[85%] whitespace-pre-line break-words rounded-xl border border-hairline bg-backing px-3.5 py-2.5 text-sm leading-relaxed">
                  {message.text}
                </p>
              </div>
            ),
          )}

          {sending ? (
            <div className="flex justify-start">
              <div className="max-w-[85%]">
                <p className="mb-1 text-[0.6875rem] font-medium uppercase tracking-wider text-quiet">
                  Asisten INFORSA Store
                </p>
                <div
                  className="flex items-center gap-1.5 rounded-xl border border-hairline bg-canvas px-3.5 py-3"
                  role="status"
                  aria-label="Asisten sedang mengetik"
                >
                  <span className="sr-only">Asisten sedang mengetik</span>
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink/45 motion-reduce:animate-none"
                      style={{ animationDelay: `${delay}ms` }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 border-t border-hairline pt-4">
          <Label htmlFor={inputId} className="sr-only">
            Pesan
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id={inputId}
              type="text"
              autoComplete="off"
              maxLength={500}
              className="h-11"
              placeholder="Tulis pertanyaanmu di sini..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <Button
              type="submit"
              variant="specular"
              className="h-11 shrink-0"
              disabled={sending || !input.trim()}
            >
              <Send size={17} strokeWidth={1.75} aria-hidden="true" />
              Kirim
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
