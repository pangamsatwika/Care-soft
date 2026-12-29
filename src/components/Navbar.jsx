import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HeartPulse, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'doctors', label: 'Available Doctors' },
  { id: 'treatments', label: 'Treatments' },
  { id: 'contact', label: 'Contact Us' },
];

export default function Navbar() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashboardPath = currentUser?.role === 'doctor' ? '/doctor-dashboard' : '/patient-dashboard';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  const handleSectionClick = (sectionId) => {
    closeMenu();
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const base = import.meta.env.BASE_URL;
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.replaceState(null, '', base);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `${base}#${sectionId}`);
    }
  };

  const activeHash = location.pathname === '/' ? location.hash.replace('#', '') || 'home' : '';

  return (
    <header className={`cs-navbar sticky-top ${scrolled ? 'scrolled' : ''}`}>
      <nav className="navbar navbar-expand-lg py-2 py-lg-3">
        <div className="container">
          <button
            type="button"
            className="cs-brand border-0 bg-transparent p-0"
            onClick={() => handleSectionClick('home')}
          >
            <span className="cs-brand-mark">
              <HeartPulse size={22} strokeWidth={2.4} />
            </span>
            <span>
              CARE<span className="accent">SOFT</span>
            </span>
          </button>

          <button
            className="btn btn-cs-outline d-lg-none px-2 py-2"
            type="button"
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
            <ul className="navbar-nav mx-auto mb-3 mb-lg-0 gap-1 mt-3 mt-lg-0">
              {NAV_SECTIONS.map((item) => (
                <li key={item.id} className="nav-item">
                  <button
                    type="button"
                    className={`nav-link cs-nav-link border-0 bg-transparent w-100 text-start text-lg-center ${
                      activeHash === item.id ? 'active' : ''
                    }`}
                    onClick={() => handleSectionClick(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 pb-2 pb-lg-0">
              {currentUser ? (
                <>
                  <Link
                    to={dashboardPath}
                    className="btn btn-cs-primary py-2 px-3"
                    onClick={closeMenu}
                  >
                    <LayoutDashboard size={17} />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-cs-outline py-2 px-3"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn btn-cs-outline py-2 px-3"
                    onClick={closeMenu}
                  >
                    Register
                  </Link>
                  <Link
                    to="/login"
                    className="btn btn-cs-primary py-2 px-3"
                    onClick={closeMenu}
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
