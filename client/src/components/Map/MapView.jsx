import React from 'react';

function MapView({ vehicles = [], warehouses = [], shipments = [] }) {
  return (
    <div className="map-container" style={{ position: 'relative' }}>
      {/* SVG-based mini map of Bangalore */}
      <svg viewBox="0 0 500 400" style={{ width: '100%', height: '100%', opacity: 0.9 }}>
        {/* Background grid */}
        <defs>
          <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path d="M 25 0 L 0 0 0 25" fill="none" stroke="rgba(59,130,246,0.05)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="500" height="400" fill="url(#grid)" />

        {/* Warehouse markers */}
        {warehouses.map((w, i) => {
          const x = ((w.lng - 77.35) / (77.80 - 77.35)) * 500;
          const y = ((13.15 - w.lat) / (13.15 - 12.75)) * 400;
          return (
            <g key={w.id || i}>
              <circle cx={x} cy={y} r="8" fill="rgba(139,92,246,0.3)" stroke="#8b5cf6" strokeWidth="1.5" />
              <circle cx={x} cy={y} r="3" fill="#8b5cf6" />
              <text x={x + 12} y={y + 4} fill="#94a3b8" fontSize="7" fontFamily="Inter">{w.name}</text>
            </g>
          );
        })}

        {/* Vehicle markers */}
        {vehicles.map((v, i) => {
          const x = ((v.current_lng - 77.35) / (77.80 - 77.35)) * 500;
          const y = ((13.15 - v.current_lat) / (13.15 - 12.75)) * 400;
          const color = v.status === 'available' ? '#10b981' : v.status === 'in_transit' ? '#06b6d4' : '#f59e0b';
          return (
            <g key={v.id || i}>
              <circle cx={x} cy={y} r="5" fill={`${color}33`} stroke={color} strokeWidth="1.5">
                <animate attributeName="r" values="5;7;5" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx={x} cy={y} r="2" fill={color} />
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 12, left: 12, display: 'flex', gap: 16,
        background: 'rgba(15,17,23,0.85)', padding: '6px 12px', borderRadius: 8, fontSize: '0.7rem',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8b5cf6' }} /> Warehouse
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} /> Vehicle
        </span>
      </div>
    </div>
  );
}

export default MapView;
