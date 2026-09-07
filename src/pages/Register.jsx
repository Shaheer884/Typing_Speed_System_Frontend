import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    try {
      const { data } = await registerUser(formData);
      localStorage.setItem('profile', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      if (!err.response) {
        setErrorMessage("Cannot connect to server (ERR_CONNECTION_REFUSED). Please ensure the backend server is running on port 5000.");
      } else {
        setErrorMessage(err.response?.data?.message || "Registration Failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="col-12 col-md-8 col-lg-6">
        <div className="custom-card p-4 p-md-5">
          <div className="text-center mb-4">
            <h2 className="fw-extra-bold text-white mb-2">Create Account</h2>
            <p className="text-muted small">Join the elite typists today</p>
          </div>

          {errorMessage && (
            <div className="alert alert-danger py-2 text-center small mb-4" role="alert">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <div className="mb-4">
              <label className="form-label text-muted small fw-bold text-uppercase tracking-wider">Username</label>
              <input
                type="text"
                className="form-control bg-dark border-0 text-white py-3 shadow-none"
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.5) !important' }}
                placeholder="Full Name"
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label text-muted small fw-bold text-uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                className="form-control bg-dark border-0 text-white py-3 shadow-none"
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.5) !important' }}
                placeholder="name@example.com"
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="mb-5">
              <label className="form-label text-muted small fw-bold text-uppercase tracking-wider">Secure Password</label>
              <input
                type="password"
                className="form-control bg-dark border-0 text-white py-3 shadow-none"
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.5) !important' }}
                placeholder="••••••••"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-cyber w-100 py-3 mb-4" disabled={loading}>
              {loading ? 'Creating Account...' : 'Get Started'}
            </button>
          </form>

          <div className="text-center">
            <p className="text-muted small mb-0">
              Already a member?{' '}
              <Link to="/login" className="text-white fw-bold text-decoration-none border-bottom border-primary pb-1">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;