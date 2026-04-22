import React, { useState, useEffect } from 'react';
import { getShipments, getVehicles, getWarehouses, optimizeShipmentRoute } from '../services/api';
import ShipmentForm from '../components/Shipment/ShipmentForm';
import AlertPanel from '../components/Alerts/AlertPanel';
import MapView from '../components/Map/MapView';
import { connectSocket } from '../services/socket';

function ManagerPage() {
  const [shipments, setShipments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [optimizing, setOptimizing] = useState(null);

  useEffect(() => {
    loadData();

    const socket = connectSocket();
    socket.on('shipments_update', (data) => setShipments(data));
    socket.on('notification', (notif) => {
      setAlerts((prev) => [notif, ...prev].slice(0, 30));
    });
    socket.on('vehicle_location_update', (update) => {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === update.id
            ? { ...v, current_lat: update.lat, current_lng: update.lng, fuel_level: update.fuel_level }
            : v
        )
      );
    });

    return () => {
      socket.off('shipments_update');
      socket.off('notification');
      socket.off('vehicle_location_update');
    };
  }, []);

  const loadData = async () => {
    try {
      const [shipRes, vehRes, whRes] = await Promise.all([
        getShipments(),
        getVehicles(),
        getWarehouses(),
      ]);
      setShipments(shipRes.data.data || []);
      setVehicles(vehRes.data.data || []);
      setWarehouses(whRes.data.data || []);
    } catch (err) {
      console.error('Failed to load data', err);
    }
  };

  const handleOptimize = async (shipmentId) => {
    setOptimizing(shipmentId);
    try {
      await optimizeShipmentRoute(shipmentId);
      await loadData();
    } catch (err) {
      console.error('Optimization failed', err);
    }
    setOptimizing(null);
  };

  const statusCounts = {};
  shipments.forEach(s => { statusCounts[s.status] = (statusCounts[s.status] || 0) + 1; });

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🏢 Manager Console</h1>
        <p>Operations management — shipments, fleet, warehouses</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">📦</div>
          <div className="stat-value">{shipments.length}</div>
          <div className="stat-label">Total Shipments</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{statusCounts.delivered || 0}</div>
          <div className="stat-label">Delivered</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-icon">🔄</div>
          <div className="stat-value">{statusCounts.in_transit || 0}</div>
          <div className="stat-label">In Transit</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">⏳</div>
          <div className="stat-value">{statusCounts.pending || 0}</div>
          <div className="stat-label">Pending</div>
        </div>
      </div>

      {/* Action Bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Close' : '➕ New Shipment'}
        </button>
        <button className="btn btn-secondary" onClick={loadData}>
          🔄 Refresh
        </button>
      </div>

      {/* Create Shipment Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <ShipmentForm
            onCreated={() => {
              setShowForm(false);
              loadData();
            }}
          />
        </div>
      )}

      {/* Map */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <span className="card-title">Fleet & Warehouse Map</span>
        </div>
        <MapView vehicles={vehicles} warehouses={warehouses} shipments={shipments} />
      </div>

      <div className="grid-3">
        {/* Shipments Summary */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Shipments</span>
            <span className="badge standard">{shipments.length}</span>
          </div>
          <div style={{ maxHeight: 400, overflowY: 'auto' }}>
            {shipments.slice(0, 15).map((s) => (
              <div
                key={s.id}
                style={{
                  padding: '10px 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: 'var(--accent-blue)' }}>{s.id}</span>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <span className={`badge ${s.priority}`}>{s.priority}</span>
                    <span className={`badge ${s.status}`}>{s.status}</span>
                  </div>
                </div>
                <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                  {s.source_name} → {s.destination_name}
                </div>
                {s.transport_mode && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', marginTop: 2 }}>
                    🚀 {s.transport_mode} • {s.vehicle_id || 'unassigned'}
                  </div>
                )}
                {s.status === 'pending' && (
                  <button
                    className="btn btn-secondary"
                    style={{ marginTop: 6, padding: '4px 10px', fontSize: '0.7rem' }}
                    onClick={() => handleOptimize(s.id)}
                    disabled={optimizing === s.id}
                  >
                    {optimizing === s.id ? '⏳' : '🧠'} Optimize Route
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Warehouses */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Warehouses</span>
            <span className="badge standard">{warehouses.length}</span>
          </div>
          {warehouses.map((w) => {
            const usage = Math.round((w.current_load / w.capacity) * 100);
            return (
              <div key={w.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{w.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  {w.zone} · {w.type}
                </div>
                <div style={{ background: 'var(--bg-secondary)', borderRadius: 6, height: 6, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${usage}%`,
                      height: '100%',
                      background: usage > 80 ? 'var(--accent-red)' : usage > 50 ? 'var(--accent-amber)' : 'var(--accent-green)',
                      borderRadius: 6,
                      transition: 'width 0.5s ease',
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {w.current_load}/{w.capacity} — {usage}%
                </div>
              </div>
            );
          })}
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">System Alerts</span>
          </div>
          <AlertPanel alerts={alerts} />
        </div>
      </div>
    </div>
  );
}

export default ManagerPage;
