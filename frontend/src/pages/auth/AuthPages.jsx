import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { getDefaultRouteForUser, useAuth } from '../../context/AuthContext';
import { MesgoBrand } from '../../layouts/Shells';
import { api } from '../../services/api';

const DEV_QUICK_ACCOUNTS = [
  { label: 'Pembeli (Ayu)', email: 'ayu.pratiwi@mesgo.id' },
  { label: 'Penjual (MESGo)', email: 'seller@mesgo.id' },
  { label: 'Internal CS (Dina)', email: 'internal@mesgo.id' },
  { label: 'Internal Marketing', email: 'marketing@mesgo.id' },
  { label: 'Internal Gudang', email: 'gudang@mesgo.id' },
  { label: 'Internal Keuangan', email: 'keuangan@mesgo.id' },
  { label: 'Kurir (Budi)', email: 'kurir@mesgo.id' }
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const target = getDefaultRouteForUser(user);
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      const from = location.state?.from;
      const defaultRoute = getDefaultRouteForUser(loggedIn);
      if (loggedIn.role === 'pembeli' && from && !from.startsWith('/login')) {
        navigate(from, { replace: true });
      } else {
        navigate(defaultRoute, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Gagal masuk.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevLogin = async (demoEmail) => {
    setError('');
    setSubmitting(true);
    try {
      const loggedIn = await login(demoEmail, 'password123');
      navigate(getDefaultRouteForUser(loggedIn), { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk akun demo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <MesgoBrand to="/" standalone />
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: '10px 0 4px' }}>Masuk ke Akun Anda</h2>
          <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
            Gunakan email dan password terdaftar untuk melanjutkan.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              borderRadius: 10,
              padding: '10px 12px',
              fontSize: 13,
              marginBottom: 14
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Email
            </label>
            <input
              type="email"
              className="input-soft"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Password</label>
              <Link to="/lupa-password" style={{ fontSize: 12.5, color: '#2563EB', fontWeight: 600 }}>
                Lupa password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                className="input-soft"
                style={{ paddingRight: 42 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password"
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer'
                }}
              >
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13.5, marginTop: 18, marginBottom: 0 }}>
          Belum punya akun pembeli?{' '}
          <Link to="/register" style={{ color: '#2563EB', fontWeight: 700 }}>
            Daftar Sekarang
          </Link>
        </p>

        {import.meta.env.DEV && (
          <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px dashed #E2E8F0' }}>
            <div className="muted" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 8 }}>
              DEV QUICK LOGIN (Hanya Mode Development)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {DEV_QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDevLogin(acc.email)}
                  className="btn btn-outline btn-sm"
                  style={{ fontSize: 11.5, padding: '4px 9px' }}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={getDefaultRouteForUser(user)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal mendaftar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <MesgoBrand to="/" standalone />
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: '10px 0 4px' }}>Daftar Akun Pembeli</h2>
          <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
            Buat akun untuk mulai berbelanja di ekosistem MESGo.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              borderRadius: 10,
              padding: '10px 12px',
              fontSize: 13,
              marginBottom: 14
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
              Nama Lengkap
            </label>
            <input
              type="text"
              className="input-soft"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap Anda"
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
              Email
            </label>
            <input
              type="email"
              className="input-soft"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@example.com"
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
              Nomor WhatsApp / HP
            </label>
            <input
              type="tel"
              className="input-soft"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+62 812-xxxx-xxxx"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
              Password (minimal 8 karakter)
            </label>
            <input
              type="password"
              className="input-soft"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 5 }}>
              Ulangi Password
            </label>
            <input
              type="password"
              className="input-soft"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password"
              minLength={8}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Mendaftarkan...' : 'Buat Akun'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13.5, marginTop: 16, marginBottom: 0 }}>
          Sudah punya akun?{' '}
          <Link to="/login" style={{ color: '#2563EB', fontWeight: 700 }}>
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await api.forgotPassword({ email: email.trim() });
      setMsg(res.message);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    try {
      const res = await api.resetPassword({ token: token.trim(), password });
      setMsg(res.message);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <MesgoBrand to="/" standalone />
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#EFF6FF',
              color: '#2563EB',
              display: 'grid',
              placeItems: 'center',
              margin: '14px auto 8px'
            }}
          >
            <KeyRound size={22} />
          </div>
          <h2 style={{ fontSize: 19, fontWeight: 800, margin: '0 0 4px' }}>Reset Password</h2>
          <p className="muted" style={{ fontSize: 13 }}>
            {step === 1
              ? 'Masukkan email akun untuk membuat token reset sementara.'
              : 'Masukkan token reset dari log server dan buat password baru.'}
          </p>
        </div>

        {msg && (
          <div
            style={{
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#065F46',
              borderRadius: 10,
              padding: '10px 12px',
              fontSize: 13,
              marginBottom: 14
            }}
          >
            {msg}
          </div>
        )}
        {error && (
          <div
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#B91C1C',
              borderRadius: 10,
              padding: '10px 12px',
              fontSize: 13,
              marginBottom: 14
            }}
          >
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestToken} style={{ display: 'grid', gap: 12 }}>
            <input
              type="email"
              className="input-soft"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@example.com"
              required
            />
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Memproses...' : 'Kirim Token Reset'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-full btn-sm"
              onClick={() => setStep(2)}
            >
              Sudah punya token reset?
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} style={{ display: 'grid', gap: 12 }}>
            <input
              type="text"
              className="input-soft"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Tempel token reset di sini"
              required
            />
            <input
              type="password"
              className="input-soft"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password baru (min. 8 karakter)"
              minLength={8}
              required
            />
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', fontSize: 13, marginTop: 16, marginBottom: 0 }}>
          <Link to="/login" style={{ color: '#2563EB', fontWeight: 600 }}>
            Kembali ke halaman Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
