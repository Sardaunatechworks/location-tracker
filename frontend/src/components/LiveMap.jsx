import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getAllLocations } from '../api/locationApi';
import socket from '../socket/socket';

const USER_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
];

const colorCache = {};
let colorIdx = 0;
const getColorForUser = (userId) => {
  if (!colorCache[userId]) {
    colorCache[userId] = USER_COLORS[colorIdx % USER_COLORS.length];
    colorIdx++;
  }
  return colorCache[userId];
};

const getMinimalIcon = (color, isOffline) => {
  const bg = isOffline ? '#4b5563' : (color || '#3b82f6');
  return L.divIcon({
    className: 'minimal-marker',
    html: `<div class="marker-dot-inner" style="background-color: ${bg};"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    popupAnchor: [0, -6],
  });
};

const buildPopupContent = (userId, lastUpdated) => {
  const timeString = new Date(lastUpdated).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  return `
    <div class="popup-details">
      <div class="popup-title">${userId}</div>
      <div class="popup-row">
        <span class="popup-label">Last Ping</span>
        <span class="popup-value">${timeString}</span>
      </div>
    </div>`;
};

export default function LiveMap({ onUserCountChange }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});      // userId → L.Marker
  const userDataRef = useRef({});     // userId → locationData

  useEffect(() => {
    if (mapRef.current) return;

    // Initialize Leaflet Map
    mapRef.current = L.map(mapContainerRef.current, {
      center: [9.0765, 7.3986], // Abuja, Nigeria
      zoom: 6,
      zoomControl: false,
    });

    // Dark Matter tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(mapRef.current);

    // Zoom buttons in bottom-right
    L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);

    // Load initial positions
    getAllLocations()
      .then((res) => {
        const locations = res.data.data || [];
        locations.forEach((loc) => {
          placeOrMoveMarker(loc);
        });
        updateCount();
      })
      .catch((err) => {
        console.error('Failed to retrieve initial node telemetry:', err);
      });

    // Socket.io event listener
    socket.on('locationUpdated', (payload) => {
      placeOrMoveMarker(payload);
      updateCount();
    });

    return () => {
      socket.off('locationUpdated');
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Pruning Interval (30s Offline Flag, 5m Inactive Wipe) ──────────────────
  useEffect(() => {
    const pruneInterval = setInterval(() => {
      const now = Date.now();
      let countChanged = false;

      Object.entries(userDataRef.current).forEach(([userId, data]) => {
        const diffMs = now - new Date(data.lastUpdated).getTime();
        const diffSecs = diffMs / 1000;

        if (diffSecs > 300) {
          // Wipe from map after 5 minutes of no pings
          if (markersRef.current[userId]) {
            markersRef.current[userId].remove();
            delete markersRef.current[userId];
          }
          delete userDataRef.current[userId];
          countChanged = true;
        } else if (diffSecs > 30 && data.status !== 'offline') {
          // Set to offline gray after 30 seconds
          data.status = 'offline';
          if (markersRef.current[userId]) {
            const userColor = data.color || getColorForUser(userId);
            markersRef.current[userId].setIcon(getMinimalIcon(userColor, true));
            markersRef.current[userId].getPopup().setContent(buildPopupContent(userId, data.lastUpdated));
          }
          countChanged = true;
        }
      });

      if (countChanged) {
        updateCount();
      }
    }, 2000);

    return () => clearInterval(pruneInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const placeOrMoveMarker = (userLocation) => {
    const { userId, latitude, longitude, lastUpdated, color } = userLocation;
    const userColor = color || getColorForUser(userId);
    const latlng = [latitude, longitude];

    const diffSecs = (Date.now() - new Date(lastUpdated).getTime()) / 1000;
    const isOffline = diffSecs > 30;

    userDataRef.current[userId] = {
      ...userLocation,
      color: userColor,
      status: isOffline ? 'offline' : 'online',
    };

    if (markersRef.current[userId]) {
      // Update existing marker
      markersRef.current[userId].setLatLng(latlng);
      markersRef.current[userId].setIcon(getMinimalIcon(userColor, isOffline));
      markersRef.current[userId].getPopup().setContent(buildPopupContent(userId, lastUpdated));
    } else {
      // Create new marker
      const marker = L.marker(latlng, {
        icon: getMinimalIcon(userColor, isOffline)
      })
        .addTo(mapRef.current)
        .bindPopup(buildPopupContent(userId, lastUpdated));

      markersRef.current[userId] = marker;
    }
  };

  const updateCount = () => {
    if (onUserCountChange) {
      onUserCountChange(Object.keys(markersRef.current).length);
    }
  };

  return (
    <div className="map-container" ref={mapContainerRef} id="live-map" />
  );
}
