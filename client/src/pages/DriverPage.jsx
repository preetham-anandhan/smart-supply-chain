import React, { useState, useEffect } from 'react';
import { getVehicles, getShipments } from '../services/api';
import { connectSocket } from '../services/socket';
import VehicleTracker from '../components/Vehicle/VehicleTracker';

function DriverPage() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [shipments, setShipments] = useState([]);

  useEffect(() => {
    getVehicles()
      .then((res) => setVehicles(res.data.data || []))
      .catch(() => {});

    getShipments()
      .then((res) => setShipments(res.data.data || []))
      .catch(() => {});

    // Live vehicle location updates
    const socket = connectSocket();
    socket.on('vehicle_location_update', (update) => {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === update.id
            ? { ...v, current_lat: update.lat, current_lng: update.lng, fuel_level: update.fuel_level }
            : v
        )
      );
    });

    return () => socket.off('vehicle_location_update');
  }, []);

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🚗 Driver Dashboard</h1>
        <p>Vehicle fleet management and real-time tracking</p>
      </div>

      {/* Vehicle Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">🚛</div>
          <div className="stat-value">{vehicles.length}</div>
          <div className="stat-label">Total Vehicles</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{vehicles.filter((v) => v.status === 'available').length}</div>
          <div className="stat-label">Available</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-icon">🔄</div>
          <div className="stat-value">{vehicles.filter((v) => v.status === 'in_transit').length}</div>
          <div className="stat-label">In Transit</div>
        </div>
      </div>

      {/* Vehicle List */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Fleet</span>
          </div>
          {vehicles.map((v) => (
            <div
              key={v.id}
              onClick={() => setSelectedVehicle(v)}
              style={{
                padding: '12px',
                marginBottom: 8,
                borderRadius: 'var(--radius-md)',
                background: selectedVehicle?.id === v.id ? 'var(--bg-hover)' : 'transparent',
                border: `1px solid ${selectedVehicle?.id === v.id ? 'var(--accent-blue)' : 'var(--border)'}`,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{v.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {v.id} · {v.type} · {v.capacity_kg} kg
                  </div>
                </div>
                <span className={`badge ${v.status}`}>{v.status}</span>
              </div>
              <VehicleTracker vehicle={v} compact />
            </div>
          ))}
        </div>

        {/* Selected Vehicle Details */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Vehicle Details</span>
          </div>
          {selectedVehicle ? (
            <VehicleTracker vehicle={selectedVehicle} />
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Select a vehicle to view details
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DriverPage;
