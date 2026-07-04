import { useEffect, useState } from 'react';
import api from '../../services/api';
import { getCurrentLocation } from '../../utils/geolocation';

const emptyForm = {
  title: '',
  type: 'other',
  description: '',
  evacuationRoute: '',
  situationReport: '',
  lat: '',
  lng: '',
  radiusKm: 5,
};

export default function AdminCrisisUpdates() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [mapFile, setMapFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUpdates();
  }, []);

  async function fetchUpdates() {
    try {
      const res = await api.get('/crisis-updates');
      setUpdates(res.data);
    } finally {
      setLoading(false);
    }
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function useCurrentLocationForForm() {
    try {
      const { lat, lng } = await getCurrentLocation();
      setForm((prev) => ({ ...prev, lat, lng }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      if (mapFile) formData.append('incidentMap', mapFile);

      await api.post('/crisis-updates', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

      setForm(emptyForm);
      setMapFile(null);
      setShowForm(false);
      fetchUpdates();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not post update');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, status) {
    await api.put(`/crisis-updates/${id}`, { status });
    fetchUpdates();
  }

  async function handleDelete(id) {
    if (!confirm('Delete this update?')) return;
    await api.delete(`/crisis-updates/${id}`);
    fetchUpdates();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Crisis updates</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Post official disaster updates visible to everyone.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : 'Post update'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop: 16, maxWidth: 560 }}>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="title">Title</label>
              <input id="title" required value={form.title} onChange={(e) => updateField('title', e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="type">Disaster type</label>
              <select id="type" value={form.type} onChange={(e) => updateField('type', e.target.value)}>
                <option value="flood">Flood</option>
                <option value="earthquake">Earthquake</option>
                <option value="fire">Fire</option>
                <option value="cyclone">Cyclone</option>
                <option value="landslide">Landslide</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea id="description" rows={3} required value={form.description} onChange={(e) => updateField('description', e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="evacuationRoute">Evacuation route</label>
              <input id="evacuationRoute" value={form.evacuationRoute} onChange={(e) => updateField('evacuationRoute', e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="situationReport">Situation report</label>
              <textarea id="situationReport" rows={2} value={form.situationReport} onChange={(e) => updateField('situationReport', e.target.value)} />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="lat">Affected area latitude</label>
                <input id="lat" value={form.lat} onChange={(e) => updateField('lat', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="lng">Affected area longitude</label>
                <input id="lng" value={form.lng} onChange={(e) => updateField('lng', e.target.value)} />
              </div>
              <div className="field" style={{ flex: '0 0 auto' }}>
                <label>&nbsp;</label>
                <button type="button" className="btn btn-outline btn-sm" onClick={useCurrentLocationForForm}>
                  Use my location
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="radiusKm">Geo circumference (km)</label>
              <input id="radiusKm" type="number" min={1} value={form.radiusKm} onChange={(e) => updateField('radiusKm', e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="incidentMap">Incident map / situation report image</label>
              <input id="incidentMap" type="file" accept="image/*" onChange={(e) => setMapFile(e.target.files[0])} />
            </div>

            {error && <p className="error-text">{error}</p>}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Posting...' : 'Post update'}
            </button>
          </form>
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        {loading && <p className="empty-state">Loading updates...</p>}

        {updates.map((u) => (
          <div className="card" key={u._id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <strong>{u.title}</strong>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id)}>Delete</button>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '4px 0' }}>{u.type}</p>
            <p style={{ fontSize: '0.9rem', margin: '4px 0 10px' }}>{u.description}</p>

            <select value={u.status} onChange={(e) => handleStatusChange(u._id, e.target.value)}>
              <option value="active">Active</option>
              <option value="monitoring">Monitoring</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}