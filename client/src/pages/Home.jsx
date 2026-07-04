import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getCurrentLocation } from '../utils/geolocation';

export default function Home() {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null); // { type: 'success' | 'error', text }

  async function handleSendSos() {
    setSending(true);
    setResult(null);

    try {
      const { lat, lng } = await getCurrentLocation();
      await api.post('/sos', { lat, lng, message });
      setResult({ type: 'success', text: 'SOS sent. Your location has been shared with the response team.' });
      setMessage('');
    } catch (err) {
      const text = err.response?.data?.message || err.message || 'Could not send SOS, please try again';
      setResult({ type: 'error', text });
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Hi {user?.name?.split(' ')[0]}</h1>
      <p className="page-subtitle">
        Press the button below only if you need immediate help. Your live location will be sent to the response team.
      </p>

      <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <button className="sos-button" onClick={handleSendSos} disabled={sending}>
          {sending ? 'Sending...' : 'SOS'}
        </button>

        <div style={{ maxWidth: 380, margin: '28px auto 0' }}>
          <div className="field">
            <label htmlFor="message">Optional message for the response team</label>
            <textarea
              id="message"
              rows={3}
              placeholder="e.g. trapped on rooftop, 3 people, one injured"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        {result && (
          <p
            style={{
              marginTop: 16,
              color: result.type === 'success' ? 'var(--safe)' : 'var(--alert)',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            {result.text}
          </p>
        )}
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <a href="/shelters" className="card">
          <strong>Find nearby shelters</strong>
          <p style={{ color: 'var(--slate)', fontSize: '0.88rem', margin: '6px 0 0' }}>
            Search shelters by location and available amenities.
          </p>
        </a>
        <a href="/updates" className="card">
          <strong>View crisis updates</strong>
          <p style={{ color: 'var(--slate)', fontSize: '0.88rem', margin: '6px 0 0' }}>
            See the latest official situation reports and evacuation routes.
          </p>
        </a>
      </div>
    </div>
  );
}