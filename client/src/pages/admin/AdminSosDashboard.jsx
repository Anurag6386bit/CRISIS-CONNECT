import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import socket from '../../services/socket';
import StatusBadge from '../../components/StatusBadge';

// builds a small colored dot marker - red and pulsing for pending signals,
// solid blue once a team has been dispatched
function buildSosIcon(status) {
  const isPending = status === 'pending';
  const color = isPending ? '#c0392b' : '#2255a4';
  const pulseClass = isPending ? 'marker-pulse' : 'marker-pulse-dispatched';

  return L.divIcon({
    className: '',
    html: `<div class="${pulseClass}" style="width:18px;height:18px;background:${color};border:3px solid white;border-radius:50%;"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

export default function AdminSosDashboard() {
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teamInputs, setTeamInputs] = useState({});
  const [actionError, setActionError] = useState({});

  useEffect(() => {
    fetchSignals();

    function onNewSos(signal) {
      setSignals((prev) => [signal, ...prev]);
    }
    function onSosUpdated(updated) {
      setSignals((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
    }

    socket.on('new-sos', onNewSos);
    socket.on('sos-updated', onSosUpdated);

    return () => {
      socket.off('new-sos', onNewSos);
      socket.off('sos-updated', onSosUpdated);
    };
  }, []);

  async function fetchSignals() {
    try {
      const res = await api.get('/sos');
      setSignals(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function handleDispatch(signalId) {
    const teamName = teamInputs[signalId];
    if (!teamName) {
      setActionError((prev) => ({ ...prev, [signalId]: 'Enter a team name first' }));
      return;
    }

    try {
      await api.patch(`/sos/${signalId}/dispatch`, { teamName });
      setActionError((prev) => ({ ...prev, [signalId]: undefined }));
    } catch (err) {
      setActionError((prev) => ({
        ...prev,
        [signalId]: err.response?.data?.message || 'Could not dispatch team',
      }));
      fetchSignals();
    }
  }

  async function handleStatusChange(signalId, status) {
    await api.patch(`/sos/${signalId}/status`, { status });
  }

  const pendingCount = signals.filter((s) => s.status === 'pending').length;

  return (
    <div>
      <h1 className="page-title">SOS signals</h1>
      <p className="page-subtitle">
        {pendingCount > 0 ? pendingCount + ' pending signal(s) awaiting dispatch' : 'No pending signals'}
      </p>

      {signals.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16 }}>
          <MapContainer
            center={[signals[0].location.coordinates[1], signals[0].location.coordinates[0]]}
            zoom={11}
            className="leaflet-map"
          >
            <TileLayer
              attribution="OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {signals.map((s) => (
              <Marker
                key={s._id}
                position={[s.location.coordinates[1], s.location.coordinates[0]]}
                icon={buildSosIcon(s.status)}
              >
                <Popup>
                  <strong>{s.sender?.name}</strong>
                  <br />
                  {s.message || 'No message provided'}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}

      {loading && <p className="empty-state">Loading signals...</p>}
      {!loading && signals.length === 0 && <p className="empty-state">No SOS signals yet.</p>}

      {signals.map((signal) => (
        <div className="card" key={signal._id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <strong>{signal.sender?.name || 'Unknown sender'}</strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '2px 0' }}>
                {signal.sender?.mobile}
              </p>
            </div>
            <StatusBadge status={signal.status} />
          </div>

          {signal.message && (
            <p style={{ fontSize: '0.92rem', margin: '8px 0' }}>
              {signal.message}
            </p>
          )}

          <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '4px 0' }}>
            Location: {signal.location.coordinates[1].toFixed(5)}, {signal.location.coordinates[0].toFixed(5)}
          </p>

          <p style={{ fontSize: '0.85rem', margin: '4px 0' }}>
            
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${signal.location.coordinates[1]},${signal.location.coordinates[0]}`}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps
            </a>
          </p>

          {signal.assignedTeam && (
            <p style={{ fontSize: '0.85rem', margin: '4px 0' }}>
              Assigned team:
              <strong> {signal.assignedTeam}</strong>
            </p>
          )}

          {signal.status === 'pending' && (
            <div className="field-row" style={{ marginTop: 10, alignItems: 'flex-end' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <input
                  placeholder="Team / unit name"
                  value={teamInputs[signal._id] || ''}
                  onChange={(e) => setTeamInputs((prev) => ({ ...prev, [signal._id]: e.target.value }))}
                />
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => handleDispatch(signal._id)}>
                Dispatch
              </button>
            </div>
          )}

          {actionError[signal._id] && (
            <p className="error-text">{actionError[signal._id]}</p>
          )}

          {signal.status === 'dispatched' && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-outline btn-sm" onClick={() => handleStatusChange(signal._id, 'resolved')}>
                Mark resolved
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => handleStatusChange(signal._id, 'cancelled')}>
                Cancel
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}