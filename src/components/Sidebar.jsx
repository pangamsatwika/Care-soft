import { Link } from 'react-router-dom';
import { HeartPulse, Home, LogOut, X } from 'lucide-react';
import { getInitials } from '../utils/appointmentUtils';
import { getDoctorPhoto } from '../utils/doctorAvatars';

export default function Sidebar({
  user,
  items,
  activeTab,
  onSelectTab,
  onLogout,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && <div className="cs-sidebar-backdrop d-lg-none" onClick={onClose} />}

      <aside className={`cs-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cs-sidebar-brand d-flex align-items-center justify-content-between">
          <Link to="/" className="cs-brand text-white" onClick={onClose}>
            <span className="cs-brand-mark">
              <HeartPulse size={20} strokeWidth={2.4} />
            </span>
            <span>
              CARE<span className="accent">SOFT</span>
            </span>
          </Link>
          <button
            type="button"
            className="btn btn-sm text-white d-lg-none p-1"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {user && (
          <div className="cs-sidebar-user d-flex align-items-center gap-2">
            {user.role === 'doctor' && getDoctorPhoto(user) ? (
              <img
                src={getDoctorPhoto(user)}
                alt={user.name}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  objectFit: 'cover',
                  objectPosition: 'top center',
                  border: '1.5px solid rgba(94, 234, 212, 0.5)',
                  background: '#e6f7f5',
                  flexShrink: 0,
                }}
              />
            ) : (
              <div
                className="cs-avatar-circle"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  fontSize: '0.88rem',
                  background: user.avatarColor || 'linear-gradient(135deg, #0d9488, #0284c7)',
                }}
              >
                {getInitials(user.name)}
              </div>
            )}
            <div className="min-w-0">
              <div className="fw-semibold text-white text-truncate small">{user.name}</div>
              <div className="text-capitalize" style={{ fontSize: '0.74rem', color: '#99f6e4' }}>
                {user.role === 'doctor' ? user.specialization || 'Doctor' : 'Patient Portal'}
              </div>
            </div>
          </div>
        )}

        <nav className="px-3 py-3 flex-grow-1">
          <div
            className="text-uppercase fw-bold px-2 mb-2"
            style={{ fontSize: '0.68rem', letterSpacing: '0.08em', color: 'rgba(226,238,247,0.48)' }}
          >
            Navigation
          </div>

          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`cs-sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose?.();
                }}
              >
                <span className="d-flex align-items-center gap-2">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className="badge rounded-pill"
                    style={{
                      background: isActive ? '#ffffff' : '#0d9488',
                      color: isActive ? '#0b2545' : '#ffffff',
                      fontSize: '0.7rem',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-3 pb-4 pt-2 border-top border-light border-opacity-10">
          <Link to="/" className="cs-sidebar-link" onClick={onClose}>
            <span className="d-flex align-items-center gap-2">
              <Home size={18} />
              <span>Back to Website</span>
            </span>
          </Link>
          <button
            type="button"
            className="cs-sidebar-link logout"
            onClick={() => {
              onClose?.();
              onLogout();
            }}
          >
            <span className="d-flex align-items-center gap-2">
              <LogOut size={18} />
              <span>Logout</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
