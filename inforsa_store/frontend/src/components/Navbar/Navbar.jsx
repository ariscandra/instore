import { useEffect, useState } from 'react';
import { Menu, MessageSquare, Moon, Sun, X } from 'lucide-react';
import MetallicLogo from '../MetallicLogo/MetallicLogo';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda' },
  { to: '/servis', label: 'Servis' },
  { to: '/konveksi', label: 'Konveksi' },
  { to: '/testimoni', label: 'Testimoni' },
  { to: '/cek-status', label: 'Cek Pesanan' },
];

const iconButton =
  'relative inline-grid h-11 w-11 place-items-center rounded-xl border border-transparent text-muted transition-[color,border-color,transform] duration-150 hover:text-ink active:scale-[0.97]';

export default function Navbar({ route, navigate }) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const light = theme === 'light';

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isActive = (to) => {
    const hashIdx = to.indexOf('#');
    const hash = hashIdx >= 0 ? to.slice(hashIdx) : '';
    const base = hashIdx >= 0 ? to.slice(0, hashIdx) : to;
    if (route.path !== base) return false;
    if (!hash) {
      if (base === '/' && route.hash) return false;
      return true;
    }
    return route.hash === hash;
  };

  function go(to) {
    setMenuOpen(false);
    navigate(to);
  }

  function goHelp() {
    setMenuOpen(false);
    if (route.path === '/') {
      const target = document.getElementById('bantuan');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate('/#bantuan');
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 w-[min(100%-2rem,80rem)] items-center justify-between gap-2 lg:w-[min(100%-10rem,80rem)]">
        <a
          href="/"
          aria-label="Beranda INFORSA STORE"
          className="inline-flex min-h-11 min-w-11 items-center rounded-xl text-ink no-underline"
          onClick={(event) => {
            event.preventDefault();
            go('/');
          }}
        >
          <span aria-hidden="true">
            <MetallicLogo lightMode={light} />
          </span>
        </a>

        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            return (
              <a
                key={item.to}
                href={item.to}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium no-underline transition-colors',
                  active ? 'text-ink' : 'text-quiet hover:text-ink',
                )}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  go(item.to);
                }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className={cn(iconButton, 'icon-tip')}
            aria-label="Pusat Bantuan"
            data-tip="Bantuan"
            onClick={goHelp}
          >
            <MessageSquare size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={cn(iconButton, 'icon-tip')}
            aria-label={light ? 'Aktifkan tema gelap' : 'Aktifkan tema terang'}
            data-tip={light ? 'Tema Gelap' : 'Tema Terang'}
            onClick={toggleTheme}
          >
            {light ? (
              <Moon size={20} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Sun size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className={cn(iconButton, 'md:hidden')}
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? (
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div id="mobile-nav-menu" className="border-t border-hairline bg-canvas md:hidden">
          <nav
            className="mx-auto grid w-[min(100%-2rem,80rem)] gap-1 py-4"
            aria-label="Navigasi seluler"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <a
                  key={item.to}
                  href={item.to}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium no-underline transition-colors',
                    active ? 'bg-ink/5 text-ink' : 'text-quiet hover:text-ink',
                  )}
                  aria-current={active ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    go(item.to);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      ) : null}
      </header>
    </>
  );
}
