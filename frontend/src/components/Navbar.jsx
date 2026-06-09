import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/?keyword=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/');
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-accent">Electro</span>Shop
        </Link>

        <form className="navbar-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products, brands, and categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button type="button" className="search-clear-btn" onClick={handleClearSearch}>
              &times;
            </button>
          )}
          <button type="submit" className="search-btn">
            Search
          </button>
        </form>

        <div className="navbar-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>

          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              className={`nav-link admin-link ${location.pathname === '/admin' ? 'active' : ''}`}
            >
              Admin Board
            </Link>
          )}

          {user && (
            <Link
              to="/orders"
              className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}
            >
              Orders
            </Link>
          )}

          <Link
            to="/cart"
            className={`nav-link nav-cart ${location.pathname === '/cart' ? 'active' : ''}`}
          >
            <span className="cart-icon">🛒</span>
            <span className="cart-text">Cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="nav-user-menu">
              <span className="nav-user-welcome">Hi, {user.name.split(' ')[0]}</span>
              <button onClick={logout} className="nav-logout-btn">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="nav-login-btn">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
