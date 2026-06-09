// Update your Navbar component to include new pages
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import './navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  // Close menu when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isMenuOpen && !e.target.closest('.navbar-nav') && !e.target.closest('.menu-toggle')) {
        setIsMenuOpen(false);
      }
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    document.addEventListener('click', handleClickOutside);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

 return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <Link to="/" className="navbar-brand">
          DocStoreX
        </Link>
        
        {/* Mobile Menu Toggle */}
        <button 
          className={`menu-toggle ${isMenuOpen ? 'active' : ''}`}
          onClick={toggleMenu}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        
        {/* Navigation Menu */}
        <ul className={`navbar-nav ${isMenuOpen ? 'active' : ''}`}>
          <li style={{ '--item-index': 0 }}>
            <Link to="/" className={isActive('/')} onClick={() => setIsMenuOpen(false)}>
              Home
            </Link>
          </li>
          
          <li style={{ '--item-index': 1 }}>
            <Link to="/about" className={isActive('/about')} onClick={() => setIsMenuOpen(false)}>
              About
            </Link>
          </li>
          
          <li style={{ '--item-index': 2 }}>
            <Link to="/testimonials" className={isActive('/testimonials')} onClick={() => setIsMenuOpen(false)}>
              Testimonials
            </Link>
          </li>
          
          {user ? (
            <>
              {user.role === 'admin' ? (
                <li style={{ '--item-index': 3 }}>
                  <Link to="/admin" className={isActive('/admin')} onClick={() => setIsMenuOpen(false)}>
                    Admin Dashboard
                  </Link>
                </li>
              ) : (
                <>
                  <li style={{ '--item-index': 3 }}>
                    <Link to="/dashboard" className={isActive('/dashboard')} onClick={() => setIsMenuOpen(false)}>
                      Dashboard
                    </Link>
                  </li>
                  <li style={{ '--item-index': 4 }}>
                    <Link to="/upload-certificate" className={isActive('/upload-certificate')} onClick={() => setIsMenuOpen(false)}>
                      Upload Certificate
                    </Link>
                  </li>
                  <li style={{ '--item-index': 5 }}>
                    <Link to="/my-certificates" className={isActive('/my-certificates')} onClick={() => setIsMenuOpen(false)}>
                      My Certificates
                    </Link>
                  </li>
                </>
              )}
              <li className="user-info" style={{ '--item-index': 6 }}>
                <span title={user.name}>Welcome, {user.name}</span>
                <button 
                  onClick={handleLogout} 
                  className="logout-btn"
                  aria-label="Logout"
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li style={{ '--item-index': 3 }}>
                <Link to="/login" className={isActive('/login')} onClick={() => setIsMenuOpen(false)}>
                  Login
                </Link>
              </li>
              <li style={{ '--item-index': 4 }}>
                <Link to="/register" className={isActive('/register')} onClick={() => setIsMenuOpen(false)}>
                  Register
                </Link>
              </li>
            </>
          )}
          
          <li style={{ '--item-index': 7 }}>
            <Link to="/contact" className={isActive('/contact')} onClick={() => setIsMenuOpen(false)}>
              Contact
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};
export default Navbar;