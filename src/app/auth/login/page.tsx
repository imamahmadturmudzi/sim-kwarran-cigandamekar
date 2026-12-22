// src/app/auth/login/page.tsx
'use client';

import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { DEFAULT_PENGATURAN } from '@/lib/constants';
import { KeyRound, Loader2, LogOut } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'google' | 'code'>('google');
  const [accessCode, setAccessCode] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);

      // Cek apakah perangkat ini sudah pernah verifikasi kode akses
      const verified = localStorage.getItem('sikwacimekar_verified');
      if (verified === 'true') {
        router.push('/dashboard');
      } else {
        setStep('code');
      }
    } catch (err) {
      console.error('Login Google gagal:', err);
      setError('Gagal masuk dengan Google. Pastikan pop-up tidak diblokir dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'pengaturan', 'umum'));
      const validCode = snap.exists()
        ? (snap.data().access_code as string) || DEFAULT_PENGATURAN.access_code
        : DEFAULT_PENGATURAN.access_code;

      if (accessCode.trim() === validCode.trim()) {
        localStorage.setItem('sikwacimekar_verified', 'true');
        router.push('/dashboard');
      } else {
        setError('Kode akses salah. Silakan hubungi pengurus Kwarran Cigandamekar.');
      }
    } catch (err) {
      console.error('Gagal memverifikasi kode akses:', err);
      setError('Terjadi kesalahan saat memeriksa kode akses. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    await signOut(auth);
    localStorage.removeItem('sikwacimekar_verified');
    setAccessCode('');
    setError('');
    setStep('google');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-950 via-amber-900 to-orange-700 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border-t-4 border-orange-500 p-8 text-center">
        <div className="flex flex-col items-center mb-8">
          <img
            src="/icon-192.png"
            alt="Logo SIKWACIMEKAR"
            className="w-16 h-16 rounded-2xl object-contain mb-4 shadow-sm bg-white p-1 border border-slate-200"
          />
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            SIKWACIMEKAR
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Sistem Administrasi Persuratan &amp; Arsip SK
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 text-left">
            {error}
          </div>
        )}

        {step === 'google' ? (
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 px-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-3 shadow-sm disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
                Memproses...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Masuk dengan Akun Google
              </>
            )}
          </button>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Masukkan Kode Akses Khusus
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="••••••••"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-900 to-orange-600 hover:from-amber-950 hover:to-orange-700 text-white text-sm font-medium rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Verifikasi &amp; Masuk Dashboard
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="w-full py-2 text-xs font-medium text-slate-500 hover:text-red-600 flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Ganti Akun Google
            </button>
          </form>
        )}

        <p className="text-xs text-slate-400 mt-6">
          Gunakan akun Google &amp; kode akses pengurus Kwarran Cigandamekar
        </p>
      </div>
    </div>
  );
}