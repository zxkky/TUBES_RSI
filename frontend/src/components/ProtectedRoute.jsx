import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { getDefaultRouteForUser, useAuth } from '../context/AuthContext';

export function ForbiddenPage({ message }) {
  const { user } = useAuth();
  const homePath = user ? getDefaultRouteForUser(user) : '/login';

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ textAlign: 'center', maxWidth: 440 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: '#FEF2F2',
            color: '#DC2626',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 14px'
          }}
        >
          <ShieldAlert size={28} />
        </div>
        <div className="pill pill-red" style={{ marginBottom: 8 }}>403 • AKSES DITOLAK</div>
        <h2 style={{ margin: '6px 0 8px' }}>Anda Tidak Memiliki Izin</h2>
        <p className="muted" style={{ marginBottom: 20 }}>
          {message ||
            'Halaman ini hanya tersedia untuk peran atau divisi tertentu di sistem MESGo.'}
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link to={homePath} className="btn btn-primary">
            Kembali ke Beranda Saya
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ProtectedRoute({ roles = [], divisions = [], children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-shell">
        <div className="muted" style={{ fontWeight: 600 }}>Memeriksa sesi akun...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return (
      <ForbiddenPage
        message={`Akun Anda (${user.role}) tidak diizinkan membuka halaman ini.`}
      />
    );
  }

  if (user.role === 'internal' && divisions.length > 0 && !divisions.includes(user.division)) {
    return (
      <ForbiddenPage
        message={`Halaman ini khusus divisi ${divisions.join(', ')}. Divisi Anda saat ini: ${user.division || '-'}.`}
      />
    );
  }

  return children;
}
