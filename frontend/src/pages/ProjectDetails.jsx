import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiGet, apiPost, apiPut, apiDelete } from '../api';

const statusOptions = ['Todo', 'In Progress', 'Review', 'Done'];

export default function ProjectDetails({ token }) {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '', assignee: '' });
  const [memberEmail, setMemberEmail] = useState('');
  const [error, setError] = useState('');

  const loadProject = async () => {
    try {
      const data = await apiGet(`/projects/${id}`, token);
      setProject(data.project);
      setTasks(data.tasks);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id, token]);

  const handleTaskCreate = async (event) => {
    event.preventDefault();
    try {
      await apiPost('/tasks', token, { ...newTask, projectId: id });
      setNewTask({ title: '', description: '', dueDate: '', assignee: '' });
      loadProject();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await apiPut(`/tasks/${taskId}`, token, { status });
      loadProject();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddMember = async (event) => {
    event.preventDefault();
    try {
      await apiPost(`/projects/${id}/members`, token, { email: memberEmail });
      setMemberEmail('');
      loadProject();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTaskDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await apiDelete(`/tasks/${taskId}`, token);
      loadProject();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!project) return <p>Loading project...</p>;

  return (
    <div className="project-detail-page">
      <header className="project-header">
        <h1>{project.name}</h1>
        <p>{project.description || 'No description provided.'}</p>
      </header>

      <section className="section-grid">
        <div className="card">
          <h2>Members</h2>
          <ul>
            {project.members.map((member) => (
              <li key={member.user._id}>
                {member.user.name} ({member.role})
              </li>
            ))}
          </ul>
          <form onSubmit={handleAddMember} className="inline-form">
            <input
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              placeholder="Invite by email"
              required
            />
            <button type="submit">Invite</button>
          </form>
        </div>

        <div className="card">
          <h2>Create task</h2>
          <form onSubmit={handleTaskCreate}>
            <label>Title</label>
            <input
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              required
            />
            <label>Description</label>
            <textarea
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            />
            <label>Due date</label>
            <input
              type="date"
              value={newTask.dueDate}
              onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
            />
            <button type="submit">Add Task</button>
          </form>
        </div>
      </section>

      <section className="tasks-table">
        <h2>Tasks</h2>
        {error && <p className="error">{error}</p>}
        {tasks.length === 0 ? (
          <p>No tasks yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Assignee</th>
                <th>Status</th>
                <th>Due</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>{task.title}</td>
                  <td>{task.assignee ? task.assignee.name : 'Unassigned'}</td>
                  <td>
                    <select value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)}>
                      {statusOptions.map((status) => (
                        <option value={status} key={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                  <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}</td>
                  <td>
                    <button className="danger" onClick={() => handleTaskDelete(task._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
