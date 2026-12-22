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

// Tambahkan di src/lib/constants.ts
export const PILIHAN_PERIHAL = [
  'Undangan',
  'Surat Mandat',
  'Surat Edaran',
  'Pemberitahuan',
  'Permohonan',
  'Rekomendasi',
  'Surat Pengantar',
  'Surat Tugas',
  'Keterangan',
  'Lainnya',
];

export const DEFAULT_PENGATURAN = {
  nama_kwarran: 'KWARTIR RANTING CIGANDAMEKAR',
  kwarcab: 'Kwartir Cabang Kabupaten Kuningan • Jawa Barat',
  alamat: 'Sekretariat: Jl. Raya Sangkanurip No.4 RT.001 RW.001 Desa Sangkanurip Kec. Cigandamekar Kab. Kuningan',
  email: 'kwarrancigandamekar@gmail.com',
  tempat_surat: 'Cigandamekar',
  ketua_nama: 'Ero Mistara, S.Sos.',
  ketua_nta: '09.08.00.060380.0002',
  sekretaris_nama: 'Agung Rahma, S.Pd',
  sekretaris_nta: '09.08.32.300994.0001',
  access_code: '20262029',
};