import { useEffect, useState } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

export default function AdminResourceNeeds() {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resourceType, setResourceType] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetchNeeds();
  }, [resourceType, status]);

  async function fetchNeeds() {
    setLoading(true);
    try {
      const res = await api.get('/resource-needs', {
        params: { resourceType: resourceType || undefined, status: status || undefined },
      });
      setNeeds(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id, newStatus) {
    await api.patch(`/resource-needs/${id}/status`, { status: newStatus });
    fetchNeeds();
  }

  return (
    <div>
      <h1 className="page-title">Resource needs</h1>
      <p className="page-subtitle">Requests submitted by the public for food, water, medical supplies, and more.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="field-row">
          <div className="field">
            <label htmlFor="resourceType">Filter by type</label>
            <select id="resourceType" value={resourceType} onChange={(e) => setResourceType(e.target.value)}>
              <option value="">All types</option>
              <option value="food">Food</option>
              <option value="water">Water</option>
              <option value="medical">Medical</option>
              <option value="clothing">Clothing</option>
              <option value="shelter">Shelter</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="status">Filter by status</label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="in progress">In progress</option>
              <option value="fulfilled">Fulfilled</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <p className="empty-state">Loading resource needs...</p>}
      {!loading && needs.length === 0 && <p className="empty-state">No matching resource needs.</p>}

      {needs.map((need) => (
        <div className="card" key={need._id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <strong style={{ textTransform: 'capitalize' }}>{need.resourceType}</strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '2px 0' }}>
                {need.requestedBy?.name} &middot; {need.requestedBy?.mobile}
              </p>
            </div>
            <StatusBadge status={need.status} />
          </div>

          {need.quantityNeeded && <p style={{ fontSize: '0.88rem', margin: '6px 0 2px' }}>Quantity: {need.quantityNeeded}</p>}
          {need.description && <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>{need.description}</p>}

          <select
            value={need.status}
            onChange={(e) => updateStatus(need._id, e.target.value)}
            style={{ marginTop: 8 }}
          >
            <option value="open">Open</option>
            <option value="in progress">In progress</option>
            <option value="fulfilled">Fulfilled</option>
          </select>
        </div>
      ))}
    </div>
  );
}