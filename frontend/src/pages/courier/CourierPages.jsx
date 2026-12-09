import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Navigation, PackageCheck, Truck, Upload } from 'lucide-react';
import { WorkspaceLayout } from '../../layouts/Shells';
import { api, formatDateTime } from '../../services/api';

export function CourierDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [codes, setCodes] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getOrders();
      setOrders(res.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handlePickup = async (orderId) => {
    const code = (codes[orderId] || '').trim();
    if (!code) {
      setError('Masukkan kode OTP gudang atau nomor resi terlebih dahulu.');
      return;
    }
    setMsg('');
    setError('');
    try {
      await api.pickupOrder(orderId, code);
      setMsg(`Pickup pesanan ${orderId} terverifikasi! Status sekarang: Dalam Pengiriman.`);
      loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  const pickupOrders = orders.filter((o) => o.status === 'Menunggu Pickup');
  const activeDeliveries = orders.filter((o) => o.status === 'Dalam Pengiriman');

  return (
    <WorkspaceLayout
      title="Tugas Pengiriman Kurir"
      subtitle="Daftar paket yang ditugaskan khusus ke akun Anda. Verifikasi pickup per order menggunakan resi/OTP."
      pickupCount={pickupOrders.length}
      actions={
        <Link to="/courier/rute" className="btn btn-primary btn-sm">
          <MapPin size={14} /> Buka Rute &amp; Upload POD ({activeDeliveries.length})
        </Link>
      }
    >
      {msg && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}
      {error && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 22 }}>
        <div className="card" style={{ padding: 18 }}>
          <div className="muted" style={{ fontSize: 12.5 }}>Menunggu Pickup Gudang</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{pickupOrders.length} paket</div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className="muted" style={{ fontSize: 12.5 }}>Sedang Dalam Pengiriman</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{activeDeliveries.length} paket</div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className="muted" style={{ fontSize: 12.5 }}>Selesai Terkirim</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
            {orders.filter((o) => o.status === 'Selesai').length} paket
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat tugas kurir...</div>
      ) : (
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>
              1. Antrean Pickup di Gudang ({pickupOrders.length})
            </h3>
            {pickupOrders.length === 0 ? (
              <div className="muted">Tidak ada paket menunggu pickup untuk Anda.</div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {pickupOrders.map((ord) => (
                  <div key={ord.id} style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 14 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                      <div>
                        <strong>{ord.id}</strong> • Resi: <strong>{ord.trackingNumber || '-'}</strong>
                        <div className="muted" style={{ fontSize: 12.5 }}>
                          Tujuan: {ord.address?.recipient} — {ord.address?.city}
                        </div>
                      </div>
                      <span className="pill pill-amber">Menunggu Pickup</span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <input
                        className="input-soft"
                        style={{ flex: 1, minWidth: 220, height: 38 }}
                        placeholder="Masukkan OTP Gudang atau Nomor Resi (cth: MSX-...)"
                        value={codes[ord.id] || ''}
                        onChange={(e) => setCodes({ ...codes, [ord.id]: e.target.value })}
                      />
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handlePickup(ord.id)}>
                        <Truck size={14} /> Verifikasi &amp; Pickup
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>
              2. Sedang Dalam Pengiriman ({activeDeliveries.length})
            </h3>
            {activeDeliveries.length === 0 ? (
              <div className="muted">Belum ada paket dalam pengantaran aktif.</div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {activeDeliveries.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 12,
                      padding: 14,
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10
                    }}
                  >
                    <div>
                      <strong>{ord.id}</strong> ({ord.trackingNumber})
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        {ord.address?.recipient} ({ord.address?.phone}) — {ord.address?.address}, {ord.address?.city}
                      </div>
                    </div>
                    <Link to={`/courier/rute?orderId=${ord.id}`} className="btn btn-primary btn-sm">
                      <PackageCheck size={14} /> Upload POD &amp; Selesaikan
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}

export function CourierRoutePage() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [gps, setGps] = useState('-6.2246, 106.8097');
  const [note, setNote] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadDeliveries = async () => {
    const res = await api.getOrders({ status: 'Dalam Pengiriman' });
    const list = res.orders || [];
    setOrders(list);
    const paramId = searchParams.get('orderId');
    const chosen = list.find((o) => o.id === paramId) || list[0];
    if (chosen) {
      setSelectedId(chosen.id);
      setReceiverName(chosen.address?.recipient || '');
    }
  };

  useEffect(() => {
    loadDeliveries();
  }, []);

  const activeOrder = orders.find((o) => o.id === selectedId) || orders[0] || null;
  const pickupOrdersCount = 0;

  const handleGetGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      },
      () => {
        setGps('-6.2615, 106.8106');
      }
    );
  };

  const handleSubmitPod = async (e) => {
    e.preventDefault();
    if (!activeOrder) return;
    if (!photoFile) {
      setError('Foto Proof of Delivery wajib diunggah.');
      return;
    }

    setError('');
    setMsg('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('receiverName', receiverName.trim());
      fd.append('gps', gps.trim());
      fd.append('note', note.trim());
      fd.append('photo', photoFile);

      await api.deliverOrder(activeOrder.id, fd);
      setMsg(`POD untuk pesanan ${activeOrder.id} berhasil disimpan! Status pesanan kini Selesai.`);
      setPhotoFile(null);
      setPhotoPreview('');
      setNote('');
      loadDeliveries();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <WorkspaceLayout
      title="Detail Rute & Proof of Delivery (POD)"
      subtitle="Unggah foto bukti penerimaan paket, lokasi GPS, dan nama penerima."
      pickupCount={pickupOrdersCount}
    >
      {msg && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}
      {error && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>{error}</div>}

      {!activeOrder ? (
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>
          <p className="muted" style={{ marginBottom: 12 }}>Tidak ada pengiriman aktif saat ini.</p>
          <Link to="/courier" className="btn btn-primary btn-sm">Cek Antrean Pickup</Link>
        </div>
      ) : (
        <div className="pdp-bottom-grid" style={{ marginTop: 0 }}>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Pilih Paket Pengantaran</h3>
            <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
              {orders.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(o.id);
                    setReceiverName(o.address?.recipient || '');
                  }}
                  style={{
                    textAlign: 'left',
                    padding: 12,
                    borderRadius: 10,
                    border: activeOrder.id === o.id ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                    background: activeOrder.id === o.id ? '#EFF6FF' : '#FFFFFF',
                    cursor: 'pointer'
                  }}
                >
                  <strong>{o.id}</strong> ({o.trackingNumber})
                  <div className="muted" style={{ fontSize: 12 }}>
                    {o.address?.recipient} • {o.address?.city}
                  </div>
                </button>
              ))}
            </div>

            <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, fontSize: 13.5 }}>
              <strong>Tujuan Pengantaran:</strong>
              <div>{activeOrder.address?.recipient} ({activeOrder.address?.phone})</div>
              <div className="muted">{activeOrder.address?.address}, {activeOrder.address?.city}</div>
            </div>
          </div>

          <form onSubmit={handleSubmitPod} className="card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Formulir Bukti Serah Terima (POD)</h3>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 5 }}>Nama Penerima Paket</label>
              <input
                className="input-soft"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                placeholder="Nama penerima di lokasi"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 5 }}>Koordinat GPS</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input-soft" value={gps} onChange={(e) => setGps(e.target.value)} required />
                <button type="button" className="btn btn-outline btn-sm" onClick={handleGetGps}>
                  <Navigation size={14} /> GPS
                </button>
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 5 }}>Foto Bukti POD (Wajib)</label>
              <label className="btn btn-outline btn-full btn-sm" style={{ cursor: 'pointer', justifyContent: 'center' }}>
                <Upload size={15} /> {photoFile ? photoFile.name : 'Pilih Foto Kamera / Galeri'}
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    setPhotoFile(file || null);
                    if (file) setPhotoPreview(URL.createObjectURL(file));
                  }}
                />
              </label>
              {photoPreview && (
                <img
                  src={photoPreview}
                  alt="Preview POD"
                  style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 10, marginTop: 10 }}
                />
              )}
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 5 }}>Catatan Pengiriman</label>
              <textarea
                rows={2}
                className="input-soft"
                style={{ height: 'auto', padding: 10 }}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Diterima langsung / dititip di pos satpam..."
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <CheckCircle2 size={16} /> {submitting ? 'Menyimpan POD...' : 'Simpan POD & Selesaikan Pengiriman'}
            </button>
          </form>
        </div>
      )}
    </WorkspaceLayout>
  );
}

