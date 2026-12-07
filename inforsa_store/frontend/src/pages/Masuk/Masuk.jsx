import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import api, { getAdminSession, getApiError, saveAdminSession } from '../../api';
import MetallicLogo from '../../components/MetallicLogo/MetallicLogo';
import { DEFAULT_STAFF_PATH } from '../../components/DashboardSidebar/staffConfig';
import { useTheme } from '../../hooks/useTheme';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { cn } from '../../lib/utils';

export default function Masuk({ navigate }) {
  const existing = getAdminSession();
  const { theme, toggleTheme } = useTheme();
  const light = theme === 'light';
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const usernameRef = useRef(null);

  useEffect(() => {
    const role = existing?.admin?.role;
    if (role) {
      navigate(DEFAULT_STAFF_PATH[role] || '/dashboard/ringkasan', { replace: true });
      return;
    }
    if (window.matchMedia('(min-width: 800px)').matches) {
      usernameRef.current?.focus();
    }
  }, [existing?.admin?.role, navigate]);

  if (existing?.admin?.role) return null;

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: '' }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    const nextErrors = {};
    if (!form.username.trim()) nextErrors.username = 'Nama pengguna wajib diisi.';
    if (!form.password.trim()) nextErrors.password = 'Kata sandi wajib diisi.';
    setFieldErrors(nextErrors);
    setError('');
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        username: form.username.trim(),
        password: form.password,
      });
      saveAdminSession(response.data.token, response.data.admin);
      const role = response.data.admin?.role;
      navigate(DEFAULT_STAFF_PATH[role] || '/dashboard/ringkasan', { replace: true });
    } catch (requestError) {
      if (requestError?.response?.status === 401) {
        setError('Nama pengguna atau kata sandi salah.');
      } else {
        setError(getApiError(requestError, 'Gagal masuk. Periksa koneksi server.'));
      }
    } finally {
      setLoading(false);
    }
  }

  const invalid = Boolean(error);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
      <div className="w-full max-w-sm">
        <div className="glass-panel rounded-2xl">
          <div className="rounded-[15px] bg-backing p-5 pb-6">
            <div className="flex items-center justify-between gap-2">
              <span role="img" aria-label="INFORSA STORE">
                <MetallicLogo lightMode={light} />
              </span>

              <button
                type="button"
                onClick={toggleTheme}
                className={cn(
                  'icon-tip inline-grid h-11 w-11 place-items-center rounded-xl border border-transparent text-muted transition-colors hover:text-ink',
                )}
                aria-label={light ? 'Aktifkan tema gelap' : 'Aktifkan tema terang'}
                data-tip={light ? 'Tema Gelap' : 'Tema Terang'}
              >
                {light ? (
                  <Moon size={20} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Sun size={20} strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>

            <h1 className="mb-5 mt-6 text-3xl font-semibold leading-tight tracking-tight">Masuk Staf</h1>

            <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
              <div>
                <Label htmlFor="username">Nama Pengguna</Label>
                <Input
                  ref={usernameRef}
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck="false"
                  value={form.username}
                  onChange={(event) => setField('username', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.username) || invalid}
                  aria-describedby={fieldErrors.username ? 'error-username' : undefined}
                />
                {fieldErrors.username ? (
                  <p id="error-username" className="mt-1.5 text-sm font-medium text-red-500" role="alert">
                    {fieldErrors.username}
                  </p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="password">Kata Sandi</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    className="pr-12"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(event) => setField('password', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.password) || invalid}
                    aria-describedby={
                      fieldErrors.password ? 'error-password' : error ? 'error-login' : undefined
                    }
                  />
                  <button
                    type="button"
                    className="icon-tip absolute right-0 top-0 inline-grid h-11 w-11 place-items-center rounded-xl border border-transparent text-muted transition-colors hover:text-ink"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    data-tip={showPassword ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {showPassword ? (
                      <EyeOff size={20} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye size={20} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password ? (
                  <p id="error-password" className="mt-1.5 text-sm font-medium text-red-500" role="alert">
                    {fieldErrors.password}
                  </p>
                ) : null}
              </div>

              <Button type="submit" variant="specular" size="sm" className="w-full" disabled={loading}>
                {loading ? 'Memeriksa...' : 'Masuk'}
              </Button>

              {error ? (
                <p id="error-login" className="text-sm font-medium text-red-500" role="alert">
                  {error}
                </p>
              ) : null}
            </form>
          </div>
        </div>

        <div className="mt-4 text-center">
          <a
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted no-underline transition-colors hover:text-ink"
            onClick={(event) => {
              event.preventDefault();
              navigate('/');
            }}
          >
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            Kembali ke Beranda
          </a>
        </div>
      </div>
    </div>
  );
}
