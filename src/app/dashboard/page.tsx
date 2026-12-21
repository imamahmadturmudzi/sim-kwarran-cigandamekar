// src/app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, getCountFromServer, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getCurrentMonthWIB, formatTanggalIndo, getTodayWIB } from '@/lib/date';
import {
  Inbox,
  Send,
  StickyNote,
  FileText,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface DashboardStats {
  suratMasukBulanIni: number;
  suratKeluarBulanIni: number;
  perluRekomendasi: number;
  totalSkAktif: number;
  totalMemoAktif: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    suratMasukBulanIni: 0,
    suratKeluarBulanIni: 0,
    perluRekomendasi: 0,
    totalSkAktif: 0,
    totalMemoAktif: 0,
  });
  const [loading, setLoading] = useState(true);
  const currentMonth = getCurrentMonthWIB();

  useEffect(() => {
    async function loadStats() {
      try {
        const startMonth = `${currentMonth}-01`;
        const endMonth = `${currentMonth}-31`;

        const [
          masukSnap,
          keluarSnap,
          rekomendasiSnap,
          skSnap,
          memoSnap,
        ] = await Promise.all([
          getCountFromServer(
            query(
              collection(db, 'surat_masuk'),
              where('tanggal_surat', '>=', startMonth),
              where('tanggal_surat', '<=', endMonth)
            )
          ),
          getCountFromServer(
            query(
              collection(db, 'surat_keluar'),
              where('tanggal_surat', '>=', startMonth),
              where('tanggal_surat', '<=', endMonth)
            )
          ),
          getCountFromServer(
            query(
              collection(db, 'surat_masuk'),
              where('status', '==', 'perlu_rekomendasi')
            )
          ),
          getCountFromServer(
            query(
              collection(db, 'surat_keputusan'),
              where('status_sk', '==', 'aktif')
            )
          ),
          getCountFromServer(
            query(
              collection(db, 'memo_internal'),
              where('status', '==', 'aktif')
            )
          ),
        ]);

        setStats({
          suratMasukBulanIni: masukSnap.data().count,
          suratKeluarBulanIni: keluarSnap.data().count,
          perluRekomendasi: rekomendasiSnap.data().count,
          totalSkAktif: skSnap.data().count,
          totalMemoAktif: memoSnap.data().count,
        });
      } catch (err) {
        console.error('Gagal memuat statistik dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, [currentMonth]);

  const cards = [
    {
      title: 'Surat Masuk (Bulan Ini)',
      value: stats.suratMasukBulanIni,
      href: '/dashboard/surat-masuk',
      icon: Inbox,
      color: 'text-blue-700 bg-blue-50',
    },
    {
      title: 'Surat Keluar (Bulan Ini)',
      value: stats.suratKeluarBulanIni,
      href: '/dashboard/surat-keluar',
      icon: Send,
      color: 'text-emerald-700 bg-emerald-50',
    },
    {
      title: 'SK Aktif',
      value: stats.totalSkAktif,
      href: '/dashboard/sk',
      icon: FileText,
      color: 'text-amber-800 bg-amber-50',
    },
    {
      title: 'Memo Internal Aktif',
      value: stats.totalMemoAktif,
      href: '/dashboard/memo',
      icon: StickyNote,
      color: 'text-purple-700 bg-purple-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Tata Usaha</h1>
        <p className="text-sm text-slate-500 mt-1">
          Ringkasan administrasi Kwarran Cigandamekar &bull; {formatTanggalIndo(getTodayWIB())}
        </p>
      </div>

      {stats.perluRekomendasi > 0 && (
        <Link
          href="/dashboard/surat-masuk"
          className="flex items-center justify-between p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100/70 transition-colors"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-700" />
            <p className="text-sm font-medium">
              Ada <strong>{stats.perluRekomendasi}</strong> surat masuk Gudep yang menunggu{' '}
              <strong>rekomendasi / pengantar ke Kwarcab</strong>.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-amber-900" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="bg-white rounded-xl border border-slate-200 p-5 hover:border-amber-800/40 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{card.title}</span>
                  <div className={`p-2 rounded-lg ${card.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-slate-900">{card.value}</p>
              </Link>
            );
          })}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Akses Cepat</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/surat-masuk"
            className="px-4 py-2 text-sm font-medium rounded-lg bg-amber-900 text-white hover:bg-amber-950 transition-colors"
          >
            + Catat Surat Masuk
          </Link>
          <Link
            href="/dashboard/surat-keluar"
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            + Catat Surat Keluar
          </Link>
          <Link
            href="/dashboard/sk"
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            + Input SK Baru
          </Link>
          <Link
            href="/dashboard/laporan"
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cetak Rekap / Laporan
          </Link>
        </div>
      </div>
    </div>
  );
}