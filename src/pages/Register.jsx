import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  User,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { validateEmail } from '../utils/auth';
import { SPECIALIZATIONS } from '../utils/localStorage';
import FeedbackModal from '../components/FeedbackModal';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  // Doctor fields
  specialization: SPECIALIZATIONS[0],
  experience: '',
  qualification: '',
  // Patient fields
  age: '',
  gender: 'Female',
};

export default function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  const { register } = useApp();

  const [role, setRole] = useState(location.state?.role === 'doctor' ? 'doctor' : 'patient');
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [modal, setModal] = useState({ open: false, type: 'success', title: '', message: '' });

  const isDoctor = role === 'doctor';

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name is required (at least 2 characters).';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!validateEmail(form.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters long.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    if (isDoctor) {
      if (!form.specialization) {
        next.specialization = 'Please select a medical specialization.';
      }
      if (!form.experience || Number(form.experience) < 0 || Number(form.experience) > 70) {
        next.experience = 'Enter valid years of experience (0–70).';
      }
      if (!form.qualification.trim()) {
        next.qualification = 'Qualification is required (e.g., MBBS, MD).';
      }
    } else {
      if (!form.age || Number(form.age) < 1 || Number(form.age) > 120) {
        next.age = 'Please enter a valid age (1–120).';
      }
      if (!form.gender) {
        next.gender = 'Please select your gender.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const result = register({
      ...form,
      role,
    });

    if (!result.ok) {
      setErrors((prev) => ({ ...prev, email: result.error }));
      setModal({
        open: true,
        type: 'error',
        title: 'Registration Failed',
        message: result.error,
      });
      return;
    }

    setModal({
      open: true,
      type: 'success',
      title: `${isDoctor ? 'Doctor' : 'Patient'} Account Created!`,
      message: isDoctor
        ? `Welcome to CARESOFT, ${result.user.name}. Your doctor account has been saved and starter availability has been created. Please sign in to open your Doctor Dashboard.`
        : `Welcome to CARESOFT, ${result.user.name}. Your patient account has been created successfully. Please sign in to book your first appointment.`,
    });
  };

  const handleModalClose = () => {
    const wasSuccess = modal.type === 'success';
    setModal((prev) => ({ ...prev, open: false }));
    if (wasSuccess) {
      navigate('/login', { state: { registeredEmail: form.email.trim().toLowerCase() } });
    }
  };

  return (
    <div className="cs-auth-wrapper d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-10">
            <div className="cs-auth-card cs-fade-in">
              <div className="row g-0">
                {/* Aside panel */}
                <div className="col-lg-4 cs-auth-aside d-flex flex-column justify-content-between">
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

                    <h3 className="text-white fw-bold mb-3">
                      {isDoctor ? 'Join Our Medical Team' : 'Start Your Care Journey'}
                    </h3>
                    <p className="opacity-75 small mb-4" style={{ lineHeight: 1.65 }}>
                      {isDoctor
                        ? 'Set your availability directly on a monthly calendar, review incoming patient requests, and confirm or decline slots in one click.'
                        : 'Browse registered specialists, view open time slots in real time, and get instant notifications as soon as your doctor responds.'}
                    </p>

                    <div className="d-flex flex-column gap-3 small">
                      {(isDoctor
                        ? [
                            'Interactive monthly availability calendar',
                            'Automatic slot locking upon acceptance',
                            'Dedicated Appointment Requests console',
                          ]
                        : [
                            'Live doctor calendar & open time slots',
                            'Double-booking prevention guaranteed',
                            'Real-time confirmation & rejection alerts',
                          ]
                      ).map((point) => (
                        <div key={point} className="d-flex align-items-start gap-2">
                          <CheckCircle2 size={17} color="#5eead4" className="flex-shrink-0 mt-1" />
                          <span className="opacity-90">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-top border-light border-opacity-25 small d-flex align-items-center gap-2 opacity-75">
                    <ShieldCheck size={17} color="#5eead4" />
                    <span>Secure account registration</span>
                  </div>
                </div>

                {/* Form panel */}
                <div className="col-lg-8 p-4 p-md-5">
                  <div className="mb-4">
                    <h2 className="fw-bold mb-1">Create Your Account</h2>
                    <p className="text-secondary small mb-3">
                      Choose your role below to switch the registration form dynamically.
                    </p>

                    <div className="cs-role-switcher" role="tablist" aria-label="Registration role selector">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isDoctor}
                        className={`cs-role-btn ${isDoctor ? 'active' : ''}`}
                        onClick={() => handleRoleSwitch('doctor')}
                      >
                        <Stethoscope size={18} />
                        <span>Doctor Registration</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={!isDoctor}
                        className={`cs-role-btn ${!isDoctor ? 'active' : ''}`}
                        onClick={() => handleRoleSwitch('patient')}
                      >
                        <User size={18} />
                        <span>Patient Registration</span>
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="reg-name" className="cs-form-label">
                          {isDoctor ? 'Doctor Full Name *' : 'Full Name *'}
                        </label>
                        <input
                          id="reg-name"
                          name="name"
                          type="text"
                          className={`form-control cs-form-control ${errors.name ? 'is-invalid' : ''}`}
                          placeholder={isDoctor ? 'e.g. Dr. Ravi Kumar' : 'e.g. John Doe'}
                          value={form.name}
                          onChange={handleChange}
                        />
                        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="reg-email" className="cs-form-label">Email Address *</label>
                        <input
                          id="reg-email"
                          name="email"
                          type="email"
                          className={`form-control cs-form-control ${errors.email ? 'is-invalid' : ''}`}
                          placeholder="name@example.com"
                          value={form.email}
                          onChange={handleChange}
                        />
                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="reg-phone" className="cs-form-label">Phone Number *</label>
                        <input
                          id="reg-phone"
                          name="phone"
                          type="tel"
                          className={`form-control cs-form-control ${errors.phone ? 'is-invalid' : ''}`}
                          placeholder="+1 (555) 234-5678"
                          value={form.phone}
                          onChange={handleChange}
                        />
                        {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                      </div>

                      {isDoctor ? (
                        <>
                          <div className="col-md-6">
                            <label htmlFor="reg-specialization" className="cs-form-label">
                              Medical Specialization *
                            </label>
                            <select
                              id="reg-specialization"
                              name="specialization"
                              className={`form-select cs-form-select ${errors.specialization ? 'is-invalid' : ''}`}
                              value={form.specialization}
                              onChange={handleChange}
                            >
                              {SPECIALIZATIONS.map((spec) => (
                                <option key={spec} value={spec}>
                                  {spec}
                                </option>
                              ))}
                            </select>
                            {errors.specialization && (
                              <div className="invalid-feedback">{errors.specialization}</div>
                            )}
                          </div>

                          <div className="col-md-6">
                            <label htmlFor="reg-experience" className="cs-form-label">
                              Years of Experience *
                            </label>
                            <input
                              id="reg-experience"
                              name="experience"
                              type="number"
                              min="0"
                              max="70"
                              className={`form-control cs-form-control ${errors.experience ? 'is-invalid' : ''}`}
                              placeholder="e.g. 10"
                              value={form.experience}
                              onChange={handleChange}
                            />
                            {errors.experience && <div className="invalid-feedback">{errors.experience}</div>}
                          </div>

                          <div className="col-md-6">
                            <label htmlFor="reg-qualification" className="cs-form-label">
                              Qualification *
                            </label>
                            <input
                              id="reg-qualification"
                              name="qualification"
                              type="text"
                              className={`form-control cs-form-control ${errors.qualification ? 'is-invalid' : ''}`}
                              placeholder="e.g. MBBS, MD (Cardiology)"
                              value={form.qualification}
                              onChange={handleChange}
                            />
                            {errors.qualification && (
                              <div className="invalid-feedback">{errors.qualification}</div>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="col-md-3 col-6">
                            <label htmlFor="reg-age" className="cs-form-label">Age *</label>
                            <input
                              id="reg-age"
                              name="age"
                              type="number"
                              min="1"
                              max="120"
                              className={`form-control cs-form-control ${errors.age ? 'is-invalid' : ''}`}
                              placeholder="e.g. 28"
                              value={form.age}
                              onChange={handleChange}
                            />
                            {errors.age && <div className="invalid-feedback">{errors.age}</div>}
                          </div>

                          <div className="col-md-3 col-6">
                            <label htmlFor="reg-gender" className="cs-form-label">Gender *</label>
                            <select
                              id="reg-gender"
                              name="gender"
                              className={`form-select cs-form-select ${errors.gender ? 'is-invalid' : ''}`}
                              value={form.gender}
                              onChange={handleChange}
                            >
                              <option value="Female">Female</option>
                              <option value="Male">Male</option>
                              <option value="Other">Other</option>
                            </select>
                            {errors.gender && <div className="invalid-feedback">{errors.gender}</div>}
                          </div>
                        </>
                      )}

                      <div className="col-md-6">
                        <label htmlFor="reg-password" className="cs-form-label">Password *</label>
                        <div className="input-group">
                          <input
                            id="reg-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            className={`form-control cs-form-control rounded-end-0 ${errors.password ? 'is-invalid' : ''}`}
                            placeholder="Minimum 6 characters"
                            value={form.password}
                            onChange={handleChange}
                          />
                          <button
                            type="button"
                            className="btn btn-outline-secondary border rounded-end-3"
                            style={{ borderColor: '#dce8f0' }}
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                          {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
                        </div>
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="reg-confirm" className="cs-form-label">Confirm Password *</label>
                        <div className="input-group">
                          <input
                            id="reg-confirm"
                            name="confirmPassword"
                            type={showConfirm ? 'text' : 'password'}
                            className={`form-control cs-form-control rounded-end-0 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                            placeholder="Re-enter password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                          />
                          <button
                            type="button"
                            className="btn btn-outline-secondary border rounded-end-3"
                            style={{ borderColor: '#dce8f0' }}
                            onClick={() => setShowConfirm((s) => !s)}
                            aria-label="Toggle confirm password visibility"
                          >
                            {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                          {errors.confirmPassword && (
                            <div className="invalid-feedback d-block">{errors.confirmPassword}</div>
                          )}
                        </div>
                      </div>

                      <div className="col-12 pt-2">
                        <button type="submit" className="btn btn-cs-primary w-100 py-3">
                          <UserPlus size={19} />
                          <span>Complete {isDoctor ? 'Doctor' : 'Patient'} Registration</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="text-center mt-4 small text-secondary">
                    Already registered with CARESOFT?{' '}
                    <Link to="/login" className="fw-bold" style={{ color: '#0d9488' }}>
                      Log in here
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FeedbackModal
        open={modal.open}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        primaryLabel={modal.type === 'success' ? 'Proceed to Login' : 'Try Again'}
        onPrimary={handleModalClose}
      />
    </div>
  );
}
