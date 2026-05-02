import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet, apiPost } from '../api';

export default function Projects({ token }) {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const loadProjects = async () => {
    try {
      const data = await apiGet('/projects', token);
      setProjects(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await apiPost('/projects', token, { name, description });
      setName('');
      setDescription('');
      loadProjects();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="projects-page">
      <div className="projects-header">
        <h1>Projects</h1>
        <form className="create-card" onSubmit={handleSubmit}>
          <h2>Create project</h2>
          <label>Project name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
          <label>Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          <button type="submit">Create</button>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
      <div className="projects-list">
        {projects.length === 0 ? (
          <p>No projects yet.</p>
        ) : (
          projects.map((project) => (
            <Link key={project._id} to={`/projects/${project._id}`} className="project-card">
              <h3>{project.name}</h3>
              <p>{project.description || 'No description'}</p>
              <small>Members: {project.members?.length || 0}</small>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
