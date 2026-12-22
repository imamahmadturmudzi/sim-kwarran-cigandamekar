// src/app/dashboard/laporan/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import * as XLSX from 'xlsx';
import { db } from '@/lib/firebase';
import { formatTanggalIndo, getCurrentMonthWIB, getTodayWIB } from '@/lib/date';
import { DEFAULT_PENGATURAN } from '@/lib/constants';
import type { SuratKeluar, SuratKeputusan, SuratMasuk } from '@/types/kwarran';
import { Download, Loader2, Printer } from 'lucide-react';

type JenisLaporan = 'surat_masuk' | 'surat_keluar' | 'surat_keputusan';

type SuratMasukExt = SuratMasuk & {
  deskripsi?: string;
  sifat?: string;
};

export default function LaporanPage() {
  const [jenis, setJenis] = useState<JenisLaporan>('surat_masuk');
  const [periodeBulan, setPeriodeBulan] = useState(getCurrentMonthWIB());
  const [semuaPeriode, setSemuaPeriode] = useState(false);
  const [loading, setLoading] = useState(true);

  const [suratMasuk, setSuratMasuk] = useState<SuratMasukExt[]>([]);
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar[]>([]);
  const [skList, setSkList] = useState<SuratKeputusan[]>([]);
  const [pengaturan, setPengaturan] = useState(DEFAULT_PENGATURAN);

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [smSnap, skelSnap, skSnap, settingSnap] = await Promise.all([
          getDocs(query(collection(db, 'surat_masuk'), orderBy('created_at', 'desc'))),
          getDocs(query(collection(db, 'surat_keluar'), orderBy('created_at', 'desc'))),
          getDocs(query(collection(db, 'surat_keputusan'), orderBy('created_at', 'desc'))),
          getDoc(doc(db, 'pengaturan', 'umum')),
        ]);
        setSuratMasuk(smSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratMasukExt)));
        setSuratKeluar(skelSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratKeluar)));
        setSkList(skSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratKeputusan)));
        if (settingSnap.exists()) {
          setPengaturan({ ...DEFAULT_PENGATURAN, ...settingSnap.data() });
        }
      } catch (err) {
        console.error('Gagal memuat laporan:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const matchPeriode = (tgl?: string) => {
    if (semuaPeriode || !periodeBulan) return true;
    return (tgl || '').startsWith(periodeBulan);
  };

  const getFilteredRows = () => {
    if (jenis === 'surat_masuk') {
      return suratMasuk
        .filter((i) => matchPeriode(i.tanggal_surat))
        .map((i) => ({
          'No. Agenda': i.nomor_agenda,
          'No. Surat': i.nomor_surat,
          'Tanggal Surat': formatTanggalIndo(i.tanggal_surat),
          'Asal Surat': i.asal_surat,
          Deskripsi: i.deskripsi || '-',
          Perihal: i.perihal,
          Sifat: i.sifat || 'biasa',
        }));
    }
    if (jenis === 'surat_keluar') {
      return suratKeluar
        .filter((i) => matchPeriode(i.tanggal_surat))
        .map((i) => ({
          'No. Surat': i.nomor_surat,
          'Tanggal Surat': formatTanggalIndo(i.tanggal_surat),
          Tujuan: i.tujuan_surat,
          Perihal: i.perihal,
          Klasifikasi: i.klasifikasi,
          Sifat: i.sifat,
        }));
    }
    return skList
      .filter((i) => matchPeriode(i.tanggal_sk))
      .map((i) => ({
        'No. SK': i.nomor_sk,
        'Tanggal SK': formatTanggalIndo(i.tanggal_sk),
        Tentang: i.tentang,
        'Masa Bakti': i.masa_bakti || '-',
        Status: i.status_sk,
      }));
  };

  const rows = getFilteredRows();
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

  const handleExportExcel = () => {
    if (rows.length === 0) return;
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan');
    const suffix = semuaPeriode ? 'semua' : periodeBulan;
    XLSX.writeFile(workbook, `SIKWACIMEKAR-${jenis}-${suffix}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laporan &amp; Cetak</h1>
          <p className="text-sm text-slate-500 mt-1">
            Rekapitulasi persuratan dan ekspor ke Excel atau cetak langsung.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Cetak
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-end gap-4 print:hidden">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Jenis Laporan</label>
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as JenisLaporan)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="surat_masuk">Surat Masuk</option>
            <option value="surat_keluar">Surat Keluar</option>
            <option value="surat_keputusan">Arsip SK</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Periode Bulan</label>
          <input
            type="month"
            disabled={semuaPeriode}
            value={periodeBulan}
            onChange={(e) => setPeriodeBulan(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 disabled:bg-slate-100"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700 pb-2 cursor-pointer">
          <input
            type="checkbox"
            checked={semuaPeriode}
            onChange={(e) => setSemuaPeriode(e.target.checked)}
            className="rounded border-slate-300"
          />
          Tampilkan semua periode
        </label>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden print:border-0 print:rounded-none print:p-6">
        {/* Kop Surat Resmi Dinamis (Tampil saat Cetak) */}
        <div className="hidden print:block text-black mb-5">
          <div className="flex items-center justify-between gap-4 border-b-4 border-double border-black pb-3">
            <img
              src="/logo-kitri.png"
              alt="Logo Kitri"
              className="w-20 h-20 object-contain shrink-0"
            />
            <div className="text-center flex-1">
              <p className="text-sm font-bold uppercase tracking-wide">GERAKAN PRAMUKA</p>
              <h2 className="text-xl font-extrabold uppercase leading-tight">
                {pengaturan.nama_kwarran}
              </h2>
              <p className="text-xs font-semibold mt-0.5">{pengaturan.kwarcab}</p>
              {pengaturan.alamat && (
                <p className="text-[10px] italic mt-0.5">{pengaturan.alamat}</p>
              )}
              {pengaturan.email && (
                <p className="text-[10px] italic">E-mail: {pengaturan.email}</p>
              )}
            </div>
            <img
              src="/logo-kwarran.png"
              alt="Logo Kwarran Cigandamekar"
              className="w-20 h-20 object-contain shrink-0"
            />
          </div>

          <h3 className="text-center text-sm font-bold uppercase mt-4">
            {jenis === 'surat_masuk'
              ? 'BUKU AGENDA SURAT MASUK'
              : jenis === 'surat_keluar'
              ? 'BUKU AGENDA SURAT KELUAR'
              : 'BUKU ARSIP SURAT KEPUTUSAN (SK)'}
          </h3>
          <p className="text-center text-[11px] mt-0.5">
            Periode: {semuaPeriode ? 'Semua Periode' : periodeBulan}
          </p>
        </div>

        {loading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
          </div>
        ) : rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Tidak ada data untuk filter dan periode yang dipilih.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left print:border-collapse print:border print:border-black print:text-xs">
              <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200 print:bg-white print:text-black">
                <tr>
                  <th className="px-4 py-3 print:border print:border-black print:px-2 print:py-1.5">
                    No
                  </th>
                  {headers.map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 print:border print:border-black print:px-2 print:py-1.5"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 print:divide-black">
                {rows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 text-slate-500 print:text-black print:border print:border-black print:px-2 print:py-1.5">
                      {idx + 1}
                    </td>
                    {headers.map((h) => (
                      <td
                        key={h}
                        className="px-4 py-3 text-slate-800 print:text-black print:border print:border-black print:px-2 print:py-1.5"
                      >
                        {String((row as Record<string, unknown>)[h] ?? '-')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Kolom Tanda Tangan Mengetahui Dinamis (Tampil saat Cetak) */}
        <div className="hidden print:grid grid-cols-2 gap-8 mt-10 text-sm text-black">
          <div className="text-left pl-4">
            <p>Mengetahui:</p>
            <p className="font-semibold">{pengaturan.nama_kwarran}</p>
            <p>Ketua</p>
            <div className="h-20" />
            <p className="font-bold underline">{pengaturan.ketua_nama}</p>
            {pengaturan.ketua_nta && <p className="text-xs">NTA. {pengaturan.ketua_nta}</p>}
          </div>
          <div className="text-left pl-16">
            <p>
              {pengaturan.tempat_surat}, {formatTanggalIndo(getTodayWIB())}
            </p>
            <p>Sekretaris</p>
            <div className="h-24" />
            <p className="font-bold underline">{pengaturan.sekretaris_nama}</p>
            {pengaturan.sekretaris_nta && (
              <p className="text-xs">NTA. {pengaturan.sekretaris_nta}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}