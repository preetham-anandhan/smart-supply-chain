import React, { useState, useEffect } from 'react';
import { getShipments } from '../services/api';
import ShipmentCard from '../components/Shipment/ShipmentCard';

function CustomerPage() {
  const [shipments, setShipments] = useState([]);
  const [trackingId, setTrackingId] = useState('');
  const [tracked, setTracked] = useState(null);

  useEffect(() => {
    getShipments()
      .then((res) => setShipments(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleTrack = () => {
    const found = shipments.find((s) => s.id === trackingId.toUpperCase());
    setTracked(found || null);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📦 Customer Portal</h1>
        <p>Track your shipments in real-time</p>
      </div>

      {/* Tracking Input */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <span className="card-title">Track Shipment</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            type="text"
            placeholder="Enter Shipment ID (e.g. SHP-001)"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              fontFamily: 'var(--font)',
              outline: 'none',
            }}
          />
          <button className="btn btn-primary" onClick={handleTrack}>
            🔍 Track
          </button>
        </div>

        {tracked && (
          <div style={{ marginTop: 16 }}>
            <ShipmentCard shipment={tracked} />
          </div>
        )}

        {trackingId && !tracked && (
          <p style={{ marginTop: 12, color: 'var(--accent-red)', fontSize: '0.85rem' }}>
            Shipment not found. Try SHP-001 through SHP-025.
          </p>
        )}
      </div>

      {/* Recent Shipments */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">All Shipments</span>
          <span className="badge standard">{shipments.length} Total</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>From</th>
              <th>To</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Weight</th>
            </tr>
          </thead>
          <tbody>
            {shipments.slice(0, 15).map((s) => (
              <tr key={s.id} onClick={() => { setTrackingId(s.id); setTracked(s); }} style={{ cursor: 'pointer' }}>
                <td style={{ fontWeight: 600, color: 'var(--accent-blue)' }}>{s.id}</td>
                <td>{s.source_name}</td>
                <td>{s.destination_name}</td>
                <td><span className={`badge ${s.priority}`}>{s.priority}</span></td>
                <td><span className={`badge ${s.status}`}>{s.status}</span></td>
                <td>{s.weight_kg} kg</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CustomerPage;
