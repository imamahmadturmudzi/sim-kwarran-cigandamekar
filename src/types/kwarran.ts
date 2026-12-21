// src/types/kwarran.ts
export type UserRole = 'admin_sekretariat' | 'pimpinan' | 'pengurus';

export interface UserProfile {
  uid: string;
  nama: string;
  jabatan: string;
  email: string;
  role: UserRole;
}

export interface SuratMasuk {
  id?: string;
  nomor_agenda: string;
  nomor_surat: string;
  tanggal_surat: string; // YYYY-MM-DD
  tanggal_terima: string; // YYYY-MM-DD
  asal_surat: string;
  gudep?: string;
  perihal: string;
  klasifikasi: string;
  status: 'diterima' | 'disposisi' | 'perlu_rekomendasi' | 'selesai';
  tindak_lanjut?: string;
  file_url?: string;
  created_at: number;
  created_by: string;
}

export interface SuratKeluar {
  id?: string;
  nomor_surat: string;
  tanggal_surat: string; // YYYY-MM-DD
  tujuan_surat: string;
  perihal: string;
  klasifikasi: string;
  sifat: 'biasa' | 'penting' | 'segera' | 'rahasia';
  penandatangan: string;
  file_url?: string;
  created_at: number;
  created_by: string;
}

export interface SuratKeputusan {
  id?: string;
  nomor_sk: string;
  tanggal_sk: string; // YYYY-MM-DD
  tentang: string;
  masa_bakti?: string;
  status_sk: 'aktif' | 'berakhir' | 'dicabut';
  file_url?: string;
  created_at: number;
  created_by: string;
}

export interface MemoInternal {
  id?: string;
  nomor_memo: string;
  tanggal_memo: string; // YYYY-MM-DD
  dari: string;
  kepada: string;
  perihal: string;
  isi_singkat: string;
  status: 'aktif' | 'selesai';
  created_at: number;
  created_by: string;
}

export interface MasterKlasifikasi {
  id?: string;
  kode: string;
  nama: string;
  keterangan?: string;
}

export interface MasterGudep {
  id?: string;
  nomor_gudep: string;
  nama_pangkalan: string;
  jenjang: 'SD/MI' | 'SMP/MTs' | 'SMA/MA/SMK' | 'PT/Saka';
  alamat?: string;
}