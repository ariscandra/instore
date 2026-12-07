import { useEffect, useState } from 'react';
import { clearAdminSession, getAdminSession } from '../../api';
import DashboardSidebar from '../../components/DashboardSidebar/DashboardSidebar';
import {
  DEFAULT_STAFF_PATH,
  STAFF_ROLES,
} from '../../components/DashboardSidebar/staffConfig';
import { useTheme } from '../../hooks/useTheme';
import BoardView from './BoardView';
import DokumentasiSayaView from './DokumentasiSayaView';
import KelolaAkunView from './KelolaAkunView';
import OverviewView from './OverviewView';
import TestimoniView from './TestimoniView';

function normalizeStaffPath(path) {
  if (path.startsWith('/staff')) {
    const suffix = path.slice('/staff'.length);
    return `/dashboard${suffix}`;
  }
  return path;
}

export default function Dashboard({ route, navigate }) {
  const [session] = useState(() => getAdminSession());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const role = session?.admin?.role || null;
  const authorized = Boolean(session?.admin && STAFF_ROLES.includes(role));
  const defaultPath = DEFAULT_STAFF_PATH[role] || '/dashboard/ringkasan';
  const normalizedPath = normalizeStaffPath(route.path);
  const name = session?.admin?.nama_teknisi || session?.admin?.username || 'Staf';

  useEffect(() => {
    if (!authorized) {
      navigate('/masuk', { replace: true });
      return;
    }

    const allowedForPath = (() => {
      if (normalizedPath === '/dashboard' || normalizedPath === '/dashboard/ringkasan') {
        return role === 'admin';
      }
      if (normalizedPath === '/dashboard/status') return role === 'admin';
      if (normalizedPath === '/dashboard/servis') return role === 'admin' || role === 'teknisi';
      if (normalizedPath === '/dashboard/konveksi') return role === 'admin' || role === 'konveksi';
      if (normalizedPath === '/dashboard/dokumentasi') {
        return role === 'teknisi' || role === 'konveksi';
      }
      if (normalizedPath === '/dashboard/testimoni') return role === 'admin';
      if (normalizedPath === '/dashboard/akun') return role === 'admin';
      return false;
    })();

    if (!allowedForPath) {
      navigate(defaultPath, { replace: true });
    }
  }, [authorized, normalizedPath, role, defaultPath, navigate]);

  if (!authorized) return null;

  function logout() {
    clearAdminSession();
    navigate('/masuk', { replace: true });
  }

  let activePath = normalizedPath;
  if (normalizedPath === '/dashboard') activePath = defaultPath;

  let content;
  if ((normalizedPath === '/dashboard' || normalizedPath === '/dashboard/ringkasan') && role === 'admin') {
    activePath = '/dashboard/ringkasan';
    content = <OverviewView navigate={navigate} />;
  } else if (normalizedPath === '/dashboard/status' && role === 'admin') {
    content = <BoardView key="all" scope="all" title="Papan Status (Semua)" showMoney role={role} navigate={navigate} />;
  } else if (normalizedPath === '/dashboard/servis' && (role === 'admin' || role === 'teknisi')) {
    content = (
      <BoardView
        key="servis"
        scope="servis"
        title="Papan Servis"
        showMoney={role === 'admin'}
        role={role}
        navigate={navigate}
      />
    );
  } else if (normalizedPath === '/dashboard/konveksi' && (role === 'admin' || role === 'konveksi')) {
    content = (
      <BoardView
        key="konveksi"
        scope="konveksi"
        title="Papan Konveksi"
        showMoney={role === 'admin'}
        role={role}
        navigate={navigate}
      />
    );
  } else if (normalizedPath === '/dashboard/dokumentasi' && (role === 'teknisi' || role === 'konveksi')) {
    content = <DokumentasiSayaView navigate={navigate} />;
  } else if (normalizedPath === '/dashboard/testimoni' && role === 'admin') {
    content = <TestimoniView navigate={navigate} />;
  } else if (normalizedPath === '/dashboard/akun' && role === 'admin') {
    content = <KelolaAkunView navigate={navigate} />;
  } else {
    return null;
  }

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <div className="grid items-start lg:grid-cols-[248px_minmax(0,1fr)]">
        <DashboardSidebar
          role={role}
          name={name}
          activePath={activePath}
          navigate={navigate}
          theme={theme}
          toggleTheme={toggleTheme}
          onLogout={logout}
          drawerOpen={drawerOpen}
          setDrawerOpen={setDrawerOpen}
        />
        <main className="w-full max-w-none min-w-0 p-6 lg:p-8">
          {content}
        </main>
      </div>
    </div>
  );
}
