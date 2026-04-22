import React, { useState, useEffect } from 'react';
import { getDashboard, getVehicles, getWarehouses, getShipments } from '../services/api';
import { connectSocket } from '../services/socket';
import AlertPanel from '../components/Alerts/AlertPanel';
import MapView from '../components/Map/MapView';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [agentStatuses, setAgentStatuses] = useState(null);

  useEffect(() => {
    // Fetch all dashboard data
    Promise.all([
      getDashboard().then(r => r.data.data).catch(() => null),
      getVehicles().then(r => r.data.data || []).catch(() => []),
      getWarehouses().then(r => r.data.data || []).catch(() => []),
      getShipments().then(r => r.data.data || []).catch(() => []),
    ]).then(([dashData, veh, wh, shp]) => {
      setStats(dashData);
      setVehicles(veh);
      setWarehouses(wh);
      setShipments(shp);
      setLoading(false);
    });

    // Fetch agent statuses
    fetch('/api/agents').then(r => r.json()).then(r => {
      if (r.success) setAgentStatuses(r.data);
    }).catch(() => {});

    // Connect socket for live updates
    const socket = connectSocket();

    socket.on('notification', (notif) => {
      setAlerts((prev) => [notif, ...prev].slice(0, 20));
    });

    socket.on('disruption', (disruption) => {
      setAlerts((prev) => [{ ...disruption, type: 'disruption', message: disruption.message }, ...prev].slice(0, 20));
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
      socket.off('notification');
      socket.off('disruption');
      socket.off('vehicle_location_update');
    };
  }, []);

  if (loading) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Loading supply chain data...</p>
        </div>
        <div className="stats-grid">
          {[1,2,3,4].map(i => (
            <div key={i} className="stat-card blue" style={{ opacity: 0.5 }}>
              <div className="stat-icon pulse">⏳</div>
              <div className="stat-value">—</div>
              <div className="stat-label">Loading...</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Real-time supply chain overview — Bangalore logistics network</p>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">📦</div>
          <div className="stat-value">{stats?.shipments?.total || 0}</div>
          <div className="stat-label">Total Shipments</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">🚛</div>
          <div className="stat-value">{stats?.vehicles?.total || 0}</div>
          <div className="stat-label">Active Vehicles</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-icon">🏭</div>
          <div className="stat-value">{stats?.warehouses?.total || 0}</div>
          <div className="stat-label">Warehouses</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">⚖️</div>
          <div className="stat-value">{stats?.shipments?.totalWeight || 0}</div>
          <div className="stat-label">Total Weight (kg)</div>
        </div>
      </div>

      {/* Live Map */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <span className="card-title">🗺️ Bangalore Network — Live View</span>
          <span className="badge standard">{vehicles.length} vehicles • {warehouses.length} hubs</span>
        </div>
        <MapView vehicles={vehicles} warehouses={warehouses} shipments={shipments} />
      </div>

      {/* Main Grid */}
      <div className="grid-2">
        {/* Shipment Status Breakdown */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Shipment Status</span>
          </div>
          <div>
            {stats?.shipments?.byStatus &&
              Object.entries(stats.shipments.byStatus).map(([status, count]) => (
                <div
                  key={status}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <span className={`badge ${status}`}>{status.replace('_', ' ')}</span>
                  <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>{count}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Live Alerts</span>
            <span className="badge critical">{alerts.length} Active</span>
          </div>
          <AlertPanel alerts={alerts} />
        </div>
      </div>

      {/* Agent System Status */}
      {agentStatuses && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header">
            <span className="card-title">🤖 AI Agent System</span>
            <span className="badge standard">Multi-Agent Active</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {Object.entries(agentStatuses).map(([name, status]) => {
              if (!status || !status.agent) return null;
              return (
                <div key={name} style={{
                  background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)',
                  padding: 12, border: '1px solid var(--border)',
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>
                    {status.agent}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: status.active !== false ? 'var(--accent-green)' : 'var(--accent-red)',
                      display: 'inline-block',
                    }} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      {status.active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {status.metrics && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      Tasks: {status.metrics.tasksProcessed || 0}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
