import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Warehouse, Lock, Mail, LogIn, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { authApi } from '../api/authApi';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('E-posta ve şifre gereklidir');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      setAuth(res.accessToken, res.refreshToken, res.user);
      toast.success(`Hoş geldiniz, ${res.user.fullName}`);
      navigate('/', { replace: true });
    } catch (err: any) {
      const message = err?.response?.data?.errors?.[0] || 'Giriş başarısız. Bilgilerinizi kontrol edin.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-blue-800 px-6">
      <div className="mb-8 flex flex-col items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg">
          <Warehouse className="h-9 w-9 text-blue-700" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-white">ERP Depo</h1>
        <p className="mt-1 text-sm text-blue-200">Depo yönetim sistemi</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <div>
          <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 focus-within:ring-2 focus-within:ring-white/30">
            <Mail className="h-5 w-5 text-blue-200" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta adresi"
              autoComplete="email"
              className="flex-1 border-0 bg-transparent text-base text-white outline-none placeholder:text-blue-300"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 focus-within:ring-2 focus-within:ring-white/30">
            <Lock className="h-5 w-5 text-blue-200" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifre"
              autoComplete="current-password"
              className="flex-1 border-0 bg-transparent text-base text-white outline-none placeholder:text-blue-300"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-blue-200" />
              ) : (
                <Eye className="h-5 w-5 text-blue-200" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-4 text-base font-bold text-blue-800 active:bg-blue-50 disabled:opacity-60"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-300 border-t-blue-700" />
          ) : (
            <>
              <LogIn className="h-5 w-5" />
              Giriş Yap
            </>
          )}
        </button>
      </form>
    </div>
  );
}
