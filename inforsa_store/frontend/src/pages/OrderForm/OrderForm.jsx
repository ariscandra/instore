import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Info,
  Laptop,
  Minus,
  Plus,
  RotateCw,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import api, { getApiError } from '../../api';
import { formatFileSize, formatRupiah } from '../../format';
import {
  KONVEKSI_CATALOG,
  KONVEKSI_JUMBO_SIZES,
  KONVEKSI_SIZE_KEYS,
  KONVEKSI_SIZE_NOTE,
  PDH_BAHAN_OPTIONS,
  konveksiJumboSurcharge,
  konveksiOrderId,
} from '../../data/konveksiCatalog';
import { SERVIS_CATALOG, SERVIS_FILTERS } from '../../data/servisCatalog';
import SizeChartDialog from '../../components/SizeChartDialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select } from '../../components/ui/select';
import { Textarea } from '../../components/ui/textarea';
import { cn } from '../../lib/utils';

const SIZE_KEYS = KONVEKSI_SIZE_KEYS;
const DESIGN_ACCEPT = ['.png', '.jpg', '.jpeg', '.webp', '.pdf', '.zip'];

// Katalog Servis resmi INSERVICE (dipakai sebagai fallback pencarian layanan).
export { SERVIS_CATALOG } from '../../data/servisCatalog';
const DESIGN_MAX_BYTES = 15 * 1024 * 1024;
const LANYARD_SMALL_PRICE = 23000;
const LANYARD_NORMAL_MIN_QTY = 20;

const EMAIL_PATTERN =
  /^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i;
const DUMMY_DOMAINS = [
  'example.com',
  'example.net',
  'example.org',
  'test.com',
  'test.net',
  'invalid',
  'localhost',
];
const TEMP_EMAIL_KEYWORDS = [
  '10minutemail',
  'dispostable',
  'fakeinbox',
  'getnada',
  'guerrillamail',
  'mailcatch',
  'maildrop',
  'mailinator',
  'mailnesia',
  'sharklasers',
  'spamgourmet',
  'temp-mail',
  'tempmail',
  'tempr.email',
  'throwawaymail',
  'trashmail',
  'yopmail',
];

const SESI_OPTIONS = [
  { value: 'Pagi', label: 'Pagi · 09.00–12.00 WITA' },
  { value: 'Siang', label: 'Siang · 13.00–15.30 WITA' },
  { value: 'Sore', label: 'Sore · 15.30–17.30 WITA' },
];

function todayMakassar() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isValidPhone(raw) {
  let phone = String(raw || '').trim().replace(/[\s().-]/g, '');
  if (phone.startsWith('+62')) phone = `0${phone.slice(3)}`;
  else if (/^62\d+$/.test(phone)) phone = `0${phone.slice(2)}`;
  return /^08\d{8,11}$/.test(phone);
}

function isBlockedEmailDomain(domain) {
  const labels = domain.toLowerCase().split('.');
  if (DUMMY_DOMAINS.some((dummy) => domain === dummy || domain.endsWith(`.${dummy}`))) {
    return true;
  }

  return TEMP_EMAIL_KEYWORDS.some((keyword) => {
    const normalized = keyword.toLowerCase();
    if (normalized.includes('.')) {
      return domain === normalized || domain.endsWith(`.${normalized}`);
    }
    return labels.includes(normalized);
  });
}

function validateEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (!email) return 'Email aktif wajib diisi.';
  if (email.length > 120 || !EMAIL_PATTERN.test(email)) {
    return 'Format email tidak valid. Contoh: nama@gmail.com.';
  }

  const atIndex = email.lastIndexOf('@');
  const localPart = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  if (localPart.includes('..')) return 'Format email tidak valid. Contoh: nama@gmail.com.';
  if (isBlockedEmailDomain(domain)) {
    return 'Email sementara atau domain contoh tidak diperbolehkan. Gunakan email aktif.';
  }
  return '';
}

function findServiceById(id, list) {
  const key = String(id ?? '');
  if (!key) return null;
  return (
    (Array.isArray(list) ? list : []).find((item) => item?.id_layanan === key) ||
    SERVIS_CATALOG.find((item) => item?.id_layanan === key) ||
    KONVEKSI_CATALOG.find(
      (item) => item?.id_layanan === key || konveksiOrderId(item) === key,
    ) ||
    null
  );
}

function servicePrice(service) {
  return Number(service?.harga ?? service?.harga_rp ?? service?.price ?? 0) || 0;
}

function isStartingService(service) {
  return Boolean(service?.isStartingPrice ?? service?.harga_mulai ?? false);
}

function serviceCategory(service) {
  if (service?.sub_kategori) return service.sub_kategori;
  if (service?.kategori_perangkat === 'Handphone') return 'Handphone';
  if (service?.kategori_perangkat === 'Laptop') return 'Laptop & PC';
  return '';
}

function safeServiceList(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => item && typeof item === 'object' && item.id_layanan);
}

const fieldErrorClass = 'mt-1.5 text-sm font-medium text-red-500';

