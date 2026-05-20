import { useState, useEffect } from 'react';
import socket from '../socket/socket';

export default function StatusBar({ userCount, isTransmitting, setIsTransmitting, userId }) {
  const [connected, setConnected] = useState(socket.connected);

  useEffect(() => {
    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // Initial sync
    setConnected(socket.connected);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  return (
    <nav className="navbar">
      {/* Brand logo/name */}
      <div className="navbar-brand">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--color-primary)' }}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
        <span>Telemetry Monitor</span>
      </div>

      {/* Connection & Feeds readout */}
      <div className="navbar-right">
        {/* Active user feed badge */}
        <div>
          Feeds: <span className="feed-count">{userCount}</span>
        </div>

        {/* WebSocket connection status dot */}
        <div className="status-indicator">
          <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
          <span>{connected ? 'CONNECTED' : 'DISCONNECTED'}</span>
        </div>

        {/* Minimal telemetry sharing trigger */}
        <label className="transmit-switch" title={`Device ID: ${userId || '—'}`}>
          <input
            type="checkbox"
            checked={isTransmitting}
            onChange={(e) => setIsTransmitting(e.target.checked)}
          />
          <span>Share Location</span>
        </label>
      </div>
    </nav>
  );
}
