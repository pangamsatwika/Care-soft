import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronUp,
  HeartPulse,
  MailOpen,
  Map,
  PhoneCall,
} from 'lucide-react';
import { HOSPITAL_CONTACT } from '../data/siteData';
import { readStorage, writeStorage } from '../utils/localStorage';
import { validateEmail } from '../utils/auth';

const CURRENT_YEAR = new Date().getFullYear();
const SUBSCRIBERS_KEY = 'caresoft_subscribers';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !validateEmail(trimmed)) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    const existing = readStorage(SUBSCRIBERS_KEY, []);
    if (existing.includes(trimmed)) {
      setFeedback({ type: 'info', text: 'You are already subscribed to CARESOFT updates.' });
      return;
    }

    writeStorage(SUBSCRIBERS_KEY, [...existing, trimmed]);
    setEmail('');
    setFeedback({ type: 'success', text: 'Subscribed successfully! Thank you for joining us.' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="cs-footer-v2 mt-auto position-relative overflow-hidden">
      {/* Subtle hexagon molecular pattern top-right */}
      <svg
        className="cs-footer-pattern"
        viewBox="0 0 600 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g stroke="rgba(125, 211, 252, 0.14)" strokeWidth="2.5">
          <polygon points="340,20 375,0 410,20 410,60 375,80 340,60" fill="rgba(13, 148, 136, 0.08)" />
          <polygon points="410,20 445,0 480,20 480,60 445,80 410,60" fill="rgba(2, 132, 199, 0.1)" />
          <polygon points="480,20 515,0 550,20 550,60 515,80 480,60" fill="rgba(94, 234, 212, 0.05)" />
          <polygon points="375,80 410,60 445,80 445,120 410,140 375,120" fill="rgba(13, 148, 136, 0.07)" />
          <polygon points="445,80 480,60 515,80 515,120 480,140 445,120" fill="rgba(2, 132, 199, 0.05)" />
          <polygon points="515,80 550,60 585,80 585,120 550,140 515,120" fill="rgba(94, 234, 212, 0.09)" />
          <polygon points="305,80 340,60 375,80 375,120 340,140 305,120" />
          <polygon points="270,20 305,0 340,20 340,60 305,80 270,60" />
          <polygon points="480,140 515,120 550,140 550,180 515,200 480,180" fill="rgba(13, 148, 136, 0.06)" />
          <polygon points="550,140 585,120 620,140 620,180 585,200 550,180" fill="rgba(2, 132, 199, 0.08)" />
          <polygon points="410,140 445,120 480,140 480,180 445,200 410,180" />
          <line x1="210" y1="0" x2="270" y2="20" />
          <line x1="180" y1="50" x2="270" y2="60" />
        </g>
      </svg>

      <div className="container position-relative" style={{ zIndex: 2 }}>
        {/* Top Highlighted Contact Banner */}
        <div className="cs-footer-banner">
          <div className="row g-4 align-items-center">
            <div className="col-lg-3">
              <Link to="/" className="cs-footer-brand text-decoration-none">
                <span className="cs-footer-brand-icon">
                  <HeartPulse size={24} strokeWidth={2.5} />
                </span>
                <span className="cs-footer-brand-text">
                  CARE<span className="accent">SOFT</span>
                </span>
              </Link>
            </div>

            <div className="col-md-6 col-lg-5 cs-footer-banner-divider">
              <div className="d-flex align-items-center gap-3">
                <MailOpen size={30} strokeWidth={1.6} className="cs-footer-banner-icon flex-shrink-0" />
                <div className="small lh-base">
                  <div className="text-white">
                    <span className="opacity-90">Main Email : </span>
                    <a href={`mailto:${HOSPITAL_CONTACT.email}`} className="cs-footer-inline-link">
                      {HOSPITAL_CONTACT.email}
                    </a>
                  </div>
                  <div className="text-white">
                    <span className="opacity-90">Inquiries : </span>
                    <a href="mailto:info@caresoft.com" className="cs-footer-inline-link">
                      info@caresoft.com
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="d-flex align-items-center gap-3">
                <PhoneCall size={29} strokeWidth={1.6} className="cs-footer-banner-icon flex-shrink-0" />
                <div className="small lh-base">
                  <div className="text-white">
                    <span className="opacity-90">Office Telephone : </span>
                    <a href="tel:+15552048800" className="cs-footer-inline-link">
                      {HOSPITAL_CONTACT.phone}
                    </a>
                  </div>
                  <div className="text-white">
                    <span className="opacity-90">Emergency : </span>
                    <a href="tel:+15559114400" className="cs-footer-inline-link">
                      {HOSPITAL_CONTACT.emergencyPhone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main 4-Column Content */}
        <div className="row g-4 py-5">
          {/* About Us */}
          <div className="col-md-6 col-lg-3">
            <h5 className="cs-footer-heading">About Us</h5>
            <p className="cs-footer-copy mb-4">
              {HOSPITAL_CONTACT.tagline} Modern, compassionate care connecting patients and specialists effortlessly.
            </p>
            <div className="d-flex align-items-start gap-3">
              <Map size={28} strokeWidth={1.6} className="flex-shrink-0 mt-1" style={{ color: '#5eead4' }} />
              <div className="cs-footer-copy mb-0">
                420 Meridian Healthcare Blvd<br />
                Austin, TX 78701
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="col-6 col-md-6 col-lg-3">
            <h5 className="cs-footer-heading">Services</h5>
            <ul className="list-unstyled cs-footer-links mb-0">
              <li><Link to="/?specialization=Cardiology#doctors">Cardiology</Link></li>
              <li><Link to="/?specialization=Neurology#doctors">Neurology</Link></li>
              <li><Link to="/?specialization=Orthopedics#doctors">Orthopedics</Link></li>
              <li><Link to="/?specialization=Dermatology#doctors">Dermatology</Link></li>
              <li><Link to="/?specialization=Pediatrics#doctors">Pediatrics</Link></li>
              <li><Link to="/?specialization=General%20Medicine#doctors">General Medicine</Link></li>
            </ul>
          </div>

          {/* Useful Links */}
          <div className="col-6 col-md-6 col-lg-3">
            <h5 className="cs-footer-heading">Useful Links</h5>
            <ul className="list-unstyled cs-footer-links mb-0">
              <li><Link to="/#about">About Us</Link></li>
              <li><Link to="/#treatments">Our Treatments</Link></li>
              <li><Link to="/#doctors">Available Doctors</Link></li>
              <li><Link to="/register" state={{ role: 'doctor' }}>Join as a Doctor</Link></li>
              <li><Link to="/login">Patient &amp; Doctor Login</Link></li>
              <li><Link to="/#contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Subscribe */}
          <div className="col-md-6 col-lg-3">
            <h5 className="cs-footer-heading">Subscribe</h5>
            <form onSubmit={handleSubscribe} noValidate>
              <input
                type="email"
                className="cs-footer-input mb-3"
                placeholder="Email"
                aria-label="Email address for newsletter"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (feedback.text) setFeedback({ type: '', text: '' });
                }}
              />
              <button type="submit" className="cs-footer-subscribe-btn w-100">
                Subscribe
              </button>
            </form>

            {feedback.text && (
              <div
                className={`small mt-2 fw-medium ${
                  feedback.type === 'success'
                    ? 'text-info'
                    : feedback.type === 'error'
                    ? 'text-warning'
                    : 'text-white opacity-90'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <p className="cs-footer-copy small mt-3 mb-0">
              Get the latest updates via email.<br />
              Any time you may unsubscribe
            </p>
          </div>
        </div>

        {/* Bottom Copyright & Social Row */}
        <div className="cs-footer-bottom d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
          <p className="mb-0 small text-white opacity-90">
            © CARESOFT {CURRENT_YEAR} | All Rights Reserved
          </p>

          <div className="d-flex align-items-center gap-2 cs-footer-social-wrap">
            <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook" className="cs-footer-social">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
              </svg>
            </a>
            <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter" className="cs-footer-social">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M22.162 5.656a8.384 8.384 0 0 1-2.402.658A4.196 4.196 0 0 0 21.6 4c-.82.488-1.719.83-2.656 1.015a4.182 4.182 0 0 0-7.126 3.814 11.874 11.874 0 0 1-8.62-4.37 4.168 4.168 0 0 0-.566 2.103c0 1.45.738 2.731 1.86 3.481a4.168 4.168 0 0 1-1.894-.523v.052a4.185 4.185 0 0 0 3.355 4.101 4.21 4.21 0 0 1-1.89.072A4.185 4.185 0 0 0 7.97 16.65a8.394 8.394 0 0 1-6.191 1.732 11.83 11.83 0 0 0 6.41 1.88c7.693 0 11.9-6.373 11.9-11.9 0-.18-.005-.362-.013-.54a8.496 8.496 0 0 0 2.087-2.165z" />
              </svg>
            </a>
            <a href="#google" onClick={(e) => e.preventDefault()} aria-label="Google" className="cs-footer-social">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.545 10.239v3.821h5.445c-.712 2.315-2.647 3.972-5.445 3.972a6.033 6.033 0 1 1 0-12.064c1.498 0 2.866.549 3.921 1.453l2.814-2.814A9.969 9.969 0 0 0 12.545 2C7.021 2 2.543 6.477 2.543 12s4.478 10 10.002 10c8.396 0 10.249-7.85 9.426-11.748l-9.426-.013z" />
              </svg>
            </a>
            <a href="#linkedin" onClick={(e) => e.preventDefault()} aria-label="LinkedIn" className="cs-footer-social">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
              </svg>
            </a>
            <a href="#pinterest" onClick={(e) => e.preventDefault()} aria-label="Pinterest" className="cs-footer-social">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Floating Scroll-To-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        className="cs-footer-top-btn"
        aria-label="Scroll to top"
        title="Back to top"
      >
        <ChevronUp size={22} strokeWidth={2.4} />
      </button>
    </footer>
  );
}
