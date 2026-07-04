import { useState } from 'react';
import api from '../services/api';
import { getCurrentLocation } from '../utils/geolocation';

export default function ResourceNeeds() {
  const [form, setForm] = useState({ resourceType: 'food', description: '', quantityNeeded: '' });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const { lat, lng } = await getCurrentLocation();
      await api.post('/resource-needs', { ...form, lat, lng });
      setResult({ type: 'success', text: 'Resource need submitted. The response team has been notified.' });
      setForm({ resourceType: 'food', description: '', quantityNeeded: '' });
    } catch (err) {
      setResult({ type: 'error', text: err.response?.data?.message || err.message || 'Could not submit request' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Report a resource need</h1>
      <p className="page-subtitle">Tell us what's needed at your location - food, water, medical supplies, or other essentials.</p>

      <div className="card" style={{ maxWidth: 480 }}>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="resourceType">Resource type</label>
            <select
              id="resourceType"
              value={form.resourceType}
              onChange={(e) => updateField('resourceType', e.target.value)}
            >
              <option value="food">Food</option>
              <option value="water">Water</option>
              <option value="medical">Medical</option>
              <option value="clothing">Clothing</option>
              <option value="shelter">Shelter</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="quantityNeeded">Quantity / scale</label>
            <input
              id="quantityNeeded"
              placeholder="e.g. for about 15 people"
              value={form.quantityNeeded}
              onChange={(e) => updateField('quantityNeeded', e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="description">Details</label>
            <textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Any other details that would help the response team"
            />
          </div>

          {result && (
            <p className="error-text" style={{ color: result.type === 'success' ? 'var(--safe)' : 'var(--alert)' }}>
              {result.text}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit request'}
          </button>
        </form>
      </div>
    </div>
  );
}