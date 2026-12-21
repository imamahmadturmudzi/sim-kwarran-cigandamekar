// src/lib/drive.ts
export interface DriveUploadResult {
  success: boolean;
  url?: string;
  fileId?: string;
  error?: string;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      // Ambil bagian setelah "data:...;base64,"
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadFileToDrive(
  file: File,
  subfolder: 'surat_masuk' | 'surat_keluar' | 'sk' = 'surat_masuk'
): Promise<DriveUploadResult> {
  const endpoint = process.env.NEXT_PUBLIC_DRIVE_UPLOAD_URL;
  if (!endpoint) {
    return {
      success: false,
      error: 'NEXT_PUBLIC_DRIVE_UPLOAD_URL belum diatur di environment variables.',
    };
  }

  try {
    const base64Data = await fileToBase64(file);
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        // Gunakan text/plain agar browser tidak terkena preflight CORS di Apps Script
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        filename: `${Date.now()}_${file.name}`,
        mimeType: file.type || 'application/octet-stream',
        base64Data,
        subfolder,
      }),
    });

    const data = await response.json();
    return data as DriveUploadResult;
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal mengunggah file ke Google Drive.',
    };
  }
}