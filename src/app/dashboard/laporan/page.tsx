// src/app/dashboard/laporan/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import * as XLSX from 'xlsx';
import { db } from '@/lib/firebase';
import { formatTanggalIndo, getCurrentMonthWIB } from '@/lib/date';
import type {
  MemoInternal,
  SuratKeluar,
  SuratKeputusan,
  SuratMasuk,
} from '@/types/kwarran';
import { Download, Loader2, Printer } from 'lucide-react';

type JenisLaporan = 'surat_masuk' | 'surat_keluar' | 'surat_keputusan' | 'memo_internal';

export default function LaporanPage() {
  const [jenis, setJenis] = useState<JenisLaporan>('surat_masuk');
  const [periodeBulan, setPeriodeBulan] = useState(getCurrentMonthWIB());
  const [semuaPeriode, setSemuaPeriode] = useState(false);
  const [loading, setLoading] = useState(true);

  const [suratMasuk, setSuratMasuk] = useState<SuratMasuk[]>([]);
  const [suratKeluar, setSuratKeluar] = useState<SuratKeluar[]>([]);
  const [skList, setSkList] = useState<SuratKeputusan[]>([]);
  const [memoList, setMemoList] = useState<MemoInternal[]>([]);

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [smSnap, skelSnap, skSnap, memoSnap] = await Promise.all([
          getDocs(query(collection(db, 'surat_masuk'), orderBy('created_at', 'desc'))),
          getDocs(query(collection(db, 'surat_keluar'), orderBy('created_at', 'desc'))),
          getDocs(query(collection(db, 'surat_keputusan'), orderBy('created_at', 'desc'))),
          getDocs(query(collection(db, 'memo_internal'), orderBy('created_at', 'desc'))),
        ]);
        setSuratMasuk(smSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratMasuk)));
        setSuratKeluar(skelSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratKeluar)));
        setSkList(skSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratKeputusan)));
        setMemoList(memoSnap.docs.map((d) => ({ id: d.id, ...d.data() } as MemoInternal)));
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
          Perihal: i.perihal,
          Klasifikasi: i.klasifikasi,
          Status: i.status,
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
    if (jenis === 'surat_keputusan') {
      return skList
        .filter((i) => matchPeriode(i.tanggal_sk))
        .map((i) => ({
          'No. SK': i.nomor_sk,
          'Tanggal SK': formatTanggalIndo(i.tanggal_sk),
          Tentang: i.tentang,
          'Masa Bakti': i.masa_bakti || '-',
          Status: i.status_sk,
        }));
    }
    return memoList
      .filter((i) => matchPeriode(i.tanggal_memo))
      .map((i) => ({
        'No. Memo': i.nomor_memo,
        Tanggal: formatTanggalIndo(i.tanggal_memo),
        Dari: i.dari,
        Kepada: i.kepada,
        Perihal: i.perihal,
        Status: i.status,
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
    XLSX.writeFile(workbook, `SIM-Kwarran-${jenis}-${suffix}.xlsx`);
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
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-amber-900 text-white hover:bg-amber-950"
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
            <option value="memo_internal">Memo Internal</option>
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

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden print:border-0">
        <div className="hidden print:block p-4 border-b border-slate-300 text-center">
          <h2 className="text-lg font-bold">KWARTIR RANTING GERAKAN PRAMUKA CIGANDAMEKAR</h2>
          <p className="text-xs text-slate-600">
            Rekapitulasi {jenis.replace('_', ' ').toUpperCase()} &bull;{' '}
            {semuaPeriode ? 'Semua Periode' : periodeBulan}
          </p>
        </div>

        {loading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-amber-900" />
          </div>
        ) : rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Tidak ada data untuk filter dan periode yang dipilih.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">No</th>
                  {headers.map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                    {headers.map((h) => (
                      <td key={h} className="px-4 py-3 text-slate-800">
                        {String((row as Record<string, unknown>)[h] ?? '-')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}