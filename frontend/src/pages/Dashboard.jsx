import { useEffect, useState } from 'react';
import { apiGet } from '../api';

export default function Dashboard({ token }) {
  const [summary, setSummary] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await apiGet('/dashboard', token);
        setSummary(data.summary);
        setTasks(data.tasks);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [token]);

  return (
    <div className="dashboard-page">
      <h1>Dashboard</h1>
      {error && <p className="error">{error}</p>}
      {!summary ? (
        <p>Loading summary...</p>
      ) : (
        <div className="summary-grid">
          <div className="card">
            <h3>Total tasks</h3>
            <p>{summary.total}</p>
          </div>
          <div className="card">
            <h3>My assigned tasks</h3>
            <p>{summary.myTasks}</p>
          </div>
          <div className="card">
            <h3>Overdue tasks</h3>
            <p>{summary.overdue}</p>
          </div>
        </div>
      )}
      <section className="tasks-list">
        <h2>Recent tasks</h2>
        {tasks.length === 0 ? (
          <p>No tasks available.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>{task.title}</td>
                  <td>{task.status}</td>
                  <td>{task.assignee ? task.assignee.name : 'Unassigned'}</td>
                  <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
