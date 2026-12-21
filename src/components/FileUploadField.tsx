// src/components/FileUploadField.tsx
'use client';

import { useState } from 'react';
import { uploadFileToDrive } from '@/lib/drive';
import { ExternalLink, Loader2, Paperclip, Trash2, Upload } from 'lucide-react';

interface FileUploadFieldProps {
  subfolder: 'surat_masuk' | 'surat_keluar' | 'sk';
  value?: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function FileUploadField({
  subfolder,
  value,
  onChange,
  label = 'Lampiran Bukti (PDF / Gambar)',
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file maksimal 10 MB.');
      e.target.value = '';
      return;
    }

    setError('');
    setUploading(true);
    try {
      const res = await uploadFileToDrive(file, subfolder);
      if (res.success && res.url) {
        onChange(res.url);
      } else {
        setError(res.error || 'Gagal mengunggah file ke Drive.');
      }
    } catch {
      setError('Terjadi kesalahan saat mengunggah file.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-600">{label}</label>

      {value ? (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Paperclip className="w-4 h-4 text-emerald-700 shrink-0" />
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-800 font-medium hover:underline truncate flex items-center gap-1"
            >
              Berkas terunggah (Lihat di Drive)
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-1 text-red-600 hover:bg-red-100 rounded"
            title="Hapus tautan berkas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-amber-900" />
              Mengunggah ke Google Drive...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 text-amber-900" />
              Pilih File (PDF, JPG, PNG — maks. 10 MB)
            </>
          )}
          <input
            type="file"
            accept=".pdf,image/*"
            disabled={uploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}