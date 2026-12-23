// src/app/dashboard/master/klasifikasi/page.tsx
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
import type { MasterKlasifikasi } from '@/types/kwarran';
import { FolderKanban, Landmark, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';

interface MasterGudep {
  id?: string;
  nomor_gudep: string;
  nama_pangkalan: string;
  alamat?: string;
  created_at?: number;
}

const EMPTY_KLASIFIKASI = {
  kode: '',
  nama: '',
};

const EMPTY_GUDEP = {
  nomor_gudep: '',
  nama_pangkalan: '',
  alamat: '',
};

export default function KlasifikasiGudepPage() {
  const [activeTab, setActiveTab] = useState<'klasifikasi' | 'gudep'>('klasifikasi');
  const [klasifikasiList, setKlasifikasiList] = useState<MasterKlasifikasi[]>([]);
  const [gudepList, setGudepList] = useState<MasterGudep[]>([]);
  const [loading, setLoading] = useState(true);

  // State Klasifikasi
  const [klasForm, setKlasForm] = useState(EMPTY_KLASIFIKASI);
  const [editingKlasId, setEditingKlasId] = useState<string | null>(null);
  const [savingKlas, setSavingKlas] = useState(false);

  // State Gudep
  const [gudepForm, setGudepForm] = useState(EMPTY_GUDEP);
  const [editingGudepId, setEditingGudepId] = useState<string | null>(null);
  const [savingGudep, setSavingGudep] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [klasSnap, gudepSnap] = await Promise.all([
        getDocs(query(collection(db, 'master_klasifikasi'), orderBy('kode', 'asc'))),
        getDocs(query(collection(db, 'master_gudep'), orderBy('nomor_gudep', 'asc'))),
      ]);
      setKlasifikasiList(
        klasSnap.docs.map((d) => ({ id: d.id, ...d.data() } as MasterKlasifikasi))
      );
      setGudepList(
        gudepSnap.docs.map((d) => ({ id: d.id, ...d.data() } as MasterGudep))
      );
    } catch (err) {
      console.error('Gagal memuat data master:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- HANDLER KLASIFIKASI ---
  const handleEditKlas = (item: MasterKlasifikasi) => {
    setEditingKlasId(item.id || null);
    setKlasForm({
      kode: item.kode || '',
      nama: item.nama || '',
    });
  };

  const cancelEditKlas = () => {
    setEditingKlasId(null);
    setKlasForm(EMPTY_KLASIFIKASI);
  };

  const handleSubmitKlas = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKlas(true);
    try {
      if (editingKlasId) {
        await updateDoc(doc(db, 'master_klasifikasi', editingKlasId), {
          kode: klasForm.kode.trim(),
          nama: klasForm.nama.trim(),
        });
      } else {
        await addDoc(collection(db, 'master_klasifikasi'), {
          kode: klasForm.kode.trim(),
          nama: klasForm.nama.trim(),
          created_at: Date.now(),
        });
      }
      cancelEditKlas();
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan klasifikasi:', err);
      alert('Gagal menyimpan klasifikasi.');
    } finally {
      setSavingKlas(false);
    }
  };

  const handleDeleteKlas = async (id?: string) => {
    if (!id || !confirm('Yakin ingin menghapus klasifikasi ini?')) return;
    try {
      await deleteDoc(doc(db, 'master_klasifikasi', id));
      if (editingKlasId === id) cancelEditKlas();
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus klasifikasi:', err);
    }
  };

  // --- HANDLER GUDEP ---
  const handleEditGudep = (item: MasterGudep) => {
    setEditingGudepId(item.id || null);
    setGudepForm({
      nomor_gudep: item.nomor_gudep || '',
      nama_pangkalan: item.nama_pangkalan || '',
      alamat: item.alamat || '',
    });
  };

  const cancelEditGudep = () => {
    setEditingGudepId(null);
    setGudepForm(EMPTY_GUDEP);
  };

  const handleSubmitGudep = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGudep(true);
    try {
      if (editingGudepId) {
        await updateDoc(doc(db, 'master_gudep', editingGudepId), {
          nomor_gudep: gudepForm.nomor_gudep.trim(),
          nama_pangkalan: gudepForm.nama_pangkalan.trim(),
          alamat: gudepForm.alamat.trim(),
        });
      } else {
        await addDoc(collection(db, 'master_gudep'), {
          nomor_gudep: gudepForm.nomor_gudep.trim(),
          nama_pangkalan: gudepForm.nama_pangkalan.trim(),
          alamat: gudepForm.alamat.trim(),
          created_at: Date.now(),
        });
      }
      cancelEditGudep();
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan data gudep:', err);
      alert('Gagal menyimpan data gudep.');
    } finally {
      setSavingGudep(false);
    }
  };

  const handleDeleteGudep = async (id?: string) => {
    if (!id || !confirm('Yakin ingin menghapus data gudep ini?')) return;
    try {
      await deleteDoc(doc(db, 'master_gudep', id));
      if (editingGudepId === id) cancelEditGudep();
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus data gudep:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Klasifikasi &amp; Data Gudep</h1>
        <p className="text-sm text-slate-500 mt-1">
          Kelola kode klasifikasi persuratan dan daftar pangkalan Gugus Depan se-Kwarran Cigandamekar.
        </p>
      </div>

      {/* TAB SWITCH */}
      <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('klasifikasi')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'klasifikasi'
              ? 'bg-gradient-to-r from-amber-900 to-orange-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FolderKanban className="w-4 h-4" />
          Master Klasifikasi ({klasifikasiList.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gudep')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'gudep'
              ? 'bg-gradient-to-r from-amber-900 to-orange-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Landmark className="w-4 h-4" />
          Data Gudep ({gudepList.length})
        </button>
      </div>

      {/* TAB 1: KLASIFIKASI SURAT */}
      {activeTab === 'klasifikasi' && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Master Klasifikasi Surat</h2>
            <form onSubmit={handleSubmitKlas} className="mt-4 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Kode (mis. 09.18-A)"
                value={klasForm.kode}
                onChange={(e) => setKlasForm({ ...klasForm, kode: e.target.value })}
                className="sm:w-44 px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Nama Klasifikasi (mis. Administrasi Umum)"
                value={klasForm.nama}
                onChange={(e) => setKlasForm({ ...klasForm, nama: e.target.value })}
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <div className="flex gap-2">
                {editingKlasId && (
                  <button
                    type="button"
                    onClick={cancelEditKlas}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    <X className="w-4 h-4" />
                    Batal
                  </button>
                )}
                <button
                  type="submit"
                  disabled={savingKlas}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm disabled:opacity-60 whitespace-nowrap"
                >
                  {savingKlas ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : editingKlasId ? (
                    <Pencil className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  {editingKlasId ? 'Simpan' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>

          {loading ? (
            <div className="p-8 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
            </div>
          ) : klasifikasiList.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">Belum ada data klasifikasi.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 w-40">Kode</th>
                    <th className="px-5 py-3">Nama Klasifikasi</th>
                    <th className="px-5 py-3 text-right w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {klasifikasiList.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50 ${editingKlasId === item.id ? 'bg-orange-50/60' : ''}`}
                    >
                      <td className="px-5 py-3 font-medium text-slate-900">{item.kode}</td>
                      <td className="px-5 py-3 text-slate-700">{item.nama}</td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleEditKlas(item)}
                          className="p-1.5 text-blue-700 hover:bg-blue-50 rounded-lg mr-1"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteKlas(item.id)}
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
        </section>
      )}

      {/* TAB 2: DATA GUDEP */}
      {activeTab === 'gudep' && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Data Gugus Depan (Gudep)</h2>
            <form onSubmit={handleSubmitGudep} className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="No. Gudep (mis. 32.045 / 32.046)"
                value={gudepForm.nomor_gudep}
                onChange={(e) => setGudepForm({ ...gudepForm, nomor_gudep: e.target.value })}
                className="px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Nama Pangkalan (mis. MTsN 10 Kuningan)"
                value={gudepForm.nama_pangkalan}
                onChange={(e) => setGudepForm({ ...gudepForm, nama_pangkalan: e.target.value })}
                className="px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Alamat (opsional)"
                  value={gudepForm.alamat}
                  onChange={(e) => setGudepForm({ ...gudepForm, alamat: e.target.value })}
                  className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
                {editingGudepId && (
                  <button
                    type="button"
                    onClick={cancelEditGudep}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                    title="Batal Edit"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={savingGudep}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm disabled:opacity-60 whitespace-nowrap"
                >
                  {savingGudep ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : editingGudepId ? (
                    <Pencil className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  {editingGudepId ? 'Simpan' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>

          {loading ? (
            <div className="p-8 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
            </div>
          ) : gudepList.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">Belum ada data gudep.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 w-44">No. Gudep</th>
                    <th className="px-5 py-3">Nama Pangkalan</th>
                    <th className="px-5 py-3">Alamat</th>
                    <th className="px-5 py-3 text-right w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {gudepList.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50 ${editingGudepId === item.id ? 'bg-orange-50/60' : ''}`}
                    >
                      <td className="px-5 py-3 font-medium text-slate-900">{item.nomor_gudep}</td>
                      <td className="px-5 py-3 text-slate-800">{item.nama_pangkalan}</td>
                      <td className="px-5 py-3 text-slate-600">{item.alamat || '-'}</td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleEditGudep(item)}
                          className="p-1.5 text-blue-700 hover:bg-blue-50 rounded-lg mr-1"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGudep(item.id)}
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
        </section>
      )}
    </div>
  );
}