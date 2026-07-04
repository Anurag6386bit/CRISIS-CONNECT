import { useEffect, useState } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      const res = await api.get('/tasks/mine');
      setTasks(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function respond(taskId, response) {
    await api.patch(`/tasks/${taskId}/respond`, { response });
    fetchTasks();
  }

  return (
    <div>
      <h1 className="page-title">My tasks</h1>
      <p className="page-subtitle">Tasks assigned to you. Accept or decline each one.</p>

      {loading && <p className="empty-state">Loading tasks...</p>}
      {!loading && tasks.length === 0 && <p className="empty-state">No tasks assigned yet.</p>}

      {tasks.map((task) => (
        <div className="card" key={task._id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <strong>{task.title}</strong>
            <StatusBadge status={task.status} />
          </div>
          {task.description && <p style={{ fontSize: '0.9rem', margin: '6px 0' }}>{task.description}</p>}
          {task.location && (
            <p style={{ fontSize: '0.85rem', color: 'var(--slate)', margin: '4px 0' }}>Location: {task.location}</p>
          )}

          {task.status === 'pending acceptance' && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-primary btn-sm" onClick={() => respond(task._id, 'accepted')}>
                Accept
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => respond(task._id, 'declined')}>
                Decline
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}