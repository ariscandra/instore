import { useEffect } from 'react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import MetallicLogo from '../MetallicLogo/MetallicLogo';
import { DEFAULT_STAFF_PATH, ROLE_LABEL, STAFF_MENU } from './staffConfig';
import { cn } from '../../lib/utils';

const menuLinkClass = cn(
  'flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-2.5 text-left text-sm font-medium leading-snug text-quiet no-underline',
  'transition-[color,background-color,border-color,transform] hover:bg-ink/5 hover:text-ink active:scale-[0.98]',
);

function SidebarContent({
  role,
  name,
  activePath,
  navigate,
  theme,
  toggleTheme,
  onLogout,
  onClose,
}) {
  const light = theme === 'light';
  const defaultPath = DEFAULT_STAFF_PATH[role] || '/dashboard/ringkasan';
  const items = STAFF_MENU.filter((item) => item.roles.includes(role));

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <a
          href={defaultPath}
          className="inline-flex min-h-11 min-w-11 items-center rounded-xl no-underline"
          aria-label="Beranda Dasbor Staf"
          onClick={(event) => {
            event.preventDefault();
            navigate(defaultPath);
            onClose?.();
          }}
        >
          <span aria-hidden="true">
            <MetallicLogo lightMode={light} />
          </span>
        </a>

        {onClose ? (
          <button
            type="button"
            className="icon-tip inline-grid h-11 w-11 place-items-center rounded-xl border border-transparent text-muted transition-colors hover:text-ink"
            onClick={onClose}
            aria-label="Tutup menu dasbor"
          >
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="mt-4 rounded-xl border border-hairline bg-surface p-3">
        <p className="text-[0.9375rem] font-medium leading-snug break-words">
          {name || 'Staf Counter'}
        </p>
        <p className="mt-0.5 font-mono text-xs leading-snug text-quiet">
          {ROLE_LABEL[role] || role}
        </p>
      </div>

      <nav
        className="mt-4 grid gap-1 border-t border-hairline pt-3"
        aria-label="Navigasi area staf"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = activePath === item.to;
          return (
            <a
              key={item.to}
              href={item.to}
              className={cn(
                menuLinkClass,
                active && 'border-ink/25 bg-surface text-ink',
              )}
              aria-current={active ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                navigate(item.to);
                onClose?.();
              }}
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div className="mt-auto grid gap-1 border-t border-hairline pt-4">
        <button type="button" className={menuLinkClass} onClick={toggleTheme}>
          {light ? (
            <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Sun size={18} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{light ? 'Tema Gelap' : 'Tema Terang'}</span>
        </button>

        <button type="button" className={menuLinkClass} onClick={onLogout}>
          <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}

export default function DashboardSidebar({
  role,
  name,
  activePath,
  navigate,
  theme,
  toggleTheme,
  onLogout,
  drawerOpen,
  setDrawerOpen,
}) {
  const light = theme === 'light';
  const defaultPath = DEFAULT_STAFF_PATH[role] || '/dashboard/ringkasan';

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-hairline bg-canvas lg:hidden">
        <div className="mx-auto flex min-h-16 w-[min(100%-2rem,80rem)] items-center justify-between gap-3">
          <a
            href={defaultPath}
            className="inline-flex min-h-11 min-w-11 items-center rounded-xl no-underline"
            aria-label="Dasbor Staf INFORSA STORE"
            onClick={(event) => {
              event.preventDefault();
              navigate(defaultPath);
            }}
          >
            <span aria-hidden="true">
              <MetallicLogo lightMode={light} />
            </span>
          </a>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-medium text-quiet">
              {ROLE_LABEL[role] || role}
            </span>
            <button
              type="button"
              className="icon-tip inline-grid h-11 w-11 place-items-center rounded-xl border border-transparent text-muted transition-colors hover:text-ink"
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
              className="icon-tip inline-grid h-11 w-11 place-items-center rounded-xl border border-transparent text-muted transition-colors hover:text-ink"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="staff-drawer"
              aria-label="Buka menu staf"
            >
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <aside
        className="sticky top-0 hidden h-svh flex-col overflow-y-auto border-r border-hairline bg-canvas px-4 py-6 lg:flex"
        aria-label="Menu dasbor staf"
      >
        <SidebarContent
          role={role}
          name={name}
          activePath={activePath}
          navigate={navigate}
          theme={theme}
          toggleTheme={toggleTheme}
          onLogout={onLogout}
        />
      </aside>

      {drawerOpen ? (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          id="staff-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu staf"
        >
          <button
            type="button"
            className="absolute inset-0 border-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu staf"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col overflow-y-auto border-r border-hairline bg-canvas p-4">
            <SidebarContent
              role={role}
              name={name}
              activePath={activePath}
              navigate={navigate}
              theme={theme}
              toggleTheme={toggleTheme}
              onLogout={onLogout}
              onClose={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
