// src/lib/constants.ts
export const KWARRAN_INFO = {
  nama: 'Kwartir Ranting Gerakan Pramuka Cigandamekar',
  singkatan: 'Kwarran Cigandamekar',
  kwarcab: 'Kwartir Cabang Kuningan',
  alamat: 'Kecamatan Cigandamekar, Kabupaten Kuningan, Jawa Barat',
};

export const STATUS_SURAT_MASUK = [
  { value: 'diterima', label: 'Diterima', color: 'bg-slate-100 text-slate-700' },
  { value: 'disposisi', label: 'Disposisi', color: 'bg-blue-50 text-blue-700' },
  { value: 'perlu_rekomendasi', label: 'Perlu Rekomendasi', color: 'bg-amber-50 text-amber-800' },
  { value: 'selesai', label: 'Selesai', color: 'bg-emerald-50 text-emerald-700' },
] as const;

export const SIFAT_SURAT = [
  { value: 'biasa', label: 'Biasa' },
  { value: 'penting', label: 'Penting' },
  { value: 'segera', label: 'Segera' },
  { value: 'rahasia', label: 'Rahasia' },
] as const;