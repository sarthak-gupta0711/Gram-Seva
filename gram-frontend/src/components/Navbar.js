import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import Login from "./Login";
import Signup from "./Signup";

export default function Navbar() {
  const { t, language, toggleLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  return (
    <>
      <nav className="navbar">
        <div className="container">
          <div className="nav-content">
            <Link to="/" className="logo">
              GramSeva
            </Link>
            <ul className="nav-links">
              <li><Link to="/dashboard">{t('dashboard')}</Link></li>
              <li><Link to="/track">{t('trackRequest')}</Link></li>
              <li><Link to="/analytics">{t('analytics')}</Link></li>
              <li><Link to="/help">{t('help')}</Link></li>
              <li><Link to="/community">{t('community')}</Link></li>
            </ul>
            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              <button
                onClick={toggleLanguage}
                style={{
                  background: 'none',
                  border: '1px solid #2d5016',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  color: '#2d5016',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                {language === 'en' ? 'हिं' : 'EN'}
              </button>
              
              {user ? (
                <div className="user-profile" onClick={() => setShowUserMenu(!showUserMenu)}>
                  <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
                  <span>{user.name}</span>
                  <span>&#x25BC;</span>
                  {showUserMenu && (
                    <div className="user-menu">
                      <div className="user-info">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                        <span className="user-role">{user.role}</span>
                      </div>
                      <button onClick={handleLogout} className="logout-btn">
                        {t('logout')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="auth-buttons">
                  <button 
                    className="btn-secondary"
                    onClick={() => setShowLogin(true)}
                  >
                    {t('login')}
                  </button>
                  <button 
                    className="btn-primary"
                    onClick={() => setShowSignup(true)}
                  >
                    {t('signUp')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showLogin && (
        <Login 
          onClose={() => setShowLogin(false)}
          onSwitchToSignup={() => {
            setShowLogin(false);
            setShowSignup(true);
          }}
        />
      )}

      {showSignup && (
        <Signup 
          onClose={() => setShowSignup(false)}
          onSwitchToLogin={() => {
            setShowSignup(false);
            setShowLogin(true);
          }}
        />
      )}
    </>
  );
}
