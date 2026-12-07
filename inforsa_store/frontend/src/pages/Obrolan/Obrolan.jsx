import { ArrowLeft } from 'lucide-react';
import HelpCenterPanel from '../../components/HelpCenterPanel';

export default function Obrolan({ navigate }) {
  return (
    <div className="mx-auto w-[min(100%-2rem,80rem)] py-8 pb-16 lg:w-[min(100%-10rem,80rem)]">
      <a
        href="/"
        className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted no-underline transition-colors hover:text-ink"
        onClick={(event) => {
          event.preventDefault();
          navigate('/');
        }}
      >
        <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
        Beranda
      </a>

      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Pusat Bantuan</h1>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-quiet">
            Pertanyaan umum dan obrolan langsung dengan Asisten INFORSA Store.
          </p>
        </header>

        <HelpCenterPanel />
      </div>
    </div>
  );
}
