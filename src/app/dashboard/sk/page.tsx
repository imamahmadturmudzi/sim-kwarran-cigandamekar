// src/app/dashboard/sk/page.tsx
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
import type { SuratKeputusan } from '@/types/kwarran';
import FileUploadField from '@/components/FileUploadField';
import { ExternalLink, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

const EMPTY_FORM = {
  nomor_sk: '',
  tanggal_sk: getTodayWIB(),
  tentang: '',
  masa_bakti: '',
  status_sk: 'aktif' as SuratKeputusan['status_sk'],
  file_url: '',
};

export default function SkPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<SuratKeputusan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'surat_keputusan'), orderBy('created_at', 'desc'))
      );
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratKeputusan)));
    } catch (err) {
      console.error('Gagal memuat SK:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      tanggal_sk: getTodayWIB(),
    });
    setShowForm(true);
  };

  const openEditForm = (item: SuratKeputusan) => {
    setEditingId(item.id || null);
    setForm({
      nomor_sk: item.nomor_sk || '',
      tanggal_sk: item.tanggal_sk || getTodayWIB(),
      tentang: item.tentang || '',
      masa_bakti: item.masa_bakti || '',
      status_sk: item.status_sk || 'aktif',
      file_url: item.file_url || '',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'surat_keputusan', editingId), {
          ...form,
        });
      } else {
        await addDoc(collection(db, 'surat_keputusan'), {
          ...form,
          created_at: Date.now(),
          created_by: user?.email || 'unknown',
        });
      }
      closeForm();
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan SK:', err);
      alert('Gagal menyimpan SK.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string | undefined, status_sk: SuratKeputusan['status_sk']) => {
    if (!id) return;
    try {
      await updateDoc(doc(db, 'surat_keputusan', id), { status_sk });
      await loadData();
    } catch (err) {
      console.error('Gagal mengubah status SK:', err);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm('Yakin ingin menghapus SK ini?')) return;
    try {
      await deleteDoc(doc(db, 'surat_keputusan', id));
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus:', err);
    }
  };

  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.nomor_sk.toLowerCase().includes(q) ||
      item.tentang.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Arsip SK</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daftar Surat Keputusan Kwarran Cigandamekar &amp; kepengurusan Gudep.
          </p>
        </div>
        <button
          type="button"
          onClick={showForm ? closeForm : openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm transition-all"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Tutup Form' : 'Input SK Baru'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            {editingId ? 'Edit Data Surat Keputusan (SK)' : 'Form Input Surat Keputusan (SK)'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nomor SK *</label>
              <input
                type="text"
                required
                placeholder="mis. 005 Tahun 2026"
                value={form.nomor_sk}
                onChange={(e) => setForm({ ...form, nomor_sk: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal SK *</label>
              <input
                type="date"
                required
                value={form.tanggal_sk}
                onChange={(e) => setForm({ ...form, tanggal_sk: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
              <select
                value={form.status_sk}
                onChange={(e) =>
                  setForm({ ...form, status_sk: e.target.value as SuratKeputusan['status_sk'] })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="aktif">Aktif</option>
                <option value="berakhir">Berakhir</option>
                <option value="dicabut">Dicabut</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Tentang *</label>
              <input
                type="text"
                required
                placeholder="mis. Pengukuhan Mabigus & Pengurus Gudep..."
                value={form.tentang}
                onChange={(e) => setForm({ ...form, tentang: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Masa Bakti</label>
              <input
                type="text"
                placeholder="mis. 2026 - 2029"
                value={form.masa_bakti}
                onChange={(e) => setForm({ ...form, masa_bakti: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <FileUploadField
                subfolder="sk"
                value={form.file_url}
                onChange={(url) => setForm({ ...form, file_url: url })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingId ? 'Simpan Perubahan' : 'Simpan SK'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nomor SK atau perihal/tentang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-sm focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Belum ada arsip SK yang cocok.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">No. SK / Tgl</th>
                  <th className="px-4 py-3">Tentang</th>
                  <th className="px-4 py-3">Masa Bakti</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{item.nomor_sk}</p>
                      <p className="text-xs text-slate-500">{formatTanggalIndo(item.tanggal_sk)}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-800">{item.tentang}</td>
                    <td className="px-4 py-3 text-slate-600">{item.masa_bakti || '-'}</td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status_sk}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value as SuratKeputusan['status_sk'])
                        }
                        className="text-xs font-medium px-2 py-1 rounded-lg border border-slate-200 bg-white"
                      >
                        <option value="aktif">Aktif</option>
                        <option value="berakhir">Berakhir</option>
                        <option value="dicabut">Dicabut</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {item.file_url && (
                        <a
                          href={item.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg mr-1"
                          title="Lihat Bukti di Drive"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        className="p-1.5 text-blue-700 hover:bg-blue-50 rounded-lg mr-1"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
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