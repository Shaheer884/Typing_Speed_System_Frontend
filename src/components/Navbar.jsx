import { Link, useNavigate } from 'react-router-dom';

const MyNavbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('profile'));

  const handleLogout = () => {
    localStorage.removeItem('profile');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark nav-blur sticky-top py-3">
      <div className="container">
        {/* Brand with Accent Color */}
        <Link className="navbar-brand fw-extra-bold fs-3 d-flex align-items-center" to="/" style={{ color: 'var(--accent-primary)' }}>
          <span className="me-2">⌨️</span>
          <span style={{ letterSpacing: '-1px' }}>Typing Speed System</span>
        </Link>

        {/* Toggle button for mobile */}
        <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <div className="navbar-nav ms-auto align-items-center gap-2">
            <Link className="nav-link px-3 fw-semibold text-uppercase small tracking-wider" to="/">Test</Link>
            <Link className="nav-link px-3 fw-semibold text-uppercase small tracking-wider" to="/leaderboard">Leaderboard</Link>

            {user ? (
              <div className="d-flex align-items-center ms-lg-4 p-1 ps-3 rounded-pill" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <span className="text-muted small me-3">
                  Welcome, <strong className="text-white">{user.username}</strong>
                </span>
                <button
                  onClick={handleLogout}
                  className="btn btn-sm rounded-pill px-3 py-1 fw-bold text-uppercase"
                  style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '11px', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link className="btn btn-cyber ms-lg-3 px-4" to="/login">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MyNavbar;