export default function OrderForm({ route, navigate }) {
  const layananId = String(route?.query?.layanan || '');
  const [services, setServices] = useState(null);
  const [servicesError, setServicesError] = useState('');
  const [selectedServiceIds, setSelectedServiceIds] = useState(() => (layananId ? [layananId] : []));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerFilter, setPickerFilter] = useState('Semua');

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [noTelepon, setNoTelepon] = useState('');
  const [perangkat, setPerangkat] = useState('');
  const [catatan, setCatatan] = useState('');
  const [tanggalRencana, setTanggalRencana] = useState('');
  const [sesi, setSesi] = useState('Pagi');
  const [catatanWaktu, setCatatanWaktu] = useState('');
  const [bahan, setBahan] = useState('American Drill');
  const [jumlah, setJumlah] = useState(1);
  const [sizes, setSizes] = useState({});
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState({});
  const [emailDomain, setEmailDomain] = useState({ status: 'idle', email: '', message: '' });

  const normalizedEmail = email.trim().toLowerCase();
  const emailDomainInvalid =
    emailDomain.status === 'invalid' && emailDomain.email === normalizedEmail;
  const emailChecking = emailDomain.status === 'checking' && emailDomain.email === normalizedEmail;

  const loading = services === null;
  const selectedServices = useMemo(() => {
    const ids = Array.isArray(selectedServiceIds) ? selectedServiceIds : [];
    return ids.map((id) => findServiceById(id, services)).filter(Boolean);
  }, [selectedServiceIds, services]);
  const service = selectedServices[0] || null;
  const deviceCategory = serviceCategory(service);
  const isHandphoneCategory = deviceCategory === 'Handphone';
  const perangkatKategori = isHandphoneCategory ? 'Handphone' : 'Laptop';
  const perangkatPlaceholder = isHandphoneCategory
    ? 'Contoh: Redmi Note 12 / iPhone 13'
    : 'Contoh: ASUS Vivobook 14 / Lenovo ThinkPad';

  function fetchInitial() {
    setServices(null);
    setServicesError('');

    api
      .get('/layanan')
      .then((response) => {
        setServices(Array.isArray(response.data) ? response.data : []);
      })
      .catch((error) => {
        setServicesError(getApiError(error, 'Gagal memuat layanan.'));
        setServices([]);
      });
  }

  useEffect(() => {
    let alive = true;
    api
      .get('/layanan')
      .then((response) => {
        if (alive) setServices(Array.isArray(response.data) ? response.data : []);
      })
      .catch((error) => {
        if (!alive) return;
        setServicesError(getApiError(error, 'Gagal memuat layanan.'));
        setServices([]);
      });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const emailValue = email.trim().toLowerCase();
    if (!emailValue || validateEmail(emailValue)) {
      return undefined;
    }

    let alive = true;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setEmailDomain({ status: 'checking', email: emailValue, message: '' });
      api
        .post('/validate-email', { email: emailValue }, { signal: controller.signal })
        .then((response) => {
          if (!alive) return;
          const data = response.data || {};
          setEmailDomain({
            status: data.valid ? 'valid' : 'invalid',
            email: emailValue,
            message: data.message || '',
          });
        })
        .catch((error) => {
          if (!alive) return;
          if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') return;
          setEmailDomain({ status: 'idle', email: '', message: '' });
        });
    }, 600);

    return () => {
      alive = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [email]);

  const lane = service?.jenis_layanan || '';
  const isServis = lane === 'Servis';
  const isKonveksi = lane === 'Konveksi';
  const needsSchedule = isServis && selectedServices.some((item) => item.butuh_jadwal);
  const needsSizes = isKonveksi && Boolean(service?.butuh_ukuran);
  const isPdh = isKonveksi && konveksiOrderId(service) === 'L14';
  const isLanyard = isKonveksi && konveksiOrderId(service) === 'L13';
  const bahanOptions = isPdh
    ? Array.isArray(service?.bahanOptions) && service.bahanOptions.length > 0
      ? service.bahanOptions
      : PDH_BAHAN_OPTIONS
    : null;
  const activeBahan = isPdh
    ? bahanOptions.find((option) => option.value === bahan) || bahanOptions[0]
    : null;

  const totalSizeUnits = useMemo(
    () => SIZE_KEYS.reduce((sum, key) => sum + Math.max(0, Number.parseInt(sizes[key], 10) || 0), 0),
    [sizes],
  );
  const totalJumboUnits = useMemo(
    () =>
      KONVEKSI_JUMBO_SIZES.reduce(
        (sum, key) => sum + Math.max(0, Number.parseInt(sizes[key], 10) || 0),
        0,
      ),
    [sizes],
  );

  const effectiveJumlah = isServis ? 1 : needsSizes ? totalSizeUnits : Math.max(1, jumlah);
  // Harga dasar selalu angka; "Mulai dari" hanya tampilan, tidak ikut parsing perhitungan.
  const hargaDasar = isPdh ? Number(activeBahan?.harga_rp) || 0 : servicePrice(service);
  const hargaSatuan =
    isLanyard && effectiveJumlah < LANYARD_NORMAL_MIN_QTY ? LANYARD_SMALL_PRICE : hargaDasar;
  const selectedTotal = selectedServices.reduce((sum, item) => sum + servicePrice(item), 0);
  const totalHarga = isServis
    ? selectedTotal
    : needsSizes
      ? SIZE_KEYS.reduce((sum, key) => {
          const qty = Math.max(0, Number.parseInt(sizes[key], 10) || 0);
          if (!qty) return sum;
          return sum + qty * (hargaDasar + konveksiJumboSurcharge(key));
        }, 0)
      : hargaSatuan * effectiveJumlah;
  const dpPerkiraan = isKonveksi && totalHarga > 0 ? Math.ceil(totalHarga / 2) : 0;
  const isStartingPrice = isStartingService(service);
  const totalIsStarting = isServis && selectedServices.some(isStartingService);
  const konveksiEmpty = isKonveksi && needsSizes && totalSizeUnits === 0;

  const selectedIds = useMemo(
    () => new Set(selectedServices.map((item) => item.id_layanan)),
    [selectedServices],
  );

  const servisOptions = useMemo(() => {
    const source = Array.isArray(services) && services.length > 0 ? services : SERVIS_CATALOG;
    return safeServiceList(source).filter(
      (item) =>
        item.jenis_layanan === 'Servis' &&
        item.aktif !== false &&
        !selectedIds.has(item.id_layanan) &&
        (!deviceCategory || serviceCategory(item) === deviceCategory),
    );
  }, [services, selectedIds, deviceCategory]);

  const activePickerFilter =
    pickerFilter === 'Semua' || pickerFilter === deviceCategory ? pickerFilter : 'Semua';
  const pickerOptions = useMemo(() => {
    const source = Array.isArray(servisOptions) ? servisOptions : [];
    return activePickerFilter === 'Semua'
      ? source
      : source.filter((item) => serviceCategory(item) === activePickerFilter);
  }, [activePickerFilter, servisOptions]);

  const pickerFilters = useMemo(
    () =>
      (Array.isArray(SERVIS_FILTERS) ? SERVIS_FILTERS : []).filter(
        (name) => name === 'Semua' || !deviceCategory || name === deviceCategory,
      ),
    [deviceCategory],
  );

  function handleFileChange(event) {
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      setFile(null);
      return;
    }
    const dotIndex = picked.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? picked.name.slice(dotIndex).toLowerCase() : '';
    if (!DESIGN_ACCEPT.includes(ext)) {
      setErrors((current) => ({
        ...current,
        file: 'Format file tidak didukung. Gunakan PNG, JPG, JPEG, PDF, atau ZIP. File mentah AI/CDR bisa diarsipkan ke ZIP.',
      }));
      event.target.value = '';
      setFile(null);
      return;
    }
    if (picked.size > DESIGN_MAX_BYTES) {
      setErrors((current) => ({
        ...current,
        file: 'Ukuran file desain maksimal 15 MB.',
      }));
      event.target.value = '';
      setFile(null);
      return;
    }
    setErrors((current) => ({ ...current, file: '' }));
    setFile(picked);
  }

  function addService(item) {
    if (!item?.id_layanan) return;
    setSelectedServiceIds((current) => {
      const list = Array.isArray(current) ? current : [];
      return list.includes(item.id_layanan) ? list : [...list, item.id_layanan];
    });
    setPickerOpen(false);
    setErrors((current) => ({ ...current, layanan: '' }));
  }

  function removeService(idLayanan) {
    if (!idLayanan) return;
    setSelectedServiceIds((current) => {
      const list = Array.isArray(current) ? current : [];
      if (list.length <= 1) return list;
      return list.filter((id) => id !== idLayanan);
    });
  }

  function validate() {
    const next = {};
    const trimmedName = nama.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      next.nama = 'Nama harus 2 sampai 60 karakter.';
    }
    const emailError = validateEmail(email);
    if (emailError) next.email = emailError;
    else if (
      emailDomain.status === 'invalid' &&
      emailDomain.email === normalizedEmail &&
      emailDomain.message
    ) {
      next.email = emailDomain.message;
    }
    if (!isValidPhone(noTelepon)) {
      next.noTelepon = 'Nomor tidak valid. Contoh: 081234567890.';
    }
    if (selectedServices.length < 1) {
      next.layanan = 'Pilih minimal 1 layanan servis.';
    }
    if (needsSchedule && !tanggalRencana) {
      next.tanggalRencana = 'Pilih tanggal rencana datang.';
    }
    if (needsSchedule && !SESI_OPTIONS.some((option) => option.value === sesi)) {
      next.sesi = 'Pilih sesi kedatangan.';
    }
    if (needsSizes && totalSizeUnits < 1) {
      next.sizes = 'Isi minimal 1 pcs pada rincian ukuran.';
    }
    if (!needsSizes && isKonveksi && effectiveJumlah < 1) {
      next.jumlah = 'Jumlah minimal 1 pcs.';
    }
    if (isPdh && !activeBahan) {
      next.bahan = 'Pilih bahan PDH.';
    }
    if (isKonveksi && !file) {
      next.file = 'File desain wajib diunggah untuk pesanan Konveksi.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const primary = selectedServices[0];
    if (!primary || submitting) return;
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');

    try {
      const sizePayload =
        isKonveksi && needsSizes
          ? Object.fromEntries(
              SIZE_KEYS.map((key) => [key, Math.max(0, Number.parseInt(sizes[key], 10) || 0)]).filter(
                ([, val]) => val > 0,
              ),
            )
          : null;
      const daftarPayload = selectedServices.map((item) => ({
        id: item.id_layanan,
        nama: item.nama_layanan,
        harga: servicePrice(item),
        isStartingPrice: isStartingService(item),
      }));
      const primaryId = isServis ? primary.id_layanan : konveksiOrderId(primary);
      const perangkatModel = perangkat.trim();
      const catatanFinal =
        [perangkatModel ? `Perangkat: ${perangkatModel}` : '', catatan.trim()]
          .filter(Boolean)
          .join(' | ')
          .slice(0, 300) || null;

      let response;
      if (isKonveksi) {
        const formData = new FormData();
        formData.append('nama_customer', nama.trim());
        formData.append('email_pelanggan', email.trim().toLowerCase());
        formData.append('no_telepon', noTelepon.trim());
        formData.append('id_layanan', primaryId);
        formData.append('jumlah', String(effectiveJumlah));
        if (sizePayload) formData.append('detail_ukuran', JSON.stringify(sizePayload));
        if (catatanFinal) formData.append('catatan', catatanFinal);
        if (isPdh && activeBahan) formData.append('bahan', activeBahan.value);
        formData.append('file_desain', file);
        response = await api.post('/pesanan', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        response = await api.post('/pesanan', {
          nama_customer: nama.trim(),
          email_pelanggan: email.trim().toLowerCase(),
          no_telepon: noTelepon.trim(),
          id_layanan: primaryId,
          daftar_layanan: isServis ? daftarPayload : null,
          perangkat: needsSchedule ? perangkatKategori : null,
          tanggal_rencana: needsSchedule ? tanggalRencana : null,
          sesi_kedatangan: needsSchedule ? sesi : null,
          catatan_waktu: needsSchedule ? catatanWaktu.trim() || null : null,
          jumlah: effectiveJumlah,
          detail_ukuran: sizePayload,
          catatan: catatanFinal,
        });
      }

      const createdKode = String(response.data?.kode_pesanan || '').trim().toUpperCase();
      const nextParams = new URLSearchParams({ kode: createdKode });
      navigate(`/tiket?${nextParams.toString()}`);
    } catch (error) {
      setServerError(getApiError(error, 'Pesanan gagal dikirim.'));
    } finally {
      setSubmitting(false);
    }
  }

  const backPath = isKonveksi ? '/konveksi' : '/servis';
  const backLabel = isKonveksi ? 'Katalog Konveksi' : 'Katalog Servis';

  const identityFields = (
    <>
      <div>
        <Label htmlFor="nama_customer">Nama Lengkap</Label>
        <Input
          id="nama_customer"
          name="nama_customer"
          type="text"
          maxLength={100}
          autoComplete="name"
          placeholder="Contoh: Budi Santoso"
          value={nama}
          onChange={(event) => {
            setNama(event.target.value);
            setErrors((current) => ({ ...current, nama: '' }));
          }}
          aria-invalid={Boolean(errors.nama)}
          aria-describedby={errors.nama ? 'error-nama' : undefined}
        />
        {errors.nama ? (
          <p id="error-nama" className={fieldErrorClass} role="alert">
            {errors.nama}
          </p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="email_pelanggan">Email Aktif</Label>
        <Input
          id="email_pelanggan"
          name="email_pelanggan"
          type="email"
          inputMode="email"
          maxLength={120}
          autoComplete="email"
          placeholder="nama@gmail.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setEmailDomain({ status: 'idle', email: '', message: '' });
            setErrors((current) => ({ ...current, email: validateEmail(event.target.value) }));
          }}
          aria-invalid={Boolean(errors.email) || emailDomainInvalid}
          aria-describedby={
            errors.email || emailDomainInvalid ? 'error-email' : 'email-hint'
          }
        />
        {errors.email ? (
          <p id="error-email" className={fieldErrorClass} role="alert">
            {errors.email}
          </p>
        ) : emailDomainInvalid ? (
          <p id="error-email" className={fieldErrorClass} role="alert">
            {emailDomain.message}
          </p>
        ) : emailChecking ? (
          <p id="email-hint" className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
            Memeriksa domain email…
          </p>
        ) : (
          <p id="email-hint" className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
            Kode tiket dikirim ke email ini.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="no_telepon">Nomor Telepon</Label>
        <Input
          id="no_telepon"
          name="no_telepon"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="081234567890"
          value={noTelepon}
          onChange={(event) => {
            setNoTelepon(event.target.value);
            setErrors((current) => ({ ...current, noTelepon: '' }));
          }}
          aria-invalid={Boolean(errors.noTelepon)}
          aria-describedby={errors.noTelepon ? 'error-telepon' : undefined}
        />
        {errors.noTelepon ? (
          <p id="error-telepon" className={fieldErrorClass} role="alert">
            {errors.noTelepon}
          </p>
        ) : null}
      </div>
    </>
  );

  const sizeFields = needsSizes ? (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="block text-sm font-medium leading-none">
          Rincian Jumlah per Ukuran
          <span className="ml-1 font-mono text-xs font-normal text-quiet">
            total {totalSizeUnits} pcs
          </span>
        </span>
        {isPdh ? <SizeChartDialog triggerLabel="Lihat Size Chart PDH" /> : null}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {SIZE_KEYS.map((key) => (
          <div key={key}>
            <Label htmlFor={`ukuran-${key}`}>{key}</Label>
            <Input
              id={`ukuran-${key}`}
              className="text-center tabular-nums"
              type="number"
              min={0}
              max={999}
              step={1}
              placeholder="0"
              value={sizes[key] || ''}
              onChange={(event) => {
                setSizes((current) => ({ ...current, [key]: event.target.value }));
                setErrors((current) => ({ ...current, sizes: '' }));
              }}
              aria-invalid={Boolean(errors.sizes)}
              aria-describedby={errors.sizes ? 'error-sizes' : undefined}
            />
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-start gap-2 border-t border-hairline pt-2 text-xs leading-relaxed text-muted">
        <Info size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 flex-none" />
        <p>{KONVEKSI_SIZE_NOTE}</p>
      </div>
      {errors.sizes ? (
        <p id="error-sizes" className={fieldErrorClass} role="alert">
          {errors.sizes}
        </p>
      ) : null}
    </div>
  ) : null;

  const quantityField =
    isKonveksi && !needsSizes ? (
      <div>
        <Label htmlFor="jumlah">Jumlah (pcs)</Label>
        <div className="flex items-stretch">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11 flex-none rounded-r-none border-r-0"
            onClick={() => setJumlah((c) => Math.max(1, c - 1))}
            disabled={jumlah <= 1}
            aria-label="Kurangi jumlah"
          >
            <Minus size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Input
            id="jumlah"
            className="rounded-none text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            type="number"
            min={1}
            step={1}
            value={jumlah}
            onChange={(event) =>
              setJumlah(Math.max(1, Number.parseInt(event.target.value, 10) || 1))
            }
            aria-invalid={Boolean(errors.jumlah)}
            aria-describedby={
              errors.jumlah ? 'error-jumlah' : isLanyard ? 'hint-jumlah' : undefined
            }
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11 flex-none rounded-l-none border-l-0"
            onClick={() => setJumlah((c) => c + 1)}
            aria-label="Tambah jumlah"
          >
            <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
        {errors.jumlah ? (
          <p id="error-jumlah" className={fieldErrorClass} role="alert">
            {errors.jumlah}
          </p>
        ) : isLanyard ? (
          <p id="hint-jumlah" className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
            Minimal order harga normal 20 pcs. Di bawah 20 pcs dikenakan Rp 23.000/pcs.
          </p>
        ) : null}
      </div>
    ) : null;

  const bahanField = isPdh ? (
    <fieldset>
      <legend className="mb-2 block text-sm font-medium leading-snug text-ink">Bahan PDH</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {bahanOptions.map((option) => {
          const active = option.value === activeBahan?.value;
          return (
            <label
              key={option.value}
              className={cn(
                'flex cursor-pointer flex-col gap-1.5 rounded-xl border bg-surface p-3 transition-colors',
                active ? 'border-ink/60 ring-1 ring-ink/20' : 'border-hairline hover:border-ink/25',
              )}
            >
              <input
                type="radio"
                name="bahan"
                value={option.value}
                checked={active}
                onChange={() => {
                  setBahan(option.value);
                  setErrors((current) => ({ ...current, bahan: '' }));
                }}
                className="sr-only"
              />
              <span className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium leading-snug text-ink">{option.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full border transition-colors',
                    active ? 'border-ink bg-ink' : 'border-hairline bg-canvas',
                  )}
                >
                  {active ? <span className="h-1.5 w-1.5 rounded-full bg-surface" /> : null}
                </span>
              </span>
              <span className="text-[0.8125rem] leading-relaxed text-muted">
                {option.description}
              </span>
              <span className="mt-auto pt-1 font-mono text-sm tabular-nums text-ink">
                Mulai dari {formatRupiah(option.harga_rp)}
              </span>
            </label>
          );
        })}
      </div>
      {errors.bahan ? (
        <p className={fieldErrorClass} role="alert">
          {errors.bahan}
        </p>
      ) : null}
    </fieldset>
  ) : null;

  const designField = isKonveksi ? (
    <div>
      <Label htmlFor="desain">File Desain (wajib)</Label>
      <label
        className="flex min-h-[92px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-hairline bg-canvas p-4 text-center transition-colors hover:border-ink/35"
        htmlFor="desain"
      >
        <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
        <span className="text-sm font-medium">{file ? file.name : 'Pilih file desain'}</span>
        <span className="text-[0.8125rem] leading-relaxed text-muted">
          Format didukung: PNG, JPG, WEBP, PDF, atau ZIP (untuk file mentah AI/CDR silakan arsipkan ke ZIP). Maksimal 15 MB.
        </span>
        <input
          id="desain"
          className="sr-only"
          type="file"
          accept={DESIGN_ACCEPT.join(',')}
          onChange={handleFileChange}
        />
      </label>
      {file ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[0.8125rem] leading-relaxed text-muted">
            {file.name} ({formatFileSize(file.size)})
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)}>
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
            Hapus File
          </Button>
        </div>
      ) : null}
      {errors.file ? (
        <p className={fieldErrorClass} role="alert">
          {errors.file}
        </p>
      ) : null}
    </div>
  ) : null;

  const noteField = (
    <div>
      <Label htmlFor="catatan">
        {isServis ? 'Keluhan / Catatan (opsional)' : 'Catatan Tambahan (opsional)'}
      </Label>
      <Textarea
        id="catatan"
        rows={3}
        maxLength={500}
        placeholder={
          isServis
            ? 'Jelaskan keluhan perangkat atau detail tambahan pesanan.'
            : 'Detail tambahan desain, warna, atau instruksi produksi.'
        }
        value={catatan}
        onChange={(event) => setCatatan(event.target.value)}
      />
    </div>
  );

  const costSummary = (
    <div className="rounded-xl border border-hairline bg-surface p-4">
      <p className="text-xs font-medium leading-snug text-quiet">Estimasi Biaya</p>
      {isKonveksi && konveksiEmpty ? (
        <>
          <p className="mt-1.5 font-mono text-lg font-medium leading-tight text-muted">
            Belum ada jumlah dipilih
          </p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-quiet">
            Isi minimal 1 ukuran untuk melihat estimasi.
          </p>
        </>
      ) : (
        <>
          {totalIsStarting ? (
            <span className="mt-1 block text-[0.6875rem] leading-none text-quiet">Mulai dari</span>
          ) : null}
          <p className="mt-1.5 font-mono text-2xl font-medium leading-tight tabular-nums">
            {totalHarga === 0 ? 'Gratis' : formatRupiah(totalHarga)}
          </p>
          <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-quiet">
            {isServis
              ? `${selectedServices.length} jasa dalam 1 tiket.`
              : `${effectiveJumlah} pcs × ${
                  hargaSatuan === 0 ? 'Gratis' : formatRupiah(hargaSatuan)
                }${needsSizes && totalJumboUnits > 0 ? ' + tambahan ukuran jumbo' : ''}.`}
          </p>
          {isKonveksi ? (
            <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-hairline pt-2">
              <span className="text-[0.8125rem] leading-relaxed text-quiet">
                DP 50% (perkiraan)
              </span>
              <span className="font-mono text-[0.9375rem] font-medium tabular-nums">
                {formatRupiah(dpPerkiraan)}
              </span>
            </div>
          ) : null}
          {totalIsStarting ? (
            <p className="mt-1 text-[0.8125rem] leading-snug text-quiet" role="note">
              Total akhir dikonfirmasi teknisi setelah pengecekan perangkat.
            </p>
          ) : null}
        </>
      )}
      <Button
        type="submit"
        variant="specular"
        className="mt-4 w-full"
        disabled={submitting}
      >
        {submitting ? 'Mengirim Pesanan...' : 'Buat Pesanan'}
      </Button>
    </div>
  );

  return (
    <div className="mx-auto w-[min(100%-2rem,80rem)] py-8 pb-16 lg:w-[min(100%-10rem,80rem)]">
      <a
        href={backPath}
        className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted no-underline transition-colors hover:text-ink"
        onClick={(event) => {
          event.preventDefault();
          navigate(backPath);
        }}
      >
        <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
        {backLabel}
      </a>

      <div className="glass-panel rounded-2xl">
        <div className="rounded-[15px] bg-backing p-4 md:p-6">
          {loading ? (
            <p className="text-sm text-muted">Memuat data layanan...</p>
          ) : servicesError ? (
            <div className="rounded-xl border border-red-500/40 bg-surface p-4 text-sm" role="alert">
              <p>{servicesError}</p>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={fetchInitial}>
                <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
                Muat Ulang
              </Button>
            </div>
          ) : !service ? (
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Pesan Layanan</h2>
              <p className="mt-2.5 text-sm text-muted">
                Pilih layanan dari katalog Servis atau Konveksi terlebih dahulu.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <a
                    href="/servis"
                    onClick={(event) => {
                      event.preventDefault();
                      navigate('/servis');
                    }}
                  >
                    Buka Katalog Servis
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a
                    href="/konveksi"
                    onClick={(event) => {
                      event.preventDefault();
                      navigate('/konveksi');
                    }}
                  >
                    Buka Katalog Konveksi
                  </a>
                </Button>
              </div>
            </div>
          ) : (
            <div className="w-full">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p className="text-sm font-medium text-muted">
                    {service.jenis_layanan}
                    {isServis
                      ? ` · ${selectedServices.length} layanan`
                      : ` · ${service.kode_layanan}`}
                  </p>
                  <h1 className="mt-1 text-xl font-semibold tracking-tight">
                    {isServis ? 'Pesanan Servis' : service.nama_layanan}
                  </h1>
                  {isServis ? (
                    <p className="mt-1 text-[0.8125rem] leading-snug text-quiet" role="note">
                      Pilih satu atau beberapa layanan servis untuk satu tiket dan satu jadwal.
                    </p>
                  ) : null}
                </div>
                {isKonveksi ? (
                  <div className="flex flex-none flex-col items-end justify-center gap-0.5">
                    {isStartingPrice ? (
                      <span className="text-[0.6875rem] font-normal leading-none text-quiet">
                        Mulai dari
                      </span>
                    ) : null}
                    <span className="whitespace-nowrap font-mono text-lg font-medium leading-tight tabular-nums">
                      {hargaDasar === 0 ? 'Gratis' : formatRupiah(hargaDasar)}
                    </span>
                  </div>
                ) : null}
              </div>

              <form onSubmit={handleSubmit} noValidate>
                {serverError ? (
                  <div
                    className="mb-4 rounded-xl border border-red-500/40 bg-surface p-4 text-sm"
                    role="alert"
                  >
                    {serverError}
                  </div>
                ) : null}

                {isServis ? (
                  <>
                    <section
                      className="mb-4 rounded-xl border border-hairline bg-surface p-3"
                      aria-labelledby="selected-services-title"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-muted" id="selected-services-title">
                          Layanan Servis
                        </p>
                        <span className="font-mono text-xs tabular-nums text-muted">
                          {selectedServices.length} jasa
                        </span>
                      </div>

                      <ul className="grid list-none gap-2 p-0">
                        {selectedServices.map((item) => {
                          const ItemIcon =
                            item.kategori_perangkat === 'Handphone' ? Smartphone : Laptop;
                          const price = servicePrice(item);
                          const starting = isStartingService(item);
                          return (
                            <li
                              key={item.id_layanan}
                              className="flex min-h-14 items-center gap-2 rounded-xl border border-hairline bg-canvas p-3"
                            >
                              <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-hairline text-quiet">
                                <ItemIcon size={18} strokeWidth={1.75} aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1 text-[0.9375rem] font-medium leading-snug">
                                {item.nama_layanan}
                              </span>
                              <span className="flex flex-none flex-col items-end gap-0.5">
                                {starting ? (
                                  <span className="text-[0.6875rem] leading-none text-quiet">
                                    Mulai dari
                                  </span>
                                ) : null}
                                <span className="whitespace-nowrap font-mono text-sm font-medium tabular-nums">
                                  {price === 0 ? 'Gratis' : formatRupiah(price)}
                                </span>
                              </span>
                              {selectedServices.length > 1 ? (
                                <button
                                  type="button"
                                  className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-[10px] border border-hairline bg-surface text-quiet transition-colors hover:border-ink/35 hover:text-ink"
                                  onClick={() => removeService(item.id_layanan)}
                                  aria-label={`Hapus ${item.nama_layanan}`}
                                >
                                  <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                                </button>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>

                      {servisOptions.length > 0 ? (
                        <button
                          type="button"
                          className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-xl border border-hairline bg-canvas text-[0.9375rem] font-medium transition-colors hover:border-ink/35"
                          onClick={() => setPickerOpen((current) => !current)}
                          aria-expanded={pickerOpen}
                          aria-controls="servis-picker"
                        >
                          <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                          Tambah Jasa Lain
                        </button>
                      ) : (
                        <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted">
                          Semua layanan pada kategori ini sudah dipilih.
                        </p>
                      )}

                      {errors.layanan ? (
                        <p className={fieldErrorClass} role="alert">
                          {errors.layanan}
                        </p>
                      ) : null}

                      {pickerOpen && servisOptions.length > 0 ? (
                        <div
                          className="mt-2 rounded-xl border border-hairline bg-canvas p-2"
                          id="servis-picker"
                        >
                          <div className="flex items-center justify-between gap-2 px-1 pb-2 pt-1">
                            <p className="text-sm font-medium">
                              Pilih layanan {deviceCategory || 'servis'}
                            </p>
                            <button
                              type="button"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface text-quiet hover:text-ink"
                              onClick={() => setPickerOpen(false)}
                              aria-label="Tutup pemilih layanan"
                            >
                              <span aria-hidden="true">×</span>
                            </button>
                          </div>

                          <div
                            className="flex flex-wrap gap-1.5 px-1 pb-2"
                            role="group"
                            aria-label="Filter kategori servis"
                          >
                            {pickerFilters.map((name) => (
                              <button
                                key={name}
                                type="button"
                                className={cn(
                                  'min-h-8 rounded-full border px-3 text-[0.8125rem] font-medium',
                                  activePickerFilter === name
                                    ? 'border-ink/60 text-ink shadow-[inset_0_0_0_1px_currentColor]'
                                    : 'border-hairline bg-surface text-quiet',
                                )}
                                aria-pressed={activePickerFilter === name}
                                onClick={() => setPickerFilter(name)}
                              >
                                {name}
                              </button>
                            ))}
                          </div>

                          <div className="grid max-h-80 gap-1.5 overflow-y-auto px-0.5 pb-0.5">
                            {pickerOptions.length === 0 ? (
                              <p className="text-[0.8125rem] leading-relaxed text-muted">
                                Semua layanan pada kategori ini sudah dipilih.
                              </p>
                            ) : (
                              pickerOptions.map((item) => {
                                const OptionIcon =
                                  item.kategori_perangkat === 'Handphone' ? Smartphone : Laptop;
                                const price = servicePrice(item);
                                const starting = isStartingService(item);
                                return (
                                  <button
                                    key={item.id_layanan}
                                    type="button"
                                    className="flex min-h-[52px] items-center gap-2 rounded-[10px] border border-hairline bg-surface p-2.5 text-left text-ink transition-colors hover:border-ink/35"
                                    onClick={() => addService(item)}
                                  >
                                    <span className="inline-flex h-[30px] w-[30px] flex-none items-center justify-center rounded-lg border border-hairline text-quiet">
                                      <OptionIcon size={18} strokeWidth={1.75} aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0 flex-1 text-sm font-medium leading-snug">
                                      {item.nama_layanan}
                                    </span>
                                    <span className="flex flex-none flex-col items-end gap-0.5">
                                      {starting ? (
                                        <span className="text-[0.6875rem] leading-none text-quiet">
                                          Mulai dari
                                        </span>
                                      ) : null}
                                      <span className="whitespace-nowrap font-mono text-[0.8125rem] font-medium tabular-nums">
                                        {price === 0 ? 'Gratis' : formatRupiah(price)}
                                      </span>
                                    </span>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      ) : null}
                    </section>

                    <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:gap-8">
                      <div className="grid gap-4 sm:grid-cols-2">
                        {identityFields}

                        {needsSchedule ? (
                          <div className="sm:col-span-2">
                            <Label htmlFor="perangkat">Tipe Laptop / HP</Label>
                            <Input
                              id="perangkat"
                              type="text"
                              maxLength={80}
                              placeholder={perangkatPlaceholder}
                              value={perangkat}
                              onChange={(event) => setPerangkat(event.target.value)}
                              aria-describedby="perangkat-kategori"
                            />
                            <p
                              id="perangkat-kategori"
                              className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted"
                            >
                              Kategori terkunci: {deviceCategory || 'Laptop & PC'}
                            </p>
                          </div>
                        ) : null}

                        <div className="sm:col-span-2">{noteField}</div>
                      </div>

                      <div className="grid gap-4 lg:sticky lg:top-24">
                        {needsSchedule ? (
                          <section
                            className="grid gap-3 rounded-xl border border-hairline bg-surface p-3"
                            aria-labelledby="jadwal-title"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium text-muted" id="jadwal-title">
                                Rencana Kedatangan
                              </p>
                              <span className="text-xs leading-snug text-quiet">
                                Dikonfirmasi admin
                              </span>
                            </div>

                            <div>
                              <Label htmlFor="tanggal_rencana">Tanggal Rencana Datang</Label>
                              <Input
                                id="tanggal_rencana"
                                type="date"
                                min={todayMakassar()}
                                value={tanggalRencana}
                                onChange={(event) => {
                                  setTanggalRencana(event.target.value);
                                  setErrors((current) => ({ ...current, tanggalRencana: '' }));
                                }}
                                aria-invalid={Boolean(errors.tanggalRencana)}
                              />
                              {errors.tanggalRencana ? (
                                <p className={fieldErrorClass} role="alert">
                                  {errors.tanggalRencana}
                                </p>
                              ) : null}
                            </div>

                            <div>
                              <Label htmlFor="sesi_kedatangan">Sesi Kedatangan</Label>
                              <Select
                                id="sesi_kedatangan"
                                value={sesi}
                                onChange={(event) => {
                                  setSesi(event.target.value);
                                  setErrors((current) => ({ ...current, sesi: '' }));
                                }}
                                aria-invalid={Boolean(errors.sesi)}
                              >
                                {SESI_OPTIONS.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </Select>
                              {errors.sesi ? (
                                <p className={fieldErrorClass} role="alert">
                                  {errors.sesi}
                                </p>
                              ) : null}
                            </div>

                            <div>
                              <Label htmlFor="catatan_waktu">Catatan Waktu / Kuliah (opsional)</Label>
                              <Textarea
                                id="catatan_waktu"
                                rows={2}
                                maxLength={200}
                                placeholder="Contoh: Bisa datang setelah kelas 14.00."
                                value={catatanWaktu}
                                onChange={(event) => setCatatanWaktu(event.target.value)}
                              />
                            </div>
                          </section>
                        ) : null}

                        {costSummary}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]">
                    <div className="grid gap-4">
                      {bahanField}
                      {quantityField}
                      {sizeFields}
                      {designField}
                    </div>

                    <div className="grid gap-4 lg:sticky lg:top-24">
                      {identityFields}
                      {noteField}
                      {costSummary}
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
