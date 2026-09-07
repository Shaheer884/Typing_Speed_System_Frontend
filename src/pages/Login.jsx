import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    try {
      const { data } = await loginUser({ email, password });
      localStorage.setItem('profile', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      if (!err.response) {
        setErrorMessage("Cannot connect to server (ERR_CONNECTION_REFUSED). Please ensure the backend server is running on port 5000.");
      } else {
        setErrorMessage(err.response?.data?.message || "Login Failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="row justify-content-center align-items-center min-vh-100">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="custom-card p-5">
            <div className="text-center mb-4">
              <h2 className="display-6 fw-bold text-white mb-2">Welcome Back</h2>
              <p className="text-muted">Ready to beat your high score?</p>
            </div>

            {errorMessage && (
              <div className="alert alert-danger py-2 text-center small mb-4" role="alert">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label className="form-label small fw-bold text-muted text-uppercase">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-5">
                <label className="form-label small fw-bold text-muted text-uppercase">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-cyber w-100 mb-4" disabled={loading}>
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="text-center">
              <span className="text-muted small">New here? </span>
              <Link to="/register" className="small fw-bold text-info text-decoration-none">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;