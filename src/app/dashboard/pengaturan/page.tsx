// src/app/dashboard/pengaturan/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DEFAULT_PENGATURAN } from '@/lib/constants';
import { CheckCircle2, Loader2, Save, Settings } from 'lucide-react';

export default function PengaturanPage() {
  const [form, setForm] = useState(DEFAULT_PENGATURAN);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const snap = await getDoc(doc(db, 'pengaturan', 'umum'));
        if (snap.exists()) {
          setForm({ ...DEFAULT_PENGATURAN, ...snap.data() });
        }
      } catch (err) {
        console.error('Gagal memuat pengaturan:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      await setDoc(doc(db, 'pengaturan', 'umum'), {
        ...form,
        updated_at: Date.now(),
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err) {
      console.error('Gagal menyimpan pengaturan:', err);
      alert('Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-6 h-6 text-amber-900" />
          Pengaturan Aplikasi
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Atur identitas kop surat dan nama pejabat penandatangan untuk lembar disposisi &amp; laporan cetak.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-6"
      >
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Identitas Kwartir Ranting (Kop Surat)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nama Kwartir Ranting
              </label>
              <input
                type="text"
                required
                value={form.nama_kwarran}
                onChange={(e) => setForm({ ...form, nama_kwarran: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Kwartir Cabang
              </label>
              <input
                type="text"
                required
                value={form.kwarcab}
                onChange={(e) => setForm({ ...form, kwarcab: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Tempat Penandatanganan
              </label>
              <input
                type="text"
                required
                placeholder="mis. Cigandamekar"
                value={form.tempat_surat}
                onChange={(e) => setForm({ ...form, tempat_surat: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Alamat Sekretariat
              </label>
              <input
                type="text"
                placeholder="mis. Jl. Raya Cigandamekar No. ..."
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Pejabat Penandatangan (Laporan &amp; Disposisi)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nama Ketua Kwarran
              </label>
              <input
                type="text"
                required
                value={form.ketua_nama}
                onChange={(e) => setForm({ ...form, ketua_nama: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                NTA Ketua Kwarran
              </label>
              <input
                type="text"
                value={form.ketua_nta}
                onChange={(e) => setForm({ ...form, ketua_nta: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nama Sekretaris
              </label>
              <input
                type="text"
                required
                value={form.sekretaris_nama}
                onChange={(e) => setForm({ ...form, sekretaris_nama: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                NTA Sekretaris
              </label>
              <input
                type="text"
                value={form.sekretaris_nta}
                onChange={(e) => setForm({ ...form, sekretaris_nta: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Keamanan Login
          </h2>
          <div className="max-w-xs">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Kode Akses Khusus (Password Login)
            </label>
            <input
              type="text"
              required
              value={form.access_code}
              onChange={(e) => setForm({ ...form, access_code: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Diminta satu kali setelah login dengan akun Google di perangkat baru.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            {savedMsg && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Pengaturan berhasil disimpan!
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Simpan Pengaturan
          </button>
        </div>
      </form>
    </div>
  );
}