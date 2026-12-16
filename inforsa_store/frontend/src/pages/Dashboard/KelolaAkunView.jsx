import { useCallback, useEffect, useState } from 'react';
import { KeyRound, RotateCw, Trash2, UserPlus } from 'lucide-react';
import api, {
  clearAdminSession,
  getAdminSession,
  getApiError,
} from '../../api';
import { formatTanggalPendek } from '../../format';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { cn } from '../../lib/utils';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'teknisi', label: 'Teknisi' },
  { value: 'konveksi', label: 'Konveksi' },
];

const ROLE_LABEL = {
  admin: 'Admin',
  teknisi: 'Teknisi',
  konveksi: 'Konveksi',
};

export default function KelolaAkunView({ navigate }) {
  const session = getAdminSession();
  const currentId = session?.admin?.id_admin ?? null;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);

  const [form, setForm] = useState({
    nama: '',
    username: '',
    password: '',
    role: 'teknisi',
  });
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetting, setResetting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/users');
      setUsers(Array.isArray(response.data) ? response.data : []);
      setLoadError('');
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setLoadError(getApiError(error, 'Daftar akun gagal dimuat.'));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let alive = true;
    api
      .get('/users')
      .then((response) => {
        if (alive) setUsers(Array.isArray(response.data) ? response.data : []);
      })
      .catch((error) => {
        if (!alive) return;
        if (error?.response?.status === 401) {
          clearAdminSession();
          navigate('/masuk', { replace: true });
          return;
        }
        setLoadError(getApiError(error, 'Daftar akun gagal dimuat.'));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [navigate]);

  async function handleCreate(event) {
    event.preventDefault();
    if (creating) return;

    const nama = form.nama.trim();
    const username = form.username.trim().toLowerCase();
    const password = form.password;

    if (!nama) {
      setFormError('Nama wajib diisi.');
      return;
    }
    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      setFormError('Username 3-40 karakter: huruf kecil, angka, titik, garis bawah, atau strip.');
      return;
    }
    if (password.length < 10) {
      setFormError('Password minimal 10 karakter.');
      return;
    }

    setCreating(true);
    setFormError('');
    try {
      const response = await api.post('/users', { nama, username, password, role: form.role });
      setUsers((current) => [...current, response.data]);
      setNotice({ type: 'ok', text: `Akun ${response.data.username} berhasil dibuat.` });
      setForm({ nama: '', username: '', password: '', role: 'teknisi' });
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setFormError(getApiError(error, 'Akun gagal dibuat.'));
    } finally {
      setCreating(false);
    }
  }

  async function submitReset(event) {
    event.preventDefault();
    if (!resetTarget || resetting) return;
    if (resetPassword.length < 10) {
      setResetError('Password minimal 10 karakter.');
      return;
    }

    setResetting(true);
    setResetError('');
    try {
      await api.patch(`/users/${encodeURIComponent(resetTarget.id_admin)}/password`, {
        password: resetPassword,
      });
      setNotice({
        type: 'ok',
        text: `Password ${resetTarget.username} berhasil direset.`,
      });
      setResetTarget(null);
      setResetPassword('');
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setResetError(getApiError(error, 'Password gagal direset.'));
    } finally {
      setResetting(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/users/${encodeURIComponent(deleteTarget.id_admin)}`);
      setUsers((current) => current.filter((item) => item.id_admin !== deleteTarget.id_admin));
      setNotice({ type: 'ok', text: `Akun ${deleteTarget.username} dihapus.` });
      setDeleteTarget(null);
    } catch (error) {
      if (error?.response?.status === 401) {
        clearAdminSession();
        navigate('/masuk', { replace: true });
        return;
      }
      setNotice({ type: 'error', text: getApiError(error, 'Akun gagal dihapus.') });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <header className="mb-8">
        <p className="mb-1.5 text-sm leading-snug text-quiet">Admin · Akun Staf</p>
        <h1 className="text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-tight tracking-tight">
          Kelola Akun
        </h1>
        <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted">
          Buat akun staf, reset password, atau hapus akun. Satu role teknisi dan satu role konveksi
          dipakai bersama untuk mengakses papan kerja masing-masing.
        </p>
      </header>

      {loadError ? (
        <div className="mb-4 rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
          <p>{loadError}</p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={loadUsers}>
            <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Muat Ulang
          </Button>
        </div>
      ) : null}

      {notice ? (
        <div
          className={cn(
            'mb-4 rounded-xl border bg-surface p-4 text-sm',
            notice.type === 'error' ? 'border-red-500/40' : 'border-hairline',
          )}
          role="status"
        >
          {notice.text}
        </div>
      ) : null}

      <section
        className="mb-6 rounded-2xl border border-hairline bg-surface p-4"
        aria-labelledby="buat-akun-title"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium leading-snug text-quiet">Tambah Akun</p>
            <h2 id="buat-akun-title" className="mt-1 text-lg font-medium leading-snug">
              Buat Akun Staf Baru
            </h2>
          </div>
          <UserPlus size={22} strokeWidth={1.5} aria-hidden="true" className="text-quiet" />
        </div>

        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2" noValidate>
          <div>
            <Label htmlFor="akun-nama">Nama</Label>
            <Input
              id="akun-nama"
              type="text"
              maxLength={80}
              placeholder="Contoh: Teknisi Servis"
              value={form.nama}
              onChange={(event) => setForm((current) => ({ ...current, nama: event.target.value }))}
            />
          </div>

          <div>
            <Label htmlFor="akun-username">Username</Label>
            <Input
              id="akun-username"
              type="text"
              maxLength={40}
              autoComplete="off"
              placeholder="teknisi.servis"
              value={form.username}
              onChange={(event) =>
                setForm((current) => ({ ...current, username: event.target.value }))
              }
            />
          </div>

          <div>
            <Label htmlFor="akun-password">Password</Label>
            <Input
              id="akun-password"
              type="password"
              maxLength={100}
              autoComplete="new-password"
              placeholder="Minimal 10 karakter"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
            />
          </div>

          <div>
            <Label htmlFor="akun-role">Role</Label>
            <Select
              id="akun-role"
              value={form.role}
              onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          {formError ? (
            <p className="text-sm font-medium text-red-500 sm:col-span-2" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="sm:col-span-2">
            <Button type="submit" variant="specular" disabled={creating}>
              {creating ? 'Menyimpan...' : 'Buat Akun'}
            </Button>
          </div>
        </form>
      </section>

      <section aria-labelledby="daftar-akun-title">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="daftar-akun-title" className="text-lg font-medium leading-snug">
            Daftar Akun
          </h2>
          <span className="font-mono text-xs tabular-nums text-muted">{users.length} akun</span>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Memuat akun...</p>
        ) : users.length === 0 ? (
          <p className="rounded-xl border border-hairline bg-surface p-4 text-sm text-muted">
            Belum ada akun staf.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Dibuat</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isSelf = user.id_admin === currentId;
                return (
                  <TableRow key={user.id_admin}>
                    <TableCell className="font-medium">{user.nama || user.nama_teknisi || '-'}</TableCell>
                    <TableCell className="font-mono text-[0.8125rem]">{user.username}</TableCell>
                    <TableCell>
                      <Badge variant="quiet">{ROLE_LABEL[user.role] || user.role}</Badge>
                    </TableCell>
                    <TableCell className="text-[0.8125rem] text-muted">
                      {user.created_at ? formatTanggalPendek(user.created_at) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setResetTarget(user);
                            setResetPassword('');
                            setResetError('');
                          }}
                        >
                          <KeyRound size={14} strokeWidth={1.75} aria-hidden="true" />
                          Reset Password
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isSelf}
                          title={isSelf ? 'Tidak dapat menghapus akun yang sedang dipakai.' : undefined}
                          onClick={() => setDeleteTarget(user)}
                        >
                          <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                          Hapus
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </section>

      <Dialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setResetTarget(null);
            setResetPassword('');
            setResetError('');
          }
        }}
      >
        <DialogContent>
          <form onSubmit={submitReset} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Reset Password</DialogTitle>
              <DialogDescription>
                Atur password baru untuk akun {resetTarget?.username}.
              </DialogDescription>
            </DialogHeader>

            <div>
              <Label htmlFor="reset-password">Password Baru</Label>
              <Input
                id="reset-password"
                type="password"
                maxLength={100}
                autoComplete="new-password"
                placeholder="Minimal 10 karakter"
                value={resetPassword}
                onChange={(event) => {
                  setResetPassword(event.target.value);
                  if (resetError) setResetError('');
                }}
              />
            </div>

            {resetError ? (
              <p className="text-sm font-medium text-red-500" role="alert">
                {resetError}
              </p>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setResetTarget(null);
                  setResetPassword('');
                  setResetError('');
                }}
                disabled={resetting}
              >
                Batal
              </Button>
              <Button type="submit" variant="specular" disabled={resetting}>
                {resetting ? 'Menyimpan...' : 'Simpan Password'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => (!open ? setDeleteTarget(null) : null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Akun</DialogTitle>
            <DialogDescription>
              Akun {deleteTarget?.username} akan dihapus permanen dan tidak dapat masuk lagi.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Batal
            </Button>
            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Menghapus...' : 'Hapus Akun'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
