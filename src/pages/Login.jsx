import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  Info,
  KeyRound,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resetDemoPassword, validateEmail } from '../utils/auth';
import FeedbackModal from '../components/FeedbackModal';

export default function Login() {
  const { login, pushToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [errorModal, setErrorModal] = useState({
    open: false,
    code: '',
    title: '',
    message: '',
  });

  // Forgot password demo modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotMessage, setForgotMessage] = useState({ type: '', text: '' });

  const infoBanner = location.state?.info;
  const preselectDoctorId = location.state?.preselectDoctorId;

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!email.trim()) {
      next.email = 'Please enter your registered email address.';
    } else if (!validateEmail(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Please enter your password.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const result = login(email, password);
    if (!result.ok) {
      setErrorModal({
        open: true,
        code: result.code,
        title: result.code === 'NOT_FOUND' ? 'Account Not Found' : 'Incorrect Credentials',
        message: result.error,
      });
      return;
    }

    pushToast({
      type: 'success',
      title: `Welcome back, ${result.user.name}!`,
      message:
        result.user.role === 'doctor'
          ? 'Redirecting you to your Doctor Dashboard.'
          : 'Redirecting you to your Patient Dashboard.',
      duration: 4000,
    });

    if (result.user.role === 'doctor') {
      navigate('/doctor-dashboard', { replace: true });
    } else {
      navigate('/patient-dashboard', {
        replace: true,
        state: preselectDoctorId ? { tab: 'book', preselectDoctorId } : undefined,
      });
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!validateEmail(forgotEmail)) {
      setForgotMessage({ type: 'danger', text: 'Please enter a valid registered email.' });
      return;
    }
    if (forgotNewPassword.length < 6) {
      setForgotMessage({ type: 'danger', text: 'New password must be at least 6 characters.' });
      return;
    }
    const res = resetDemoPassword(forgotEmail, forgotNewPassword);
    if (!res.ok) {
      setForgotMessage({ type: 'danger', text: res.error });
      return;
    }
    setForgotMessage({
      type: 'success',
      text: 'Password updated! You can now sign in with your new password.',
    });
    setEmail(forgotEmail);
    setPassword('');
  };

  return (
    <div className="cs-auth-wrapper d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-9 col-lg-10">
            <div className="cs-auth-card cs-fade-in">
              <div className="row g-0">
                <div className="col-md-5 cs-auth-aside d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-inline-flex align-items-center gap-2 mb-4">
                      <span
                        className="rounded-3 d-inline-flex align-items-center justify-content-center"
                        style={{ width: 38, height: 38, background: 'rgba(255,255,255,0.16)' }}
                      >
                        <HeartPulse size={21} color="#5eead4" />
                      </span>
                      <span className="fw-bold fs-5 font-display">CARESOFT</span>
                    </div>

                    <h3 className="text-white fw-bold mb-3">One Unified Login Portal</h3>
                    <p className="opacity-75 small mb-4" style={{ lineHeight: 1.65 }}>
                      Sign in once with your registered email and password. CARESOFT automatically identifies whether
                      you are a <strong>Doctor</strong> or <strong>Patient</strong> and opens the right dashboard.
                    </p>

                    <div className="d-flex flex-column gap-3 small">
                      {[
                        'Automatic role detection for doctors & patients',
                        'Protected dashboard routes with session persistence',
                        'Real-time appointment tracking & notifications',
                      ].map((point) => (
                        <div key={point} className="d-flex align-items-start gap-2">
                          <CheckCircle2 size={17} color="#5eead4" className="flex-shrink-0 mt-1" />
                          <span className="opacity-90">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-top border-light border-opacity-25 small d-flex align-items-center gap-2 opacity-75">
                    <ShieldCheck size={17} color="#5eead4" />
                    <span>Auto role detection enabled</span>
                  </div>
                </div>

                <div className="col-md-7 p-4 p-md-5 d-flex flex-column justify-content-center">
                  <div className="mb-4">
                    <span className="cs-pill-badge teal mb-2">Common Login</span>
                    <h2 className="fw-bold mb-1">Welcome back</h2>
                    <p className="text-secondary small mb-0">
                      Enter your credentials to access your Doctor or Patient Dashboard.
                    </p>
                  </div>

                  {infoBanner && (
                    <div className="alert alert-info d-flex align-items-center gap-2 small py-2 rounded-3">
                      <Info size={16} className="flex-shrink-0" />
                      <span>{infoBanner}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-3">
                      <label htmlFor="login-email" className="cs-form-label">Email Address</label>
                      <input
                        id="login-email"
                        type="email"
                        className={`form-control cs-form-control ${errors.email ? 'is-invalid' : ''}`}
                        placeholder="Enter your registered email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                        }}
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>

                    <div className="mb-2">
                      <label htmlFor="login-password" className="cs-form-label">Password</label>
                      <div className="input-group">
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          className={`form-control cs-form-control rounded-end-0 ${errors.password ? 'is-invalid' : ''}`}
                          placeholder="Enter your password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary border rounded-end-3 d-inline-flex align-items-center gap-1 px-3"
                          style={{ borderColor: '#dce8f0', fontSize: '0.82rem' }}
                          onClick={() => setShowPassword((s) => !s)}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          <span className="d-none d-sm-inline">{showPassword ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>
                      {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
                    </div>

                    <div className="d-flex justify-content-end mb-4">
                      <button
                        type="button"
                        className="btn btn-link p-0 small text-decoration-none fw-semibold"
                        style={{ color: '#0d9488' }}
                        onClick={() => {
                          setForgotEmail(email);
                          setForgotNewPassword('');
                          setForgotMessage({ type: '', text: '' });
                          setForgotOpen(true);
                        }}
                      >
                        Forgot password?
                      </button>
                    </div>

                    <button type="submit" className="btn btn-cs-primary w-100 py-3">
                      <LogIn size={19} />
                      <span>Login to CARESOFT</span>
                    </button>
                  </form>

                  <div className="text-center mt-4 small text-secondary">
                    Don&apos;t have an account yet?{' '}
                    <Link to="/register" className="fw-bold" style={{ color: '#0d9488' }}>
                      Register now
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Popup */}
      <FeedbackModal
        open={errorModal.open}
        type="error"
        title={errorModal.title}
        message={errorModal.message}
        primaryLabel={errorModal.code === 'NOT_FOUND' ? 'Create Account' : 'Try Again'}
        secondaryLabel={errorModal.code === 'NOT_FOUND' ? 'Close' : undefined}
        onSecondary={() => setErrorModal((prev) => ({ ...prev, open: false }))}
        onPrimary={() => {
          const goRegister = errorModal.code === 'NOT_FOUND';
          setErrorModal((prev) => ({ ...prev, open: false }));
          if (goRegister) navigate('/register');
        }}
      />

      {/* Forgot Password Demo Modal */}
      {forgotOpen && (
        <div className="cs-modal-backdrop" role="dialog" aria-modal="true">
          <div className="cs-modal-card text-start">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div
                className="cs-icon-box"
                style={{ width: 42, height: 42, borderRadius: 12, background: '#e6f7f5', color: '#0d9488' }}
              >
                <KeyRound size={20} />
              </div>
              <div>
                <h5 className="fw-bold mb-0">Reset Password</h5>
                <div className="text-muted small">Update your account password</div>
              </div>
            </div>

            {forgotMessage.text && (
              <div className={`alert alert-${forgotMessage.type} small py-2 rounded-3`}>
                {forgotMessage.text}
              </div>
            )}

            <form onSubmit={handleForgotSubmit}>
              <div className="mb-3">
                <label className="cs-form-label">Registered Email</label>
                <input
                  type="email"
                  className="form-control cs-form-control"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="cs-form-label">New Password</label>
                <input
                  type="password"
                  className="form-control cs-form-control"
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                />
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <button
                  type="button"
                  className="btn btn-cs-outline"
                  onClick={() => setForgotOpen(false)}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-cs-primary">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
