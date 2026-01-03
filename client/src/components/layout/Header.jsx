import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../common/Button';
import './Header.scss';

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'instructor':
        return '/instructor/dashboard';
      case 'student':
        return '/student/dashboard';
      default:
        return '/';
    }
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="header-logo">
            <BookOpen className="header-logo-icon" size={28} strokeWidth={2} />
            <h2>LMS</h2>
          </Link>

          {isAuthenticated ? (
            <nav className="header-nav">
              <div className="header-user-profile">
                <div className="user-info-text">
                  <span className="username">
                    {user?.firstName} {user?.lastName}
                  </span>
                  <span className="user-role-badge">{user?.role}</span>
                </div>
                <div className="user-avatar">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
              </div>
            </nav>
          ) : (
            <nav className="header-nav">
              <Link to="/login">
                <Button variant="outline" size="small">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="small">
                  Sign Up
                </Button>
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
