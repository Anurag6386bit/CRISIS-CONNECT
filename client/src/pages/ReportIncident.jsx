import { useState } from 'react';
import api from '../services/api';
import { getCurrentLocation } from '../utils/geolocation';

export default function ReportIncident() {
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const { lat, lng } = await getCurrentLocation();

      const formData = new FormData();
      formData.append('description', description);
      formData.append('lat', lat);
      formData.append('lng', lng);
      if (photo) formData.append('photo', photo);

      await api.post('/incidents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResult({ type: 'success', text: 'Incident reported. Thank you for helping keep others informed.' });
      setDescription('');
      setPhoto(null);
      e.target.reset();
    } catch (err) {
      setResult({ type: 'error', text: err.response?.data?.message || err.message || 'Could not report incident' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Report an incident</h1>
      <p className="page-subtitle">
        Let others know about hazards, blocked roads, or situations that need attention. Your current location will be attached.
      </p>

      <div className="card" style={{ maxWidth: 480 }}>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="description">What's happening?</label>
            <textarea
              id="description"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. road flooded near the main bridge, not passable by car"
            />
          </div>

          <div className="field">
            <label htmlFor="photo">Photo (optional)</label>
            <input
              id="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhoto(e.target.files[0])}
            />
          </div>

          {result && (
            <p className={result.type === 'success' ? 'error-text' : 'error-text'} style={{ color: result.type === 'success' ? 'var(--safe)' : 'var(--alert)' }}>
              {result.text}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit report'}
          </button>
        </form>
      </div>
    </div>
  );
}