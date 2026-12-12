import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Katalog from './pages/Katalog/Katalog';
import OrderForm from './pages/OrderForm/OrderForm';
import Tiket from './pages/Tiket/Tiket';
import Obrolan from './pages/Obrolan/Obrolan';
import Testimoni from './pages/Testimoni/Testimoni';
import Masuk from './pages/Masuk/Masuk';
import Dashboard from './pages/Dashboard/Dashboard';
import KebijakanPrivasi from './pages/Legal/KebijakanPrivasi';
import SyaratKetentuan from './pages/Legal/SyaratKetentuan';
import { Button } from './components/ui/button';

const PAGE_TITLES = {
  '/': 'INFORSA STORE: Servis dan Konveksi',
  '/servis': 'Katalog Servis | INFORSA STORE',
  '/konveksi': 'Katalog Konveksi | INFORSA STORE',
  '/pesan': 'Form Pemesanan | INFORSA STORE',
  '/tiket': 'Tiket Pesanan | INFORSA STORE',
  '/cek-status': 'Cek Status Pesanan | INFORSA STORE',
  '/obrolan': 'Pusat Bantuan | INFORSA STORE',
  '/testimoni': 'Testimoni & Ulasan | INFORSA STORE',
  '/kebijakan-privasi': 'Kebijakan Privasi | INFORSA STORE',
  '/syarat-ketentuan': 'Syarat Ketentuan | INFORSA STORE',
  '/masuk': 'Masuk Staf | INFORSA STORE',
  '/admin/login': 'Masuk Staf | INFORSA STORE',
  '/staff/login': 'Masuk Staf | INFORSA STORE',
};

function readLocation() {
  const path = window.location.pathname || '/';
  const hash = window.location.hash || '';
  const query = {};
  new URLSearchParams(window.location.search).forEach((value, key) => {
    query[key] = value;
  });
  return { path, hash, query };
}

function useRoute() {
  const [route, setRoute] = useState(readLocation);

  useEffect(() => {
    const onPop = () => setRoute(readLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    const target = to.startsWith('/') ? to : `/${to}`;
    const [pathQuery, hashPart = ''] = target.split('#');
    const [rawPath, searchPart = ''] = pathQuery.split('?');
    const pathPart = rawPath || '/';
    const hash = hashPart ? `#${hashPart}` : '';
    const search = searchPart ? `?${searchPart}` : '';
    const query = Object.fromEntries(new URLSearchParams(searchPart));
    const url = `${pathPart}${search}${hash}`;

    if (replace) {
      window.history.replaceState({}, '', url);
    } else {
      window.history.pushState({}, '', url);
    }

    setRoute({ path: pathPart, hash, query });

    if (hash) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return { ...route, navigate };
}

function NotFoundScreen({ navigate }) {
  return (
    <div className="mx-auto w-[min(100%-2rem,80rem)] py-16 lg:w-[min(100%-10rem,80rem)]">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-muted">404 / Tidak Ditemukan</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Halaman tidak tersedia.</h1>
        <p className="mt-3 text-muted">Alamat ini tidak ada di counter INFORSA STORE.</p>
      </div>
      <Button
        asChild
        variant="outline"
        className="mt-6"
      >
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigate('/');
          }}
        >
          Kembali ke Beranda
        </a>
      </Button>
    </div>
  );
}

export default function App() {
  const route = useRoute();

  useEffect(() => {
    if (route.path.startsWith('/dashboard') || route.path.startsWith('/staff')) {
      document.title = 'Dashboard Staf | INFORSA STORE';
    } else {
      document.title = PAGE_TITLES[route.path] || 'INFORSA STORE';
    }
  }, [route.path]);

  const isAuthScreen =
    route.path === '/masuk' || route.path === '/admin/login' || route.path === '/staff/login';
  const isDashboard =
    !isAuthScreen && (route.path.startsWith('/dashboard') || route.path.startsWith('/staff'));

  if (isDashboard) {
    return <Dashboard route={route} navigate={route.navigate} />;
  }

  if (isAuthScreen) {
    return <Masuk navigate={route.navigate} />;
  }

  let screen;
  if (route.path === '/' || route.path === '') {
    screen = <Home route={route} navigate={route.navigate} />;
  } else if (route.path === '/servis') {
    screen = <Katalog key="Servis" lane="Servis" route={route} navigate={route.navigate} />;
  } else if (route.path === '/konveksi') {
    screen = <Katalog key="Konveksi" lane="Konveksi" route={route} navigate={route.navigate} />;
  } else if (route.path === '/pesan') {
    screen = <OrderForm key={route.query?.layanan || 'order'} route={route} navigate={route.navigate} />;
  } else if (route.path === '/tiket') {
    screen = (
      <Tiket
        key={`ticket-${route.query?.kode || ''}`}
        route={route}
        navigate={route.navigate}
        mode="ticket"
      />
    );
  } else if (route.path === '/cek-status') {
    screen = (
      <Tiket
        key={`lookup-${route.query?.kode || ''}`}
        route={route}
        navigate={route.navigate}
        mode="lookup"
      />
    );
  } else if (route.path === '/obrolan') {
    screen = <Obrolan navigate={route.navigate} />;
  } else if (route.path === '/testimoni') {
    screen = <Testimoni navigate={route.navigate} />;
  } else if (route.path === '/kebijakan-privasi') {
    screen = <KebijakanPrivasi />;
  } else if (route.path === '/syarat-ketentuan') {
    screen = <SyaratKetentuan />;
  } else {
    screen = <NotFoundScreen navigate={route.navigate} />;
  }

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar route={route} navigate={route.navigate} />
      <main className="flex-1">{screen}</main>
      <Footer navigate={route.navigate} />
    </div>
  );
}
