// src/app/dashboard/surat-masuk/page.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { formatTanggalIndo, getTodayWIB } from '@/lib/date';
import { DEFAULT_PENGATURAN, PILIHAN_PERIHAL, SIFAT_SURAT } from '@/lib/constants';
import type { MasterKlasifikasi, SuratMasuk } from '@/types/kwarran';
import FileUploadField from '@/components/FileUploadField';
import { ExternalLink, Loader2, Pencil, Plus, Printer, Search, Trash2, X } from 'lucide-react';

const EMPTY_FORM = {
  nomor_agenda: '',
  nomor_surat: '',
  tanggal_surat: getTodayWIB(),
  tanggal_terima: getTodayWIB(),
  asal_surat: '',
  gudep: '',
  perihal: 'Undangan',
  deskripsi: '',
  klasifikasi: '',
  sifat: 'biasa',
  tindak_lanjut: '',
  file_url: '',
};

type SuratMasukExt = SuratMasuk & {
  deskripsi?: string;
  sifat?: string;
};

export default function SuratMasukPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<SuratMasukExt[]>([]);
  const [klasifikasiList, setKlasifikasiList] = useState<MasterKlasifikasi[]>([]);
  const [pengaturan, setPengaturan] = useState(DEFAULT_PENGATURAN);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [printItem, setPrintItem] = useState<SuratMasukExt | null>(null);

  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = async () => {
    setLoading(true);
    try {
      const [smSnap, klasSnap, settingSnap] = await Promise.all([
        getDocs(query(collection(db, 'surat_masuk'), orderBy('created_at', 'desc'))),
        getDocs(query(collection(db, 'master_klasifikasi'), orderBy('kode', 'asc'))),
        getDoc(doc(db, 'pengaturan', 'umum')),
      ]);
      setItems(smSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SuratMasukExt)));
      setKlasifikasiList(
        klasSnap.docs.map((d) => ({ id: d.id, ...d.data() } as MasterKlasifikasi))
      );
      if (settingSnap.exists()) {
        setPengaturan({ ...DEFAULT_PENGATURAN, ...settingSnap.data() });
      }
    } catch (err) {
      console.error('Gagal memuat surat masuk:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const generateNextAgenda = () => {
    const maxNum = items.reduce((max, item) => {
      const num = parseInt(item.nomor_agenda, 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 0);
    return String(maxNum + 1).padStart(3, '0');
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      nomor_agenda: generateNextAgenda(),
      tanggal_surat: getTodayWIB(),
      tanggal_terima: getTodayWIB(),
    });
    setShowForm(true);
  };

  const openEditForm = (item: SuratMasukExt) => {
    setEditingId(item.id || null);
    setForm({
      nomor_agenda: item.nomor_agenda || '',
      nomor_surat: item.nomor_surat || '',
      tanggal_surat: item.tanggal_surat || getTodayWIB(),
      tanggal_terima: item.tanggal_terima || getTodayWIB(),
      asal_surat: item.asal_surat || '',
      gudep: item.gudep || '',
      perihal: item.perihal || 'Undangan',
      deskripsi: item.deskripsi || '',
      klasifikasi: item.klasifikasi || '',
      sifat: item.sifat || 'biasa',
      tindak_lanjut: item.tindak_lanjut || '',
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
        await updateDoc(doc(db, 'surat_masuk', editingId), { ...form });
      } else {
        await addDoc(collection(db, 'surat_masuk'), {
          ...form,
          created_at: Date.now(),
          created_by: user?.email || 'unknown',
        });
      }
      closeForm();
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan surat masuk:', err);
      alert('Gagal menyimpan surat masuk.');
    } finally {
      setSaving(false);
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

  const handlePrintDisposisi = (item: SuratMasukExt) => {
    setPrintItem(item);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.nomor_surat.toLowerCase().includes(q) ||
      item.asal_surat.toLowerCase().includes(q) ||
      item.perihal.toLowerCase().includes(q) ||
      (item.deskripsi || '').toLowerCase().includes(q) ||
      item.nomor_agenda.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="space-y-6 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Surat Masuk</h1>
            <p className="text-sm text-slate-500 mt-1">
              Buku agenda, edit data, dan cetak lembar disposisi Kwarran Cigandamekar.
            </p>
          </div>
          <button
            type="button"
            onClick={showForm ? closeForm : openCreateForm}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-amber-900 to-orange-600 text-white hover:from-amber-950 hover:to-orange-700 shadow-sm transition-colors"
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
            <h2 className="text-sm font-semibold text-slate-900">
              {editingId ? 'Edit Data Surat Masuk' : 'Form Pencatatan Surat Masuk'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  No. Agenda * (Otomatis)
                </label>
                <input
                  type="text"
                  required
                  value={form.nomor_agenda}
                  onChange={(e) => setForm({ ...form, nomor_agenda: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nomor Surat *
                </label>
                <input
                  type="text"
                  required
                  value={form.nomor_surat}
                  onChange={(e) => setForm({ ...form, nomor_surat: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Klasifikasi *
                </label>
                <input
                  list="klasifikasi-options"
                  required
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
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tanggal Surat *
                </label>
                <input
                  type="date"
                  required
                  value={form.tanggal_surat}
                  onChange={(e) => setForm({ ...form, tanggal_surat: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tanggal Terima *
                </label>
                <input
                  type="date"
                  required
                  value={form.tanggal_terima}
                  onChange={(e) => setForm({ ...form, tanggal_terima: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Sifat Surat
                </label>
                <select
                  value={form.sifat}
                  onChange={(e) => setForm({ ...form, sifat: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {SIFAT_SURAT.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Asal Surat *
                </label>
                <input
                  type="text"
                  required
                  value={form.asal_surat}
                  onChange={(e) => setForm({ ...form, asal_surat: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Gudep (Opsional)
                </label>
                <input
                  type="text"
                  value={form.gudep}
                  onChange={(e) => setForm({ ...form, gudep: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">Perihal *</label>
                <select
                  required
                  value={form.perihal}
                  onChange={(e) => setForm({ ...form, perihal: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {PILIHAN_PERIHAL.map((pilihan) => (
                    <option key={pilihan} value={pilihan}>
                      {pilihan}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Deskripsi Surat (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Keterangan tambahan mengenai isi surat"
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tindak Lanjut / Disposisi
                </label>
                <input
                  type="text"
                  value={form.tindak_lanjut}
                  onChange={(e) => setForm({ ...form, tindak_lanjut: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <FileUploadField
                  subfolder="surat_masuk"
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Surat Masuk'}
              </button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari no. agenda, nomor surat, asal, perihal, atau deskripsi..."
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
              Belum ada data surat masuk yang cocok.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Agenda</th>
                    <th className="px-4 py-3">No. Surat / Tgl</th>
                    <th className="px-4 py-3">Asal &amp; Deskripsi</th>
                    <th className="px-4 py-3">Perihal</th>
                    <th className="px-4 py-3">Sifat</th>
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
                        {item.deskripsi && (
                          <p className="text-xs text-slate-500">{item.deskripsi}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700">
                        {item.perihal}
                      </td>
                      <td className="px-4 py-3 capitalize text-xs text-slate-600">
                        {item.sifat || 'biasa'}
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
                          onClick={() => handlePrintDisposisi(item)}
                          className="p-1.5 text-amber-900 hover:bg-amber-50 rounded-lg mr-1"
                          title="Cetak Lembar Disposisi"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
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

      {/* Template Cetak Disposisi Dinamis */}
      {printItem && (
        <div className="hidden print:block text-black bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b-4 border-double border-black pb-3 mb-5">
            <img
              src="/logo-kitri.png"
              alt="Logo Kitri"
              className="w-20 h-20 object-contain shrink-0"
            />
            <div className="text-center flex-1">
              <p className="text-sm font-bold uppercase tracking-wide">GERAKAN PRAMUKA</p>
              <h1 className="text-xl font-extrabold uppercase leading-tight">
                {pengaturan.nama_kwarran}
              </h1>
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

          <h2 className="text-center text-base font-bold underline mb-5">LEMBAR DISPOSISI</h2>

          <table className="w-full border-collapse border border-black text-sm">
            <tbody>
              <tr>
                <td className="border border-black p-2 w-1/3 font-semibold">Surat Dari</td>
                <td className="border border-black p-2 w-2/3">
                  {printItem.asal_surat}
                  {printItem.gudep ? ` (Gudep: ${printItem.gudep})` : ''}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-semibold">Nomor Surat</td>
                <td className="border border-black p-2">{printItem.nomor_surat}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-semibold">Tanggal Surat / Sifat</td>
                <td className="border border-black p-2 capitalize">
                  {formatTanggalIndo(printItem.tanggal_surat)} &bull; {printItem.sifat || 'biasa'}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-semibold">
                  Tanggal Diterima / No. Agenda
                </td>
                <td className="border border-black p-2">
                  {formatTanggalIndo(printItem.tanggal_terima)} &bull; Agenda No.{' '}
                  <strong>{printItem.nomor_agenda}</strong>
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-semibold">Perihal</td>
                <td className="border border-black p-2">{printItem.perihal}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-semibold align-top">
                  Deskripsi / Catatan
                </td>
                <td className="border border-black p-2 min-h-[60px]">
                  {printItem.deskripsi || '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-semibold align-top">Isi Disposisi</td>
                <td className="border border-black p-2 h-28 align-top">
                  {printItem.tindak_lanjut || ''}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-8 flex justify-end text-sm">
            <div className="text-center w-64">
              <p>
                {pengaturan.tempat_surat}, {formatTanggalIndo(getTodayWIB())}
              </p>
              <p className="font-semibold mt-1">Ketua Kwarran Cigandamekar</p>
              <div className="h-16" />
              <p className="font-bold underline">{pengaturan.ketua_nama}</p>
              {pengaturan.ketua_nta && <p className="text-xs">NTA. {pengaturan.ketua_nta}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}