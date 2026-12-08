import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { api } from '../../services/api';

export function LoginPage({ onAuth, showToast }) {
  const nav = useNavigate();
  const [email, setEmail] = useState('ayu.pratiwi@example.com');
  const [password, setPassword] = useState('password123');
  const [err, setErr] = useState('');

  async function doLogin(loginEmail, loginPw = password) {
    setErr('');
    try {
      const { user } = await api.login({ email: loginEmail, password: loginPw });
      onAuth(user);
      showToast(`Selamat datang, ${user.name}!`);
      if (user.role === 'penjual') nav('/seller');
      else if (user.role === 'internal') nav('/internal');
      else if (user.role === 'kurir') nav('/courier');
      else nav('/home');
    } catch (ex) {
      setErr(ex.message);
    }
  }

  return (
    <div className="auth-page">
      <form
        className="auth-card"
        onSubmit={(e) => {
          e.preventDefault();
          doLogin(email, password);
        }}
      >
        <div className="auth-brand">
          <div className="brand-icon"><ShoppingBag size={17} /></div>
          <span>MESGo</span>
        </div>
        <h1 className="auth-title">Masuk</h1>
        <p className="auth-sub">Selamat datang kembali di MESGo</p>

        {err && <div className="pill pill-red" style={{ marginBottom: 14, width: '100%', justifyContent: 'center' }}>{err}</div>}

        <div className="form-group">
          <label>Alamat email</label>
          <input className="form-control" type="email" placeholder="nama@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Kata sandi</label>
          <input className="form-control" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, fontSize: 13 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
            <input type="checkbox" defaultChecked /> Ingat saya
          </label>
          <Link to="/forgot-password" style={{ color: 'var(--blue)', fontWeight: 600 }}>Lupa kata sandi?</Link>
        </div>

        <button className="btn btn-primary btn-full btn-lg" type="submit">Masuk</button>

        <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textAlign: 'center', marginBottom: 8 }}>MASUK CEPAT BERDASARKAN PERAN</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {[
              { label: 'Pembeli', em: 'ayu.pratiwi@example.com' },
              { label: 'Penjual', em: 'seller@mesgo.id' },
              { label: 'Internal', em: 'dina.sari@mesgo.id' },
              { label: 'Kurir', em: 'kurir.sicepat@mesgo.id' }
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                className="btn btn-sm"
                style={{ fontSize: 11, padding: '6px 4px' }}
                onClick={() => {
                  setEmail(q.em);
                  doLogin(q.em, 'password123');
                }}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        <p className="auth-footer">Belum punya akun? <Link to="/register">Daftar sekarang</Link></p>
      </form>
    </div>
  );
}

export function RegisterPage({ onAuth, showToast }) {
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (confirmPw && password !== confirmPw) {
      return setErr('Konfirmasi kata sandi tidak cocok.');
    }
    try {
      const { user } = await api.register({ name, email, password });
      onAuth(user);
      showToast('Akun berhasil dibuat!');
      nav('/home');
    } catch (ex) {
      setErr(ex.message);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">
          <div className="brand-icon"><ShoppingBag size={17} /></div>
          <span>MESGo</span>
        </div>
        <h1 className="auth-title">Buat akun baru</h1>
        <p className="auth-sub">Belanja lebih mudah, mulai dari sini.</p>

        {err && <div className="pill pill-red" style={{ marginBottom: 14, width: '100%', justifyContent: 'center' }}>{err}</div>}

        <div className="form-group">
          <label>Nama lengkap</label>
          <input className="form-control" placeholder="Masukkan nama lengkap" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Alamat email</label>
          <input className="form-control" type="email" placeholder="nama@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Kata sandi</label>
          <input className="form-control" type="password" placeholder="Minimal 8 karakter" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Konfirmasi kata sandi</label>
          <input className="form-control" type="password" placeholder="Ulangi kata sandi" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} required />
        </div>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>Gunakan kombinasi huruf dan angka untuk kata sandi.</p>

        <label style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--muted)', marginBottom: 18 }}>
          <input type="checkbox" required defaultChecked />
          <span>Saya menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi MESGo.</span>
        </label>

        <button className="btn btn-primary btn-full btn-lg" type="submit">Daftar sekarang</button>
        <p className="auth-footer">Sudah punya akun? <Link to="/login">Masuk</Link></p>
      </form>
    </div>
  );
}

export function ForgotPasswordPage({ showToast }) {
  const nav = useNavigate();
  const [email, setEmail] = useState('ayu.pratiwi@example.com');
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-icon"><ShoppingBag size={17} /></div>
          <span>MESGo</span>
        </div>
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <span className="pill">01 Email → 02 Tautan → 03 Sandi baru</span>
        </div>
        <h1 className="auth-title">Lupa kata sandi?</h1>
        <p className="auth-sub">Tenang, saya bantu kamu kembali masuk ke akunmu.</p>
        <div className="form-group">
          <label>Alamat email akun</label>
          <input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button
          className="btn btn-primary btn-full btn-lg"
          onClick={() => {
            showToast(`Tautan pemulihan dikirim ke ${email}`);
            nav('/reset-password');
          }}
        >
          Kirim tautan pemulihan
        </button>
        <p className="auth-footer"><Link to="/login">← Kembali ke halaman masuk</Link></p>
      </div>
    </div>
  );
}

export function ResetPasswordPage({ showToast }) {
  const nav = useNavigate();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  return (
    <div className="auth-page">
      <form
        className="auth-card"
        onSubmit={async (e) => {
          e.preventDefault();
          if (pw !== pw2) return showToast('Konfirmasi kata sandi tidak cocok');
          await api.resetPassword({ password: pw });
          showToast('Kata sandi baru berhasil disimpan!');
          nav('/login');
        }}
      >
        <div className="auth-brand">
          <div className="brand-icon"><ShoppingBag size={17} /></div>
          <span>MESGo</span>
        </div>
        <h1 className="auth-title">Atur ulang kata sandi</h1>
        <p className="auth-sub">Buat kata sandi baru minimal 8 karakter dengan kombinasi huruf dan angka.</p>
        <div className="form-group">
          <label>Kata sandi baru</label>
          <input className="form-control" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Konfirmasi kata sandi baru</label>
          <input className="form-control" type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
        </div>
        <button className="btn btn-primary btn-full btn-lg" type="submit">Simpan kata sandi baru</button>
      </form>
    </div>
  );
}