export function CourierHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getOrders({ status: 'Selesai' })
      .then((res) => setOrders(res.orders || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <WorkspaceLayout title="Riwayat Pengiriman Selesai" subtitle="Arsip paket yang telah selesai diantar beserta bukti POD.">
      {loading ? (
        <div className="card" style={{ padding: 24 }}>Memuat riwayat...</div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Belum ada pengiriman selesai.</div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {orders.map((ord) => (
            <div key={ord.id} className="card" style={{ padding: 18, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              {ord.pod?.photoUrl && (
                <img
                  src={ord.pod.photoUrl}
                  alt="POD"
                  style={{ width: 110, height: 82, objectFit: 'cover', borderRadius: 8, border: '1px solid #E2E8F0' }}
                />
              )}
              <div style={{ flex: 1 }}>
                <strong>{ord.id}</strong> • {ord.trackingNumber}
                <div style={{ fontSize: 13, marginTop: 2 }}>
                  Penerima: <strong>{ord.pod?.receiverName || ord.address?.recipient}</strong>
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  GPS: {ord.pod?.gps || '-'} • {formatDateTime(ord.deliveredAt)}
                </div>
              </div>
              <span className="pill pill-green">Selesai</span>
            </div>
          ))}
        </div>
      )}
    </WorkspaceLayout>
  );
}
