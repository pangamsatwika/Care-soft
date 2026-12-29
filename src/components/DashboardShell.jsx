import { Link, useNavigate } from 'react-router-dom';
import { Bell, HeartPulse, Home, LogOut } from 'lucide-react';
import { getInitials } from '../utils/appointmentUtils';
import { getDoctorPhoto } from '../utils/doctorAvatars';

export default function DashboardShell({
  user,
  roleLabel,
  items,
  activeTab,
  onSelectTab,
  onLogout,
  unreadCount = 0,
  onBellClick,
  primaryAction,
  children,
}) {
  const navigate = useNavigate();
  const doctorPhoto = user?.role === 'doctor' ? getDoctorPhoto(user) : null;

  const handleGoHome = () => {
    navigate('/');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  return (
    <div className="cs-workspace-shell">
      {/* Top Header + Horizontal Tab Navigation */}
      <header className="cs-workspace-header">
        <div className="container-xl">
          {/* Row 1: Brand & Controls */}
          <div className="cs-workspace-topbar">
            <div className="d-flex align-items-center gap-3 min-w-0">
              <Link to="/" className="cs-brand text-decoration-none flex-shrink-0">
                <span className="cs-brand-mark" style={{ width: 38, height: 38 }}>
                  <HeartPulse size={20} strokeWidth={2.4} />
                </span>
                <span>
                  CARE<span className="accent">SOFT</span>
                </span>
              </Link>
              <span className="cs-workspace-role-pill d-none d-sm-inline-flex">
                {roleLabel}
              </span>
            </div>

            <div className="d-flex align-items-center gap-2 gap-sm-3">
              <button
                type="button"
                onClick={handleGoHome}
                className="btn btn-cs-outline py-2 px-3 d-inline-flex small text-nowrap"
                title="Go to Home Page"
              >
                <Home size={16} />
                <span>Website</span>
              </button>

              <button
                type="button"
                className="btn btn-cs-outline cs-dash-bell-btn me-0"
                onClick={onBellClick}
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="cs-dash-bell-badge">{unreadCount}</span>
                )}
              </button>

              {user && (
                <div className="cs-workspace-user d-none d-lg-flex align-items-center gap-2">
                  {doctorPhoto ? (
                    <img
                      src={doctorPhoto}
                      alt={user.name}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        objectFit: 'cover',
                        objectPosition: 'top center',
                      }}
                    />
                  ) : (
                    <div
                      className="cs-avatar-circle"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        fontSize: '0.78rem',
                        boxShadow: 'none',
                        background:
                          user.avatarColor || 'linear-gradient(135deg, #0d9488, #0284c7)',
                      }}
                    >
                      {getInitials(user.name)}
                    </div>
                  )}
                  <div className="lh-sm min-w-0">
                    <div className="fw-bold small text-truncate" style={{ color: '#0b2545', maxWidth: 150 }}>
                      {user.name}
                    </div>
                    <div className="text-muted text-truncate" style={{ fontSize: '0.72rem', maxWidth: 150 }}>
                      {user.role === 'doctor' ? user.specialization || 'Doctor' : user.email}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="btn btn-outline-danger py-2 px-3 rounded-3 fw-semibold d-inline-flex align-items-center gap-1 small text-nowrap"
                onClick={onLogout}
              >
                <LogOut size={16} />
                <span className="d-none d-sm-inline">Logout</span>
              </button>
            </div>
          </div>

          {/* Row 2: Horizontal Scrollable Pill Tabs */}
          <div className="cs-workspace-nav-wrap d-flex align-items-center justify-content-between gap-3">
            <nav className="cs-workspace-nav" aria-label="Dashboard navigation">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`cs-workspace-tab ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectTab(item.id)}
                  >
                    <Icon size={16} className="flex-shrink-0" />
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span className={`cs-tab-badge ${isActive ? 'active' : ''}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {primaryAction && (
              <div className="d-none d-xl-block flex-shrink-0">{primaryAction}</div>
            )}
          </div>
        </div>
      </header>

      {/* Main Full-Width Content Canvas */}
      <main className="cs-workspace-main">
        <div className="container-xl cs-fade-in">{children}</div>
      </main>
    </div>
  );
}
