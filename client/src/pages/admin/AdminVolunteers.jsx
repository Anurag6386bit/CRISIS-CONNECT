import { useEffect, useState } from 'react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const SKILL_OPTIONS = ['driver', 'cooking', 'medical', 'bike', 'general help'];

export default function AdminVolunteers() {
  const [tab, setTab] = useState('volunteers');
  const [volunteers, setVolunteers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [skillFilter, setSkillFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [taskForm, setTaskForm] = useState({ title: '', description: '', skillRequired: '', location: '', assignedVolunteer: '' });
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchVolunteers();
    fetchTasks();
  }, [skillFilter]);

  async function fetchVolunteers() {
    setLoading(true);
    try {
      const res = await api.get('/volunteers', { params: { skill: skillFilter || undefined } });
      setVolunteers(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function fetchTasks() {
    const res = await api.get('/tasks');
    setTasks(res.data);
  }

  function updateTaskField(field, value) {
    setTaskForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/tasks', taskForm);
      setTaskForm({ title: '', description: '', skillRequired: '', location: '', assignedVolunteer: '' });
      setShowTaskForm(false);
      fetchTasks();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Volunteers</h1>
      <p className="page-subtitle">View registered volunteers and assign tasks based on skill and locality.</p>

      <div className="tab-bar">
        <button className={tab === 'volunteers' ? 'active' : ''} onClick={() => setTab('volunteers')}>
          Volunteers
        </button>
        <button className={tab === 'tasks' ? 'active' : ''} onClick={() => setTab('tasks')}>
          Tasks
        </button>
      </div>

      {tab === 'volunteers' && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="field" style={{ marginBottom: 0, maxWidth: 220 }}>
              <label htmlFor="skillFilter">Filter by skill</label>
              <select id="skillFilter" value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)}>
                <option value="">All skills</option>
                {SKILL_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {loading && <p className="empty-state">Loading volunteers...</p>}
          {!loading && volunteers.length === 0 && <p className="empty-state">No volunteers match this filter.</p>}

          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile</th>
                <th>Locality</th>
                <th>Skills</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map((v) => (
                <tr key={v._id}>
                  <td>{v.name}</td>
                  <td>{v.mobile}</td>
                  <td>{v.locality}</td>
                  <td>{v.skills?.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {tab === 'tasks' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => setShowTaskForm((v) => !v)}>
              {showTaskForm ? 'Cancel' : 'Assign new task'}
            </button>
          </div>

          {showTaskForm && (
            <div className="card" style={{ marginBottom: 16, maxWidth: 480 }}>
              <form onSubmit={handleCreateTask}>
                <div className="field">
                  <label htmlFor="title">Task title</label>
                  <input id="title" required value={taskForm.title} onChange={(e) => updateTaskField('title', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="description">Description</label>
                  <textarea id="description" rows={2} value={taskForm.description} onChange={(e) => updateTaskField('description', e.target.value)} />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="skillRequired">Skill required</label>
                    <select id="skillRequired" value={taskForm.skillRequired} onChange={(e) => updateTaskField('skillRequired', e.target.value)}>
                      <option value="">Any</option>
                      {SKILL_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="location">Location</label>
                    <input id="location" value={taskForm.location} onChange={(e) => updateTaskField('location', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="assignedVolunteer">Assign to</label>
                  <select id="assignedVolunteer" value={taskForm.assignedVolunteer} onChange={(e) => updateTaskField('assignedVolunteer', e.target.value)}>
                    <option value="">Leave unassigned</option>
                    {volunteers.map((v) => (
                      <option key={v._id} value={v._id}>{v.name} ({v.skills?.join(', ')})</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create task'}
                </button>
              </form>
            </div>
          )}

          {tasks.length === 0 && <p className="empty-state">No tasks created yet.</p>}

          {tasks.map((task) => (
            <div className="card" key={task._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{task.title}</strong>
                <StatusBadge status={task.status} />
              </div>
              {task.description && <p style={{ fontSize: '0.88rem', margin: '6px 0' }}>{task.description}</p>}
              <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '4px 0' }}>
                {task.assignedVolunteer ? `Assigned to ${task.assignedVolunteer.name}` : 'Unassigned'}
                {task.location ? ` · ${task.location}` : ''}
              </p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}