import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, ArrowLeftRight, Clock,
  User, Shield, LogOut, Landmark
} from 'lucide-react';

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logoutUser(); navigate('/login'); };

  const isAdmin = user?.role === 'ADMIN';

  const initials = user?.fullName
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const getTitle = () => {
    const p = location.pathname;
    if (p.includes('dashboard'))    return 'Dashboard';
    if (p.includes('transactions')) return 'Transactions';
    if (p.includes('transfer'))     return 'Transfer Money';
    if (p.includes('profile'))      return 'My Profile';
    if (p.includes('admin'))        return 'Admin Panel';
    return 'SwiftVault';
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <Landmark size={18} color="white" />
          </div>
          <span className="sidebar-brand-name">SwiftVault</span>
        </div>

        <nav className="sidebar-nav">
          {!isAdmin && (
            <>
              <div className="nav-section-label">Banking</div>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={17} /> Dashboard
              </NavLink>
              <NavLink to="/transfer" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <ArrowLeftRight size={17} /> Transfer
              </NavLink>
              <NavLink to="/transactions" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <Clock size={17} /> Transactions
              </NavLink>
              <div className="nav-section-label">Account</div>
              <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <User size={17} /> Profile
              </NavLink>
            </>
          )}

          {isAdmin && (
            <>
              <div className="nav-section-label">Administration</div>
              <NavLink to="/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <Shield size={17} /> Admin Panel
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-user-info">
            <div className="sidebar-avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sidebar-user-name">{user?.fullName}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
            <button
              onClick={handleLogout}
              className="nav-item"
              style={{ width: 'auto', padding: '6px', marginBottom: 0 }}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <span className="topbar-title">{getTitle()}</span>
          <div className="topbar-actions">
            <span style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
            </span>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}