# Real-Time User Location Tracking System

A polished, real-time location tracking dashboard with a modern dark-mode aesthetic.

## Features
- **Real-Time Map**: Live location tracking using Leaflet and CartoDB dark tiles.
- **WebSocket Integration**: Instant, seamless updates across all connected clients via Socket.IO.
- **Smart Pruning**: Users naturally transition to an "Offline" state if no location updates are received for 30 seconds. They are gracefully hidden from the map after 5 minutes of inactivity.
- **Glassmorphic UI**: Beautiful, premium dark mode UI with micro-animations.

## Tech Stack
- **Backend**: Node.js, Express, Socket.IO, MongoDB (Mongoose)
- **Frontend**: React (Vite), Leaflet.js, Socket.IO Client

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB instance (local or Atlas)

### 1. Environment Setup

Create a `.env` file in the **backend** directory:

```env
# backend/.env
PORT=5000
MONGO_URI=mongodb://localhost:27017/live-tracker
CLIENT_URL=http://localhost:5173
```

*(Note: The frontend does not strictly require an env file for the dev server, it connects to localhost:5000 by default. If your backend is hosted elsewhere, update the socket connection in `frontend/src/socket/socket.js` and the API base URL in `frontend/src/api/locationApi.js`.)*

### 2. Run the Backend

```bash
cd backend
npm install
npm run dev
```

### 3. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` in your browser.

## API Endpoints

### `POST /api/location/update`
Update or create a user's location. The backend will emit a real-time event to all connected clients.

**Body:**
```json
{
  "userId": "user_123",
  "latitude": 9.0765,
  "longitude": 7.3986
}
```

### `GET /api/location/all`
Fetch all actively tracked users.

## How It Works
1. A client app `POST`s coordinates to the backend endpoint.
2. The backend creates/updates the document in MongoDB.
3. The backend emits a `locationUpdated` socket event.
4. The React frontend catches the event and seamlessly moves (or creates) the marker on the Leaflet map without a page refresh.
"# location-tracker" 
