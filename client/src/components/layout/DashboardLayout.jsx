import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, GraduationCap, Search, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../common/Button';
import './DashboardLayout.scss';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getMenuItems = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { path: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
          { path: '/admin/users', label: 'Users', Icon: Users },
          { path: '/admin/courses', label: 'Courses', Icon: BookOpen }
        ];
      case 'instructor':
        return [
          { path: '/instructor/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
          { path: '/instructor/courses', label: 'My Courses', Icon: BookOpen },
          { path: '/instructor/students', label: 'Students', Icon: Users }
        ];
      case 'student':
        return [
          { path: '/student/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
          { path: '/student/courses', label: 'Browse Courses', Icon: Search },
          { path: '/student/my-courses', label: 'My Courses', Icon: GraduationCap }
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <nav className="dashboard-nav">
          {menuItems.map((item) => {
            const Icon = item.Icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`dashboard-nav-item ${
                  location.pathname === item.path ? 'active' : ''
                }`}
              >
                <Icon className="dashboard-nav-icon" size={20} />
                <span className="dashboard-nav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <Button variant="outline" fullWidth onClick={logout}>
            <LogOut size={18} />
            <span>Logout</span>
          </Button>
        </div>
      </aside>
      <main className="dashboard-main">
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
};

export default DashboardLayout;
