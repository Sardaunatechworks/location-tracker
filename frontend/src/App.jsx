import { useState, useEffect, useRef } from 'react';
import StatusBar from './components/StatusBar';
import LiveMap from './components/LiveMap';
import { updateLocation } from './api/locationApi';

export default function App() {
  const [userCount, setUserCount] = useState(0);
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [userId, setUserId] = useState('');
  const watchIdRef = useRef(null);

  // Initialize unique node ID for testing
  useEffect(() => {
    let stored = localStorage.getItem('tracker_userId');
    if (!stored) {
      stored = 'node_' + Math.random().toString(36).substr(2, 5).toLowerCase();
      localStorage.setItem('tracker_userId', stored);
    }
    setUserId(stored);
  }, []);

  // Handle active position transmission
  useEffect(() => {
    if (isTransmitting) {
      if (!navigator.geolocation) {
        alert('Geolocation is not supported by this browser.');
        setIsTransmitting(false);
        return;
      }

      watchIdRef.current = navigator.geolocation.watchPosition(
        async (position) => {
          const { latitude, longitude, heading, speed } = position.coords;
          try {
            await updateLocation({
              userId,
              latitude,
              longitude,
              deviceType: 'default',
              color: '#3b82f6',
              speed: speed ? Math.round(speed * 3.6) : 0,
              heading: heading !== null && heading !== undefined ? heading : 0,
            });
          } catch (err) {
            console.error('Telemetry broadcast failed:', err);
          }
        },
        (error) => {
          console.error('GPS Watch error:', error);
          alert(`GPS Error: ${error.message}`);
          setIsTransmitting(false);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000,
        }
      );
    } else {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isTransmitting, userId]);

  return (
    <div className="app-shell">
      {/* Top Navbar Header */}
      <StatusBar
        userCount={userCount}
        isTransmitting={isTransmitting}
        setIsTransmitting={setIsTransmitting}
        userId={userId}
      />

      {/* Real-time map viewport */}
      <main className="app-main">
        <LiveMap onUserCountChange={setUserCount} />
      </main>

      {/* Bottom Status bar */}
      <footer className="footer">
        <span>LOC: ABUJA CENTER (9.0765, 7.3986)</span>
        <span>SYS: OK</span>
        <span>API: http://localhost:5000</span>
      </footer>
    </div>
  );
}
