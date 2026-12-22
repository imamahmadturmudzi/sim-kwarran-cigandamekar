// src/app/dashboard/master/klasifikasi/page.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { MasterGudep, MasterKlasifikasi } from '@/types/kwarran';
import { Loader2, Plus, Trash2, FolderKanban, Building2 } from 'lucide-react';

export default function MasterDataPage() {
  const [tab, setTab] = useState<'klasifikasi' | 'gudep'>('klasifikasi');
  const [loading, setLoading] = useState(true);

  const [klasifikasiList, setKlasifikasiList] = useState<MasterKlasifikasi[]>([]);
  const [kode, setKode] = useState('');
  const [namaKlasifikasi, setNamaKlasifikasi] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const [gudepList, setGudepList] = useState<MasterGudep[]>([]);
  const [nomorGudep, setNomorGudep] = useState('');
  const [namaPangkalan, setNamaPangkalan] = useState('');
  const [jenjang, setJenjang] = useState<MasterGudep['jenjang']>('SMP/MTs');
  const [alamatGudep, setAlamatGudep] = useState('');

  const [saving, setSaving] = useState(false);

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
      console.error('Gagal memuat master data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddKlasifikasi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kode.trim() || !namaKlasifikasi.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'master_klasifikasi'), {
        kode: kode.trim(),
        nama: namaKlasifikasi.trim(),
        keterangan: keterangan.trim(),
      });
      setKode('');
      setNamaKlasifikasi('');
      setKeterangan('');
      await loadData();
    } catch (err) {
      console.error('Gagal menambah klasifikasi:', err);
      alert('Gagal menyimpan klasifikasi.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddGudep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomorGudep.trim() || !namaPangkalan.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'master_gudep'), {
        nomor_gudep: nomorGudep.trim(),
        nama_pangkalan: namaPangkalan.trim(),
        jenjang,
        alamat: alamatGudep.trim(),
      });
      setNomorGudep('');
      setNamaPangkalan('');
      setAlamatGudep('');
      await loadData();
    } catch (err) {
      console.error('Gagal menambah gudep:', err);
      alert('Gagal menyimpan data gudep.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (col: 'master_klasifikasi' | 'master_gudep', id?: string) => {
    if (!id || !confirm('Yakin ingin menghapus data ini?')) return;
    try {
      await deleteDoc(doc(db, col, id));
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus data:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Master Klasifikasi &amp; Gudep</h1>
        <p className="text-sm text-slate-500 mt-1">
          Kelola kode klasifikasi persuratan dan daftar pangkalan Gugus Depan se-Kwarran Cigandamekar.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('klasifikasi')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'klasifikasi'
              ? 'border-amber-900 text-amber-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FolderKanban className="w-4 h-4" />
          Klasifikasi Surat ({klasifikasiList.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('gudep')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'gudep'
              ? 'border-amber-900 text-amber-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Data Gudep ({gudepList.length})
        </button>
      </div>

      {tab === 'klasifikasi' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddKlasifikasi}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
          >
            <h2 className="text-sm font-semibold text-slate-900">Tambah Klasifikasi</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Kode *</label>
              <input
                type="text"
                required
                placeholder="mis. 09.18-A"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-900/20 focus:border-amber-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nama Klasifikasi *</label>
              <input
                type="text"
                required
                placeholder="mis. Undangan / Kegiatan"
                value={namaKlasifikasi}
                onChange={(e) => setNamaKlasifikasi(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-900/20 focus:border-amber-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Keterangan</label>
              <input
                type="text"
                placeholder="Opsional"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-900/20 focus:border-amber-900"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Simpan Klasifikasi
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            {loading ? (
              <div className="p-8 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
              </div>
            ) : klasifikasiList.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                Belum ada data klasifikasi. Silakan tambahkan di form sebelah kiri.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Kode</th>
                      <th className="px-4 py-3">Nama</th>
                      <th className="px-4 py-3">Keterangan</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {klasifikasiList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">{item.kode}</td>
                        <td className="px-4 py-3 text-slate-700">{item.nama}</td>
                        <td className="px-4 py-3 text-slate-500">{item.keterangan || '-'}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('master_klasifikasi', item.id)}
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
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddGudep}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit"
          >
            <h2 className="text-sm font-semibold text-slate-900">Tambah Pangkalan / Gudep</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nomor Gudep *</label>
              <input
                type="text"
                required
                placeholder="mis. 32.045 / 32.046"
                value={nomorGudep}
                onChange={(e) => setNomorGudep(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-900/20 focus:border-amber-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nama Pangkalan *</label>
              <input
                type="text"
                required
                placeholder="mis. MTsN 10 Kuningan"
                value={namaPangkalan}
                onChange={(e) => setNamaPangkalan(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-900/20 focus:border-amber-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Jenjang</label>
              <select
                value={jenjang}
                onChange={(e) => setJenjang(e.target.value as MasterGudep['jenjang'])}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-900/20 focus:border-amber-900"
              >
                <option value="SD/MI">SD/MI</option>
                <option value="SMP/MTs">SMP/MTs</option>
                <option value="SMA/MA/SMK">SMA/MA/SMK</option>
                <option value="PT/Saka">PT/Saka</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Alamat / Desa</label>
              <input
                type="text"
                placeholder="Opsional"
                value={alamatGudep}
                onChange={(e) => setAlamatGudep(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-900/20 focus:border-amber-900"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Simpan Gudep
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            {loading ? (
              <div className="p-8 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
              </div>
            ) : gudepList.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                Belum ada data Gudep. Silakan tambahkan di form sebelah kiri.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">No. Gudep</th>
                      <th className="px-4 py-3">Pangkalan</th>
                      <th className="px-4 py-3">Jenjang</th>
                      <th className="px-4 py-3">Alamat</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {gudepList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">{item.nomor_gudep}</td>
                        <td className="px-4 py-3 text-slate-700">{item.nama_pangkalan}</td>
                        <td className="px-4 py-3 text-slate-600">{item.jenjang}</td>
                        <td className="px-4 py-3 text-slate-500">{item.alamat || '-'}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('master_gudep', item.id)}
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
      )}
    </div>
  );
}