import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/api';
import { getCurrentLocation } from '../utils/geolocation';

// default leaflet marker icons are broken under bundlers unless re-pointed
// explicitly at the CDN copies - this is a known leaflet/vite quirk
const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const userIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [18, 30],
  iconAnchor: [9, 30],
});

// re-centers the map whenever the user's location changes, since
// MapContainer only reads center on first mount
function RecenterOnLocate({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView([position.lat, position.lng], 13);
  }, [position, map]);
  return null;
}

export default function Shelters() {
  const [userLocation, setUserLocation] = useState(null);
  const [shelters, setShelters] = useState([]);
  const [type, setType] = useState('');
  const [radiusKm, setRadiusKm] = useState(10);
  const [loading, setLoading] = useState(false);
  const [locError, setLocError] = useState('');

  useEffect(() => {
    locateAndSearch();
  }, []);

  async function locateAndSearch() {
    setLocError('');
    try {
      const loc = await getCurrentLocation();
      setUserLocation(loc);
      await searchNearby(loc);
    } catch (err) {
      setLocError(err.message);
    }
  }

  async function searchNearby(loc) {
    setLoading(true);
    try {
      const res = await api.get('/shelters/nearby', {
        params: { lat: loc.lat, lng: loc.lng, radiusKm, type: type || undefined },
      });
      setShelters(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleFilterChange() {
    if (userLocation) searchNearby(userLocation);
  }

  return (
    <div>
      <h1 className="page-title">Nearby shelters</h1>
      <p className="page-subtitle">Find emergency shelters near your location, filtered by type.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="field-row" style={{ alignItems: 'flex-end' }}>
          <div className="field">
            <label htmlFor="type">Shelter type</label>
            <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All types</option>
              <option value="medical">Medical</option>
              <option value="temporary housing">Temporary housing</option>
              <option value="food distribution">Food distribution</option>
              <option value="general">General</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="radius">Search radius (km)</label>
            <input
              id="radius"
              type="number"
              min={1}
              max={100}
              value={radiusKm}
              onChange={(e) => setRadiusKm(e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: '0 0 auto' }}>
            <button className="btn btn-primary" onClick={handleFilterChange}>
              Search
            </button>
          </div>
        </div>
        {locError && <p className="error-text">{locError} — <a href="#" onClick={(e) => { e.preventDefault(); locateAndSearch(); }}>try again</a></p>}
      </div>

      {userLocation && (
        <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16 }}>
          <MapContainer center={[userLocation.lat, userLocation.lng]} zoom={13} className="leaflet-map">
            <RecenterOnLocate position={userLocation} />
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
              <Popup>You are here</Popup>
            </Marker>
            {shelters.map((s) => (
              <Marker
                key={s._id}
                position={[s.location.coordinates[1], s.location.coordinates[0]]}
                icon={markerIcon}
              >
                <Popup>
                  <strong>{s.name}</strong>
                  <br />
                  {s.address}
                  <br />
                  Capacity: {s.occupied}/{s.capacity}
                  <br />
                  
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${s.location.coordinates[1]},${s.location.coordinates[0]}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Navigate here
                  </a>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}

      {loading && <p className="empty-state">Searching shelters...</p>}

      {!loading && shelters.length === 0 && userLocation && (
        <p className="empty-state">No shelters found in this radius. Try increasing the search radius.</p>
      )}

      <div className="grid-2">
        {shelters.map((s) => (
          <div className="card" key={s._id}>
            <strong>{s.name}</strong>
            <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '4px 0 8px' }}>
              {s.type} &middot; {s.address}
            </p>
            <p style={{ fontSize: '0.85rem', margin: '4px 0' }}>
              Contact: {s.contactNumber} &middot; Hours: {s.operatingHours}
            </p>
            <p style={{ fontSize: '0.85rem', margin: '4px 0' }}>
              Capacity: {s.occupied}/{s.capacity}
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              {s.amenities?.food && <span className="badge badge-resolved">Food</span>}
              {s.amenities?.water && <span className="badge badge-resolved">Water</span>}
              {s.amenities?.medical && <span className="badge badge-resolved">Medical</span>}
              {s.amenities?.electricity && <span className="badge badge-resolved">Electricity</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}