import React from 'react';

function AlertPanel({ alerts = [] }) {
  if (alerts.length === 0) {
    return (
      <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        ✅ No active alerts
      </div>
    );
  }

  return (
    <div className="alert-panel">
      {alerts.map((alert, i) => {
        const severity = alert.severity || alert.type || 'info';
        const cssClass =
          severity === 'critical' || severity === 'high' ? 'critical' :
          severity === 'medium' || severity === 'disruption' || severity === 'delay' ? 'warning' : '';

        return (
          <div key={alert.id || i} className={`alert-item ${cssClass}`}>
            <div style={{ flex: 1 }}>
              <div className="alert-message">{alert.message}</div>
              <div className="alert-time">
                {alert.created_at
                  ? new Date(alert.created_at).toLocaleTimeString()
                  : alert.timestamp
                  ? new Date(alert.timestamp).toLocaleTimeString()
                  : 'Just now'}
              </div>
            </div>
            {alert.severity && (
              <span
                className={`badge ${severity === 'critical' || severity === 'high' ? 'critical' : severity === 'medium' ? 'express' : 'standard'}`}
              >
                {severity}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default AlertPanel;
