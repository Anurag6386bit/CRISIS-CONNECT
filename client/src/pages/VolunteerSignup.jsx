import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const SKILL_OPTIONS = ['driver', 'cooking', 'medical', 'bike', 'general help'];

export default function VolunteerSignup() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [locality, setLocality] = useState(user?.locality || '');
  const [skills, setSkills] = useState(user?.skills || []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function toggleSkill(skill) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (skills.length === 0) {
      setError('Pick at least one skill');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/volunteers/register', { locality, skills });
      // refresh the stored user so the navbar switches to volunteer view immediately
      login(res.data, localStorage.getItem('cc_token'));
      navigate('/my-tasks');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not complete registration');
    } finally {
      setSubmitting(false);
    }
  }

  if (user?.role === 'volunteer') {
    return (
      <div>
        <h1 className="page-title">You're already a volunteer</h1>
        <p className="page-subtitle">Check your assigned tasks to see what's next.</p>
        <a href="/my-tasks" className="btn btn-primary">View my tasks</a>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Become a volunteer</h1>
      <p className="page-subtitle">Tell us your locality and skills so we can match you with relevant tasks.</p>

      <div className="card" style={{ maxWidth: 480 }}>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="locality">Locality / area</label>
            <input
              id="locality"
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. Sector 12, Dadri"
            />
          </div>

          <div className="field">
            <label>Skills</label>
            <div className="checkbox-group">
              {SKILL_OPTIONS.map((skill) => (
                <label key={skill}>
                  <input
                    type="checkbox"
                    checked={skills.includes(skill)}
                    onChange={() => toggleSkill(skill)}
                  />
                  {skill}
                </label>
              ))}
            </div>
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Register as volunteer'}
          </button>
        </form>
      </div>
    </div>
  );
}