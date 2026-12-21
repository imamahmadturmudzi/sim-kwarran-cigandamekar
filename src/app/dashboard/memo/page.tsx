// src/app/dashboard/memo/page.tsx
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
import type { MemoInternal } from '@/types/kwarran';
import { Loader2, Plus, Search, Trash2, X } from 'lucide-react';

export default function MemoPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<MemoInternal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    nomor_memo: '',
    tanggal_memo: getTodayWIB(),
    dari: 'Sekretariat Kwarran',
    kepada: '',
    perihal: '',
    isi_singkat: '',
    status: 'aktif' as MemoInternal['status'],
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'memo_internal'), orderBy('created_at', 'desc'))
      );
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() } as MemoInternal)));
    } catch (err) {
      console.error('Gagal memuat memo internal:', err);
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
      await addDoc(collection(db, 'memo_internal'), {
        ...form,
        created_at: Date.now(),
        created_by: user?.email || 'unknown',
      });
      setShowForm(false);
      setForm({
        nomor_memo: '',
        tanggal_memo: getTodayWIB(),
        dari: 'Sekretariat Kwarran',
        kepada: '',
        perihal: '',
        isi_singkat: '',
        status: 'aktif',
      });
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan memo:', err);
      alert('Gagal menyimpan memo.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string | undefined, status: MemoInternal['status']) => {
    if (!id) return;
    try {
      await updateDoc(doc(db, 'memo_internal', id), { status });
      await loadData();
    } catch (err) {
      console.error('Gagal mengubah status memo:', err);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm('Yakin ingin menghapus memo ini?')) return;
    try {
      await deleteDoc(doc(db, 'memo_internal', id));
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus:', err);
    }
  };

  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.nomor_memo.toLowerCase().includes(q) ||
      item.kepada.toLowerCase().includes(q) ||
      item.perihal.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Memo Internal</h1>
          <p className="text-sm text-slate-500 mt-1">
            Catatan koordinasi internal antar bidang/andalan Kwarran Cigandamekar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-amber-900 text-white hover:bg-amber-950 transition-colors"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Tutup Form' : 'Buat Memo Baru'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900">Form Memo Internal</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nomor Memo *</label>
              <input
                type="text"
                required
                placeholder="mis. M-001/2026"
                value={form.nomor_memo}
                onChange={(e) => setForm({ ...form, nomor_memo: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal *</label>
              <input
                type="date"
                required
                value={form.tanggal_memo}
                onChange={(e) => setForm({ ...form, tanggal_memo: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as MemoInternal['status'] })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="aktif">Aktif</option>
                <option value="selesai">Selesai</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Dari *</label>
              <input
                type="text"
                required
                value={form.dari}
                onChange={(e) => setForm({ ...form, dari: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Kepada *</label>
              <input
                type="text"
                required
                placeholder="mis. Bidang Binamuda / Bendahara"
                value={form.kepada}
                onChange={(e) => setForm({ ...form, kepada: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">Perihal *</label>
              <input
                type="text"
                required
                value={form.perihal}
                onChange={(e) => setForm({ ...form, perihal: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">Isi Singkat *</label>
              <textarea
                required
                rows={3}
                value={form.isi_singkat}
                onChange={(e) => setForm({ ...form, isi_singkat: e.target.value })}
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
              Simpan Memo
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nomor memo, tujuan, atau perihal..."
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
            Belum ada memo internal yang cocok.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">No. Memo / Tgl</th>
                  <th className="px-4 py-3">Dari &rarr; Kepada</th>
                  <th className="px-4 py-3">Perihal &amp; Isi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{item.nomor_memo}</p>
                      <p className="text-xs text-slate-500">{formatTanggalIndo(item.tanggal_memo)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p>{item.dari}</p>
                      <p className="text-slate-500">&rarr; {item.kepada}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{item.perihal}</p>
                      <p className="text-xs text-slate-600">{item.isi_singkat}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value as MemoInternal['status'])
                        }
                        className="text-xs font-medium px-2 py-1 rounded-lg border border-slate-200 bg-white"
                      >
                        <option value="aktif">Aktif</option>
                        <option value="selesai">Selesai</option>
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