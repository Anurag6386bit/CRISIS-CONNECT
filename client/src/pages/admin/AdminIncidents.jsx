import { useEffect, useState } from 'react';
import api from '../../services/api';
import socket from '../../services/socket';
import StatusBadge from '../../components/StatusBadge';

export default function AdminIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIncidents();

    function onNewIncident(incident) {
      setIncidents((prev) => [incident, ...prev]);
    }
    socket.on('new-incident', onNewIncident);
    return () => socket.off('new-incident', onNewIncident);
  }, []);

  async function fetchIncidents() {
    try {
      const res = await api.get('/incidents');
      setIncidents(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function verify(id, verificationStatus) {
    await api.patch(`/incidents/${id}/verify`, { verificationStatus });
    fetchIncidents();
  }

  return (
    <div>
      <h1 className="page-title">Reported incidents</h1>
      <p className="page-subtitle">Review and verify incidents reported by the public.</p>

      {loading && <p className="empty-state">Loading incidents...</p>}
      {!loading && incidents.length === 0 && <p className="empty-state">No incidents reported yet.</p>}

      {incidents.map((inc) => (
        <div className="card" key={inc._id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <strong>{inc.reportedBy?.name}</strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '2px 0' }}>
                {inc.reportedBy?.mobile} &middot; {new Date(inc.createdAt).toLocaleString()}
              </p>
            </div>
            <StatusBadge status={inc.verificationStatus} />
          </div>

          <p style={{ fontSize: '0.92rem', margin: '8px 0' }}>{inc.description}</p>

          {inc.photo && (
            <img
              src={`${import.meta.env.VITE_SOCKET_URL}${inc.photo}`}
              alt="Incident"
              style={{ maxWidth: 220, borderRadius: 6, marginBottom: 8 }}
            />
          )}

          <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '4px 0' }}>
            Location: {inc.location.coordinates[1].toFixed(5)}, {inc.location.coordinates[0].toFixed(5)}
          </p>

          {inc.verificationStatus === 'unverified' && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-primary btn-sm" onClick={() => verify(inc._id, 'verified')}>
                Verify
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => verify(inc._id, 'rejected')}>
                Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}