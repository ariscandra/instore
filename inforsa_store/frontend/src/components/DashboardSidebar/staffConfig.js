import {
  FileImage,
  Kanban,
  LayoutDashboard,
  MessageSquareQuote,
  UserCog,
} from 'lucide-react';

export const STAFF_ROLES = ['admin', 'teknisi', 'konveksi'];

export const DEFAULT_STAFF_PATH = {
  admin: '/dashboard/ringkasan',
  teknisi: '/dashboard/servis',
  konveksi: '/dashboard/konveksi',
};

export const ROLE_LABEL = {
  admin: 'Admin',
  teknisi: 'Teknisi',
  konveksi: 'Konveksi',
};

export const STAFF_MENU = [
  {
    to: '/dashboard/ringkasan',
    label: 'Ringkasan Data',
    roles: ['admin'],
    icon: LayoutDashboard,
  },
  {
    to: '/dashboard/status',
    label: 'Papan Status',
    roles: ['admin'],
    icon: Kanban,
  },
  {
    to: '/dashboard/testimoni',
    label: 'Testimoni & Ulasan',
    roles: ['admin'],
    icon: MessageSquareQuote,
  },
  {
    to: '/dashboard/akun',
    label: 'Kelola Akun',
    roles: ['admin'],
    icon: UserCog,
  },
  {
    to: '/dashboard/servis',
    label: 'Papan Status',
    roles: ['teknisi'],
    icon: Kanban,
  },
  {
    to: '/dashboard/konveksi',
    label: 'Papan Status',
    roles: ['konveksi'],
    icon: Kanban,
  },
  {
    to: '/dashboard/dokumentasi',
    label: 'Dokumentasi Saya',
    roles: ['teknisi', 'konveksi'],
    icon: FileImage,
  },
];
