import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const LoginRegister = () => {
  const { user, login, register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // If already logged in, redirect away
  const redirect = searchParams.get('redirect') || '/';

  useEffect(() => {
    if (user) {
      navigate(redirect);
    }
  }, [user, navigate, redirect]);

  const [isLogin, setIsLogin] = useState(true);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI state
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isLogin) {
      if (!email || !password) {
        setErrorMsg('Please fill in all fields');
        return;
      }

      setLoading(true);
      const res = await login(email, password);
      setLoading(false);

      if (!res.success) {
        setErrorMsg(res.error || 'Login failed. Please check your credentials.');
      }
    } else {
      if (!name || !email || !password || !confirmPassword) {
        setErrorMsg('Please fill in all fields');
        return;
      }

      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match');
        return;
      }

      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters');
        return;
      }

      setLoading(true);
      const res = await register(name, email, password);
      setLoading(false);

      if (!res.success) {
        setErrorMsg(res.error || 'Registration failed.');
      }
    }
  };

  const toggleForm = () => {
    setIsLogin(!isLogin);
    setErrorMsg('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="login-register-page">
      <div className="auth-card-container">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(true);
                setErrorMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${!isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(false);
                setErrorMsg('');
              }}
            >
              Register
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="auth-subtitle">
              {isLogin ? 'Sign in to access your orders and checkout' : 'Join us to store cart items and order histories'}
            </p>

            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

            {!isLogin && (
              <div className="form-group">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  type="text"
                  id="auth-name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="auth-email">Email Address</label>
              <input
                type="email"
                id="auth-email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Password</label>
              <input
                type="password"
                id="auth-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {!isLogin && (
              <div className="form-group">
                <label htmlFor="auth-confirm-password">Confirm Password</label>
                <input
                  type="password"
                  id="auth-confirm-password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required={!isLogin}
                />
              </div>
            )}

            <button type="submit" className="btn-auth-submit" disabled={loading}>
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Register'}
            </button>
          </form>

          <div className="auth-footer-toggle">
            {isLogin ? (
              <p>
                New to ElectroShop?{' '}
                <button type="button" onClick={toggleForm}>
                  Create an account
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button type="button" onClick={toggleForm}>
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Info panel for demo credentials */}
        <div className="demo-credentials-card">
          <h4>💡 Demo Credentials</h4>
          <div className="demo-grid">
            <div>
              <strong>Regular User:</strong>
              <p>Email: <code>user@example.com</code></p>
              <p>Password: <code>user123456</code></p>
            </div>
            <div>
              <strong>Admin User:</strong>
              <p>Email: <code>admin@example.com</code></p>
              <p>Password: <code>admin123456</code></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
