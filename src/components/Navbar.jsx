import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Package, Search, ShieldCheck, ShoppingBag, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : '/');
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-logo">
          KANSO <span>Studio Goods</span>
        </Link>

        <form className="header-search" onSubmit={handleSearch}>
          <Search size={16} className="search-icon" />
          <input
            type="search"
            placeholder="Search headphones, apparel, home..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search products"
          />
        </form>

        <nav className="header-actions">
          <Link to="/" className={`nav-pill ${location.pathname === '/' ? 'active' : ''}`}>
            Shop
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/orders"
                className={`nav-pill ${location.pathname.startsWith('/orders') ? 'active' : ''}`}
              >
                <Package size={15} />
                Orders
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className={`nav-pill ${location.pathname === '/admin' ? 'active' : ''}`}
                >
                  <ShieldCheck size={15} />
                  Admin
                </Link>
              )}

              <Link
                to="/profile"
                className={`nav-pill ${location.pathname === '/profile' ? 'active' : ''}`}
              >
                <User size={15} />
                {user.name.split(' ')[0]}
              </Link>

              <button
                type="button"
                className="nav-pill"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className={`nav-pill ${location.pathname === '/login' ? 'active' : ''}`}
            >
              <User size={15} />
              Sign in
            </Link>
          )}

          <button
            type="button"
            className="cart-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open shopping cart"
          >
            <ShoppingBag size={16} />
            <span>Cart</span>
            <span className="cart-badge">{cart.itemCount}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
