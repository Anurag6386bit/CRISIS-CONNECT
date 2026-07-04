import { useEffect, useState } from 'react';
import api from '../services/api';
import socket from '../services/socket';

export default function CrisisUpdates() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpdates();

    // live updates - anyone viewing this page sees a new post appear
    // without refreshing, in case it's something urgent
    function onNewUpdate(update) {
      setUpdates((prev) => [update, ...prev]);
    }
    socket.on('new-crisis-update', onNewUpdate);
    return () => socket.off('new-crisis-update', onNewUpdate);
  }, []);

  async function fetchUpdates() {
    try {
      const res = await api.get('/crisis-updates');
      setUpdates(res.data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Crisis updates</h1>
      <p className="page-subtitle">Official situation reports, evacuation routes, and incident status.</p>

      {loading && <p className="empty-state">Loading updates...</p>}
      {!loading && updates.length === 0 && <p className="empty-state">No updates posted yet.</p>}

      {updates.map((u) => (
        <div className="card" key={u._id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <strong>{u.title}</strong>
            <span className={`badge badge-${u.status === 'active' ? 'pending' : u.status === 'resolved' ? 'resolved' : 'dispatched'}`}>
              {u.status}
            </span>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--slate)', margin: '4px 0 10px' }}>
            {u.type} &middot; posted {new Date(u.createdAt).toLocaleString()}
          </p>
          <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>{u.description}</p>

          {u.evacuationRoute && (
            <p style={{ fontSize: '0.88rem', margin: '0 0 6px' }}>
              <strong>Evacuation route:</strong> {u.evacuationRoute}
            </p>
          )}
          {u.situationReport && (
            <p style={{ fontSize: '0.88rem', margin: '0 0 6px' }}>
              <strong>Situation report:</strong> {u.situationReport}
            </p>
          )}
          {u.incidentMapUrl && (
            
              <a href={`${import.meta.env.VITE_SOCKET_URL}${u.incidentMapUrl}`}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.85rem', textDecoration: 'underline' }}
            >
              View incident map
            </a>
          )}
        </div>
      ))}
    </div>
  );
}