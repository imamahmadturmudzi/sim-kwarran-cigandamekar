// src/app/dashboard/surat-masuk/page.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { formatTanggalIndo, getTodayWIB } from '@/lib/date';
import { STATUS_SURAT_MASUK } from '@/lib/constants';
import type { MasterKlasifikasi, SuratMasuk } from '@/types/kwarran';
import { Loader2, Plus, Search, Trash2, X } from 'lucide-react';

export default function SuratMasukPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<SuratMasuk[]>([]);
  const [klasifikasiList, setKlasifikasiList] = useState<MasterKlasifikasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    nomor_agenda: '',
    nomor_surat: '',
    tanggal_surat: getTodayWIB(),
    tanggal_terima: getTodayWIB(),
    asal_surat: '',
    gudep: '',
    perihal: '',
    klasifikasi: '',
    status: 'diterima' as SuratMasuk['status'],
    tindak_lanjut: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [smSnap, klasSnap] = await Promise.all([
        getDocs(query(collection(db, 'surat_masuk'), orderBy('created_at', 'desc'))),
        getDocs(query(collection(db, 'master_klasifikasi'), orderBy('kode', 'asc'))),
      ]);
      setItems(smSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratMasuk)));
      setKlasifikasiList(
        klasSnap.docs.map((d) => ({ id: d.id, ...d.data() } as MasterKlasifikasi))
      );
    } catch (err) {
      console.error('Gagal memuat surat masuk:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, 'surat_masuk'), {
        ...form,
        created_at: Date.now(),
        created_by: user?.email || 'unknown',
      });
      setShowForm(false);
      setForm({
        nomor_agenda: '',
        nomor_surat: '',
        tanggal_surat: getTodayWIB(),
        tanggal_terima: getTodayWIB(),
        asal_surat: '',
        gudep: '',
        perihal: '',
        klasifikasi: '',
        status: 'diterima',
        tindak_lanjut: '',
      });
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan surat masuk:', err);
      alert('Gagal menyimpan surat masuk.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string | undefined, status: SuratMasuk['status']) => {
    if (!id) return;
    try {
      await updateDoc(doc(db, 'surat_masuk', id), { status });
      await loadData();
    } catch (err) {
      console.error('Gagal mengubah status:', err);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm('Yakin ingin menghapus surat masuk ini?')) return;
    try {
      await deleteDoc(doc(db, 'surat_masuk', id));
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus:', err);
    }
  };

  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.nomor_surat.toLowerCase().includes(q) ||
      item.asal_surat.toLowerCase().includes(q) ||
      item.perihal.toLowerCase().includes(q) ||
      item.klasifikasi.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Surat Masuk</h1>
          <p className="text-sm text-slate-500 mt-1">
            Buku agenda &amp; disposisi surat masuk Kwarran Cigandamekar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-amber-900 text-white hover:bg-amber-950 transition-colors"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Tutup Form' : 'Catat Surat Masuk'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900">Form Pencatatan Surat Masuk</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">No. Agenda *</label>
              <input
                type="text"
                required
                placeholder="mis. 001"
                value={form.nomor_agenda}
                onChange={(e) => setForm({ ...form, nomor_agenda: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nomor Surat *</label>
              <input
                type="text"
                required
                placeholder="mis. 012/09.18-A"
                value={form.nomor_surat}
                onChange={(e) => setForm({ ...form, nomor_surat: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Klasifikasi *</label>
              <input
                list="klasifikasi-options"
                required
                placeholder="Pilih atau ketik kode"
                value={form.klasifikasi}
                onChange={(e) => setForm({ ...form, klasifikasi: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <datalist id="klasifikasi-options">
                {klasifikasiList.map((k) => (
                  <option key={k.id} value={k.kode}>
                    {k.nama}
                  </option>
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Surat *</label>
              <input
                type="date"
                required
                value={form.tanggal_surat}
                onChange={(e) => setForm({ ...form, tanggal_surat: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Terima *</label>
              <input
                type="date"
                required
                value={form.tanggal_terima}
                onChange={(e) => setForm({ ...form, tanggal_terima: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as SuratMasuk['status'] })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                {STATUS_SURAT_MASUK.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Asal Surat *</label>
              <input
                type="text"
                required
                placeholder="mis. Kwarcab Kuningan / Gudep MTsN 10 Kuningan"
                value={form.asal_surat}
                onChange={(e) => setForm({ ...form, asal_surat: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Gudep (Opsional)</label>
              <input
                type="text"
                placeholder="mis. 32.045 / 32.046"
                value={form.gudep}
                onChange={(e) => setForm({ ...form, gudep: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">Perihal *</label>
              <input
                type="text"
                required
                placeholder="Ringkasan isi surat"
                value={form.perihal}
                onChange={(e) => setForm({ ...form, perihal: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Tindak Lanjut / Disposisi
              </label>
              <input
                type="text"
                placeholder="Opsional"
                value={form.tindak_lanjut}
                onChange={(e) => setForm({ ...form, tindak_lanjut: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-amber-900 text-white hover:bg-amber-950 disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan Surat Masuk
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nomor surat, asal, perihal, atau klasifikasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-sm focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-amber-900" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Belum ada data surat masuk yang cocok.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Agenda</th>
                  <th className="px-4 py-3">No. Surat / Tgl</th>
                  <th className="px-4 py-3">Asal &amp; Perihal</th>
                  <th className="px-4 py-3">Klasifikasi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{item.nomor_agenda}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{item.nomor_surat}</p>
                      <p className="text-xs text-slate-500">
                        {formatTanggalIndo(item.tanggal_surat)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{item.asal_surat}</p>
                      <p className="text-xs text-slate-600">{item.perihal}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-600">
                      {item.klasifikasi}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value as SuratMasuk['status'])
                        }
                        className="text-xs font-medium px-2 py-1 rounded-lg border border-slate-200 bg-white"
                      >
                        {STATUS_SURAT_MASUK.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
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