import {
  FileImage,
  Kanban,
  LayoutDashboard,
  MessageSquareQuote,
  Shirt,
  UserCog,
  Wrench,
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
];
