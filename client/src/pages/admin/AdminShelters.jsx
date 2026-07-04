import { useEffect, useState } from 'react';
import api from '../../services/api';
import { getCurrentLocation } from '../../utils/geolocation';

const emptyForm = {
  name: '',
  type: 'general',
  address: '',
  contactNumber: '',
  capacity: '',
  operatingHours: '24/7',
  lat: '',
  lng: '',
  amenities: { food: false, water: false, medical: false, electricity: false },
};

export default function AdminShelters() {
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchShelters();
  }, []);

  async function fetchShelters() {
    try {
      const res = await api.get('/shelters');
      setShelters(res.data);
    } finally {
      setLoading(false);
    }
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function toggleAmenity(key) {
    setForm((prev) => ({ ...prev, amenities: { ...prev.amenities, [key]: !prev.amenities[key] } }));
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
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'amenities') {
          formData.append('amenities', JSON.stringify(value));
        } else {
          formData.append(key, value);
        }
      });
      if (photo) formData.append('photo', photo);

      await api.post('/shelters', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

      setForm(emptyForm);
      setPhoto(null);
      setShowForm(false);
      fetchShelters();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create shelter');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this shelter?')) return;
    await api.delete(`/shelters/${id}`);
    fetchShelters();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Shelters</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Manage emergency shelter listings.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : 'Add shelter'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop: 16, maxWidth: 560 }}>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="name">Shelter name</label>
              <input id="name" required value={form.name} onChange={(e) => updateField('name', e.target.value)} />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="type">Type</label>
                <select id="type" value={form.type} onChange={(e) => updateField('type', e.target.value)}>
                  <option value="general">General</option>
                  <option value="medical">Medical</option>
                  <option value="temporary housing">Temporary housing</option>
                  <option value="food distribution">Food distribution</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="capacity">Capacity</label>
                <input
                  id="capacity"
                  type="number"
                  min={0}
                  required
                  value={form.capacity}
                  onChange={(e) => updateField('capacity', e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="address">Address</label>
              <input id="address" required value={form.address} onChange={(e) => updateField('address', e.target.value)} />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="contactNumber">Contact number</label>
                <input
                  id="contactNumber"
                  required
                  value={form.contactNumber}
                  onChange={(e) => updateField('contactNumber', e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="operatingHours">Operating hours</label>
                <input
                  id="operatingHours"
                  value={form.operatingHours}
                  onChange={(e) => updateField('operatingHours', e.target.value)}
                />
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="lat">Latitude</label>
                <input id="lat" required value={form.lat} onChange={(e) => updateField('lat', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="lng">Longitude</label>
                <input id="lng" required value={form.lng} onChange={(e) => updateField('lng', e.target.value)} />
              </div>
              <div className="field" style={{ flex: '0 0 auto' }}>
                <label>&nbsp;</label>
                <button type="button" className="btn btn-outline btn-sm" onClick={useCurrentLocationForForm}>
                  Use my location
                </button>
              </div>
            </div>

            <div className="field">
              <label>Amenities</label>
              <div className="checkbox-group">
                {Object.keys(form.amenities).map((key) => (
                  <label key={key}>
                    <input type="checkbox" checked={form.amenities[key]} onChange={() => toggleAmenity(key)} />
                    {key}
                  </label>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="photo">Photo (optional)</label>
              <input id="photo" type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} />
            </div>

            {error && <p className="error-text">{error}</p>}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save shelter'}
            </button>
          </form>
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        {loading && <p className="empty-state">Loading shelters...</p>}
        {!loading && shelters.length === 0 && <p className="empty-state">No shelters added yet.</p>}

        {shelters.map((s) => (
          <div className="card" key={s._id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <strong>{s.name}</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '2px 0' }}>
                  {s.type} &middot; {s.address}
                </p>
                <p style={{ fontSize: '0.85rem', margin: '4px 0' }}>
                  Capacity {s.occupied}/{s.capacity} &middot; {s.contactNumber}
                </p>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}