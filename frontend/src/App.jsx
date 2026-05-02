import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Navbar from './components/Navbar';

const tokenKey = 'task-manager-token';
const userKey = 'task-manager-user';

function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(userKey);
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey));
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      setUser(null);
      localStorage.removeItem(userKey);
      localStorage.removeItem(tokenKey);
    }
  }, [token]);

  const handleAuth = (userData, jwt) => {
    localStorage.setItem(tokenKey, jwt);
    localStorage.setItem(userKey, JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    navigate('/');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <Navbar user={user} logout={logout} />
      <main className="page-content">
        <Routes>
          <Route path="/login" element={<Login onAuth={handleAuth} />} />
          <Route path="/signup" element={<Signup onAuth={handleAuth} />} />
          <Route path="/" element={user ? <Dashboard token={token} /> : <Navigate to="/login" />} />
          <Route path="/projects" element={user ? <Projects token={token} /> : <Navigate to="/login" />} />
          <Route path="/projects/:id" element={user ? <ProjectDetails token={token} /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to={user ? '/' : '/login'} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
