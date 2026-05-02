import { Link } from 'react-router-dom';

export default function Navbar({ user, logout }) {
  return (
    <header className="navbar">
      <div className="brand">
        <Link to="/">Task Manager</Link>
      </div>
      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/projects">Projects</Link>
      </nav>
      <div className="user-area">
        {user ? (
          <>
            <span>{user.name} ({user.role})</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </header>
  );
}
