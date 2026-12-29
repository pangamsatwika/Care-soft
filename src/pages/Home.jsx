import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Ambulance,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileHeart,
  Filter,
  Mail,
  MapPin,
  Microscope,
  Phone,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Target,
  Telescope,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import DoctorCard from '../components/DoctorCard';
import TreatmentCard from '../components/TreatmentCard';
import FeedbackModal from '../components/FeedbackModal';
import { SPECIALIZATIONS, STORAGE_KEYS, generateId, readStorage, writeStorage } from '../utils/localStorage';
import { validateEmail } from '../utils/auth';
import heroHospitalImg from '../assets/hero-hospital.jpg';
import hospitalCareImg from '../assets/hospital-care.jpg';
import aboutDoctorImg from '../assets/about-banner.png';
import docRaviImg from '../assets/doc-ravi.jpg';
import docPriyaImg from '../assets/doc-priya.jpg';
import docRohanImg from '../assets/doc-rohan.jpg';
import docKavitaImg from '../assets/doc-kavita.jpg';
import {
  HOSPITAL_CONTACT,
  MEDICAL_SERVICES,
  TESTIMONIALS,
  TREATMENTS_DATA,
  WHY_CHOOSE_US,
} from '../data/siteData';

const SERVICE_ICONS = {
  CalendarCheck2,
  Ambulance,
  FileHeart,
  Microscope,
  UserCheck,
  ShieldCheck,
};

export default function Home() {
  const { doctors, availability, currentUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Hero carousel state (manual control, zero transitions)
  const [activeSlide, setActiveSlide] = useState(0);

  // Doctors search & filter state directly on Home (URL query param is the single source of truth)
  const effectiveSpec = searchParams.get('specialization') || 'All';
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      }
    }
  }, [location.hash]);

  // Contact form state directly on Home
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [contactErrors, setContactErrors] = useState({});
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const heroSlides = [
    {
      id: 'slide-care',
      badge: 'Trusted Modern Healthcare',
      titleLine1: 'Your Health,',
      titleHighlight: 'Our Priority.',
      description:
        'Experience calm, connected hospital care at CARESOFT. Discover board-certified specialists, check real-time open slots, and book your visit in seconds.',
      bgImage: hospitalCareImg,
      bgAlt: 'CARESOFT doctors consulting with a patient',
      bgPosition: 'center 25%',
      overlayVariant: 'overlay-teal-light',
      rightMode: 'highlights',
      ctaLabel: 'Book Appointment',
    },
    {
      id: 'slide-facility',
      badge: 'World-Class Medical Center',
      titleLine1: 'Modern Care,',
      titleHighlight: 'Built Around You.',
      description:
        'Step into sunlit, technology-driven clinics spanning eight specialized departments with instant appointment confirmation and live calendar visibility.',
      bgImage: heroHospitalImg,
      bgAlt: 'CARESOFT bright modern hospital atrium',
      bgPosition: 'center center',
      overlayVariant: 'overlay-sky-soft',
      rightMode: 'team',
      ctaLabel: 'Book Appointment',
    },
    {
      id: 'slide-doctors',
      badge: 'Instant Slot Scheduling',
      titleLine1: 'Expert Doctors,',
      titleHighlight: 'Zero Waiting.',
      description:
        'Choose your preferred doctor, select an open date and time slot directly from their live schedule, and receive instant status updates.',
      bgImage: heroHospitalImg,
      bgAlt: 'CARESOFT modern medical center wing',
      bgPosition: 'right center',
      bgMirror: true,
      overlayVariant: 'overlay-teal-light',
      rightMode: 'teamTwo',
      ctaLabel: 'Schedule a Visit',
    },
  ];

  const goPrevSlide = () => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  const goNextSlide = () => setActiveSlide((prev) => (prev + 1) % heroSlides.length);

  const filterOptions = useMemo(() => {
    const dynamicSpecs = doctors.map((d) => d.specialization).filter(Boolean);
    return ['All', ...Array.from(new Set([...SPECIALIZATIONS, ...dynamicSpecs]))];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSpec = effectiveSpec === 'All' || doc.specialization === effectiveSpec;
      const matchesSearch =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        (doc.specialization || '').toLowerCase().includes(query) ||
        (doc.qualification || '').toLowerCase().includes(query);
      return matchesSpec && matchesSearch;
    });
  }, [doctors, searchTerm, effectiveSpec]);

  const scrollToSection = (sectionId, preserveSearch = false) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!preserveSearch) {
        window.history.replaceState(null, '', `${import.meta.env.BASE_URL}#${sectionId}`);
      }
    }
  };

  const handleSpecChange = (spec) => {
    if (spec === 'All') {
      const next = new URLSearchParams(searchParams);
      next.delete('specialization');
      setSearchParams(next, { replace: true });
    } else {
      setSearchParams({ specialization: spec }, { replace: true });
    }
  };

  const handleBookDoctor = (doctor) => {
    if (currentUser?.role === 'patient') {
      navigate('/patient-dashboard', { state: { tab: 'book', preselectDoctorId: doctor.id } });
    } else if (currentUser?.role === 'doctor') {
      navigate('/doctor-dashboard');
    } else {
      navigate('/login', {
        state: {
          info: `Log in as a patient to book an appointment with ${doctor.name}.`,
          preselectDoctorId: doctor.id,
        },
      });
    }
  };

  const handleBookCTA = () => {
    if (currentUser?.role === 'patient') {
      navigate('/patient-dashboard', { state: { tab: 'book' } });
    } else if (currentUser?.role === 'doctor') {
      navigate('/doctor-dashboard');
    } else {
      navigate('/register');
    }
  };

  const handleViewDoctors = (department) => {
    handleSpecChange(department);
    scrollToSection('doctors', true);
  };

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({ ...prev, [name]: value }));
    if (contactErrors[name]) setContactErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!contactForm.name.trim()) nextErrors.name = 'Please enter your full name.';
    if (!contactForm.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!validateEmail(contactForm.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!contactForm.subject.trim()) nextErrors.subject = 'Please add a subject for your inquiry.';
    if (!contactForm.message.trim() || contactForm.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message (at least 10 characters).';
    }
    setContactErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const messages = readStorage(STORAGE_KEYS.MESSAGES, []);
    writeStorage(STORAGE_KEYS.MESSAGES, [
      {
        id: generateId('msg'),
        ...contactForm,
        createdAt: new Date().toISOString(),
      },
      ...messages,
    ]);

    setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setContactModalOpen(true);
  };

  return (
    <div id="home" className="cs-fade-in">
      {/* HERO CAROUSEL */}
      <section className="cs-hero-carousel" aria-label="CARESOFT Featured Highlights Carousel">
        {heroSlides.map((slide, idx) => {
          const isActive = idx === activeSlide;
          return (
            <div
              key={slide.id}
              className={`cs-hero-slide ${isActive ? 'active' : ''}`}
              aria-hidden={!isActive}
            >
              {slide.bgImage ? (
                <img
                  src={slide.bgImage}
                  alt={slide.bgAlt}
                  className={`cs-hero-bg ${slide.bgMirror ? 'mirrored' : ''}`}
                  style={{ objectPosition: slide.bgPosition }}
                />
              ) : (
                <div className="cs-hero-mesh-bg" />
              )}

              <div className={`cs-hero-overlay ${slide.overlayVariant}`} />

              <div className="container cs-hero-content h-100">
                <div className="row align-items-center g-4 g-lg-5 h-100">
                  <div className="col-lg-6">
                    <div className="cs-pill-badge hero mb-3">
                      <Sparkles size={14} />
                      <span>{slide.badge}</span>
                    </div>

                    <h1 className="cs-hero-title">
                      {slide.titleLine1}
                      <br />
                      <span className="teal-glow">{slide.titleHighlight}</span>
                    </h1>

                    <p className="cs-hero-lead mb-4">{slide.description}</p>

                    <div className="d-flex flex-wrap gap-3 mb-4">
                      <button type="button" className="btn btn-cs-primary btn-lg px-4" onClick={handleBookCTA}>
                        <CalendarCheck2 size={20} />
                        <span>{slide.ctaLabel}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-cs-ghost-light btn-lg px-4"
                        onClick={() => scrollToSection('doctors')}
                      >
                        <span>Explore Doctors</span>
                        <ArrowRight size={18} />
                      </button>
                    </div>

                    <div className="row g-3 pt-1">
                      <div className="col-4">
                        <div className="cs-hero-stat-card">
                          <div className="cs-hero-stat-value">{doctors.length}+</div>
                          <div className="cs-hero-stat-label">Active Specialists</div>
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="cs-hero-stat-card">
                          <div className="cs-hero-stat-value">8</div>
                          <div className="cs-hero-stat-label">Departments</div>
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="cs-hero-stat-card">
                          <div className="cs-hero-stat-value">24/7</div>
                          <div className="cs-hero-stat-label">Emergency Care</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right visual per slide */}
                  <div className="col-lg-6 d-none d-lg-flex justify-content-end align-items-center">
                    {slide.rightMode === 'highlights' && (
                      <div className="cs-hero-glass-stack">
                        <div className="cs-hero-glass-tile">
                          <div className="cs-icon-box" style={{ background: '#e6f7f5', color: '#0d9488', width: 46, height: 46 }}>
                            <CalendarCheck2 size={22} />
                          </div>
                          <div>
                            <div className="fw-bold" style={{ color: '#0b2545' }}>Real-Time Availability</div>
                            <div className="text-secondary small">Pick exact open slots from doctor calendars.</div>
                          </div>
                        </div>
                        <div className="cs-hero-glass-tile">
                          <div className="cs-icon-box" style={{ background: '#e8f4fc', color: '#0284c7', width: 46, height: 46 }}>
                            <ShieldCheck size={22} />
                          </div>
                          <div>
                            <div className="fw-bold" style={{ color: '#0b2545' }}>Verified Scheduling</div>
                            <div className="text-secondary small">Zero double bookings with instant slot locking.</div>
                          </div>
                        </div>
                        <div className="cs-hero-glass-tile">
                          <div className="cs-icon-box" style={{ background: '#e6f7f5', color: '#0f766e', width: 46, height: 46 }}>
                            <CheckCircle2 size={22} />
                          </div>
                          <div>
                            <div className="fw-bold" style={{ color: '#0b2545' }}>Live Notifications</div>
                            <div className="text-secondary small">Instant alerts when doctors confirm your visit.</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {slide.rightMode === 'team' && (
                      <div className="cs-hero-team-showcase">
                        <div className="cs-hero-portrait-card primary">
                          <img src={docRaviImg} alt="Dr. Ravi Kumar" className="cs-hero-portrait-img" />
                          <div className="cs-hero-portrait-caption">
                            <div className="fw-bold small" style={{ color: '#0b2545' }}>Dr. Ravi Kumar</div>
                            <div style={{ fontSize: '0.73rem', color: '#0d9488', fontWeight: 600 }}>Cardiology</div>
                          </div>
                        </div>
                        <div className="cs-hero-portrait-card secondary">
                          <img src={docPriyaImg} alt="Dr. Priya Nair" className="cs-hero-portrait-img" />
                          <div className="cs-hero-portrait-caption">
                            <div className="fw-bold small" style={{ color: '#0b2545' }}>Dr. Priya Nair</div>
                            <div style={{ fontSize: '0.73rem', color: '#0284c7', fontWeight: 600 }}>Neurology</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {slide.rightMode === 'teamTwo' && (
                      <div className="cs-hero-team-showcase">
                        <div className="cs-hero-portrait-card primary">
                          <img src={docRohanImg} alt="Dr. Rohan Kapoor" className="cs-hero-portrait-img" />
                          <div className="cs-hero-portrait-caption">
                            <div className="fw-bold small" style={{ color: '#0b2545' }}>Dr. Rohan Kapoor</div>
                            <div style={{ fontSize: '0.73rem', color: '#0d9488', fontWeight: 600 }}>Pediatrics</div>
                          </div>
                        </div>
                        <div className="cs-hero-portrait-card secondary">
                          <img src={docKavitaImg} alt="Dr. Kavita Desai" className="cs-hero-portrait-img" />
                          <div className="cs-hero-portrait-caption">
                            <div className="fw-bold small" style={{ color: '#0b2545' }}>Dr. Kavita Desai</div>
                            <div style={{ fontSize: '0.73rem', color: '#0284c7', fontWeight: 600 }}>General Medicine</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <button type="button" className="cs-carousel-arrow prev" onClick={goPrevSlide} aria-label="Previous slide">
          <ChevronLeft size={22} />
        </button>
        <button type="button" className="cs-carousel-arrow next" onClick={goNextSlide} aria-label="Next slide">
          <ChevronRight size={22} />
        </button>

        <div className="cs-carousel-dots" role="tablist" aria-label="Hero slide indicators">
          {heroSlides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === activeSlide}
              aria-label={`Go to slide ${idx + 1}`}
              className={`cs-carousel-dot ${idx === activeSlide ? 'active' : ''}`}
              onClick={() => setActiveSlide(idx)}
            />
          ))}
        </div>
      </section>

      {/* ABOUT US */}
      <section id="about" className="cs-section cs-scroll-section">
        <div className="container">
          <div className="row align-items-center g-5 mb-5">
            <div className="col-lg-6">
              <div
                className="position-relative rounded-4 overflow-hidden text-center pt-4 px-3 shadow-sm border"
                style={{
                  background: 'linear-gradient(145deg, #f0f9f8 0%, #e8f4fc 100%)',
                  borderColor: '#dce8f0',
                }}
              >
                <img
                  src={aboutDoctorImg}
                  alt="CARESOFT Specialist Doctor"
                  className="img-fluid"
                  style={{ objectFit: 'contain', maxHeight: 430 }}
                />
                <div
                  className="cs-card-static p-3 d-none d-sm-flex align-items-center gap-3 position-absolute text-start"
                  style={{ bottom: 20, right: 20, maxWidth: 260 }}
                >
                  <div
                    className="cs-icon-box"
                    style={{ background: '#e6f7f5', color: '#0d9488', width: 46, height: 46 }}
                  >
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <div className="fw-bold small">Trusted Patient Care</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      Seamless digital scheduling &amp; support
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <span className="cs-pill-badge teal mb-3">About Us</span>
              <h2 className="display-6 fw-bold mb-3">
                Compassionate medicine meets smart hospital coordination
              </h2>
              <p className="text-secondary mb-3" style={{ lineHeight: 1.7 }}>
                CARESOFT was designed to remove the friction between patients and timely healthcare. From discovering
                the right specialist to tracking appointment approvals in real time, every interaction feels clear, calm,
                and human.
              </p>
              <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
                Doctors manage their own monthly calendars and slot schedules directly, while patients enjoy transparent
                access to open slots with instant status updates.
              </p>

              <div className="row g-3 mb-4">
                {[
                  'Role-Based Portals',
                  '8 Clinical Specialties',
                  'Verified Time Slots',
                  'Instant Notifications',
                ].map((label) => (
                  <div key={label} className="col-sm-6">
                    <div className="p-3 rounded-3 border bg-light d-flex align-items-center gap-2">
                      <CheckCircle2 size={18} style={{ color: '#0d9488' }} />
                      <span className="fw-semibold small">{label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mission & Vision */}
          <div className="row g-4">
            <div className="col-md-6">
              <div className="cs-card h-100 p-4 p-lg-5">
                <div className="cs-icon-box mb-3" style={{ background: '#e6f7f5', color: '#0d9488' }}>
                  <Target size={26} />
                </div>
                <h4 className="fw-bold mb-2">Our Mission</h4>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.7 }}>
                  To deliver accessible, compassionate, and evidence-based healthcare supported by transparent scheduling
                  tools that empower patients and reduce administrative burden for clinicians.
                </p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="cs-card h-100 p-4 p-lg-5">
                <div className="cs-icon-box mb-3" style={{ background: '#e8f4fc', color: '#0284c7' }}>
                  <Telescope size={26} />
                </div>
                <h4 className="fw-bold mb-2">Our Vision</h4>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.7 }}>
                  To set the benchmark for modern hospital experiences where every family receives timely specialist care,
                  proactive preventive wellness, and clear digital communication at every milestone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MEDICAL SERVICES */}
      <section className="cs-section cs-section-muted">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="cs-pill-badge sky mb-2">Our Medical Services</span>
            <h2 className="fw-bold mb-3">Comprehensive healthcare designed around you</h2>
            <p className="text-secondary mb-0">
              Every service in CARESOFT connects patients, physicians, and diagnostic support through a unified, stress-free experience.
            </p>
          </div>

          <div className="row g-4">
            {MEDICAL_SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.icon] || ShieldCheck;
              return (
                <div key={service.title} className="col-md-6 col-lg-4">
                  <div className="cs-card h-100 p-4">
                    <div className="cs-icon-box mb-3" style={{ background: '#e6f7f5', color: '#0f766e' }}>
                      <Icon size={24} />
                    </div>
                    <h5 className="fw-bold mb-2">{service.title}</h5>
                    <p className="text-secondary small mb-0" style={{ lineHeight: 1.65 }}>
                      {service.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AVAILABLE DOCTORS */}
      <section id="doctors" className="cs-section cs-scroll-section">
        <div className="container">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: 640 }}>
            <span className="cs-pill-badge teal mb-2">Available Doctors</span>
            <h2 className="fw-bold mb-2">Find the right specialist for your care</h2>
            <p className="text-secondary mb-0">
              Browse all registered CARESOFT doctors, filter by specialty, and book directly into open calendar slots.
            </p>
          </div>

          {/* Search & Filter */}
          <div className="cs-card-static p-3 p-md-4 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-lg-6">
                <div className="position-relative">
                  <Search
                    size={18}
                    className="position-absolute text-muted"
                    style={{ left: 14, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    className="form-control cs-form-control ps-5"
                    placeholder="Search by doctor name, specialization, or qualification..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="btn btn-sm position-absolute text-muted p-1"
                      style={{ right: 8, top: '50%', transform: 'translateY(-50%)' }}
                      onClick={() => setSearchTerm('')}
                      aria-label="Clear search"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0 rounded-start-3">
                    <Filter size={16} style={{ color: '#0d9488' }} />
                  </span>
                  <select
                    className="form-select cs-form-select border-start-0 rounded-end-3"
                    value={effectiveSpec}
                    onChange={(e) => handleSpecChange(e.target.value)}
                  >
                    {filterOptions.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec === 'All' ? 'All Specializations' : spec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="col-lg-2 text-lg-end">
                <span className="cs-pill-badge teal w-100 justify-content-center py-2">
                  {filteredDoctors.length} {filteredDoctors.length === 1 ? 'Doctor' : 'Doctors'}
                </span>
              </div>
            </div>
          </div>

          {filteredDoctors.length > 0 ? (
            <div className="row g-4">
              {filteredDoctors.map((doctor) => (
                <div key={doctor.id} className="col-md-6 col-lg-4">
                  <DoctorCard doctor={doctor} availability={availability} onBook={handleBookDoctor} />
                </div>
              ))}
            </div>
          ) : (
            <div className="cs-card-static p-5 text-center">
              <div
                className="cs-icon-box mx-auto mb-3"
                style={{ width: 64, height: 64, background: '#e6f7f5', color: '#0d9488' }}
              >
                <Stethoscope size={30} />
              </div>
              <h5 className="fw-bold mb-2">No matching doctors found</h5>
              <p className="text-secondary small mb-4 mx-auto" style={{ maxWidth: 440 }}>
                Try clearing your filters or register a new doctor in that specialization.
              </p>
              <div className="d-flex flex-wrap gap-2 justify-content-center">
                <button
                  type="button"
                  className="btn btn-cs-outline"
                  onClick={() => {
                    setSearchTerm('');
                    handleSpecChange('All');
                  }}
                >
                  Clear Filters
                </button>
                <Link to="/register" state={{ role: 'doctor' }} className="btn btn-cs-primary">
                  Register a Doctor
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* TREATMENTS */}
      <section id="treatments" className="cs-section cs-section-gradient border-top border-bottom cs-scroll-section">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="cs-pill-badge sky mb-2">Treatments &amp; Departments</span>
            <h2 className="fw-bold mb-2">Centers of clinical excellence</h2>
            <p className="text-secondary mb-0">
              Explore all eight specialized medical departments and jump straight to their doctors.
            </p>
          </div>

          <div className="row g-4">
            {TREATMENTS_DATA.map((treatment) => (
              <div key={treatment.id} className="col-md-6 col-lg-3">
                <TreatmentCard treatment={treatment} onViewDoctors={handleViewDoctors} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="cs-section">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5">
              <span className="cs-pill-badge teal mb-3">Why Choose Us</span>
              <h2 className="fw-bold mb-3">Built for clarity, speed, and genuine peace of mind</h2>
              <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
                Whether you are managing a clinic calendar or booking a consultation for a loved one, CARESOFT streamlines
                every step with transparent availability and real-time feedback.
              </p>
              <button type="button" className="btn btn-cs-primary" onClick={handleBookCTA}>
                <span>Get Started Today</span>
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="col-lg-7">
              <div className="row g-4">
                {WHY_CHOOSE_US.map((item) => (
                  <div key={item.number} className="col-sm-6">
                    <div className="cs-card h-100 p-4">
                      <div className="cs-step-num mb-2">{item.number}</div>
                      <h5 className="fw-bold mb-2">{item.title}</h5>
                      <p className="text-secondary small mb-0" style={{ lineHeight: 1.6 }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="cs-section cs-section-muted">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 620 }}>
            <span className="cs-pill-badge teal mb-2">Patient Stories</span>
            <h2 className="fw-bold mb-2">Trusted by families across the community</h2>
            <p className="text-secondary mb-0">
              Real-world inspired stories highlighting the CARESOFT patient experience.
            </p>
          </div>

          <div className="row g-4">
            {TESTIMONIALS.map((item) => (
              <div key={item.name} className="col-md-4">
                <div className="cs-card h-100 p-4 d-flex flex-column">
                  <div className="d-flex gap-1 mb-3 text-warning">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} size={16} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                  <p className="text-secondary mb-4 flex-grow-1" style={{ lineHeight: 1.65 }}>
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="pt-3 border-top">
                    <div className="fw-bold small">{item.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {item.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT US */}
      <section id="contact" className="cs-section cs-scroll-section">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="cs-pill-badge sky mb-2">Contact Us</span>
            <h2 className="fw-bold mb-2">We&apos;re here to help you every step of the way</h2>
            <p className="text-secondary mb-0">
              Questions about appointments, specialists, or hospital facilities? Send our care team a message.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-lg-5 d-flex flex-column gap-3">
              <div className="cs-card-static p-4">
                <div className="d-flex gap-3 align-items-start">
                  <div className="cs-icon-box" style={{ background: '#e6f7f5', color: '#0d9488' }}>
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Hospital Address</h6>
                    <p className="text-secondary small mb-0">{HOSPITAL_CONTACT.address}</p>
                  </div>
                </div>
              </div>

              <div className="cs-card-static p-4">
                <div className="d-flex gap-3 align-items-start">
                  <div className="cs-icon-box" style={{ background: '#e8f4fc', color: '#0284c7' }}>
                    <Phone size={22} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Phone Support</h6>
                    <p className="text-secondary small mb-1">General Desk: {HOSPITAL_CONTACT.phone}</p>
                    <p className="text-danger small fw-semibold mb-0 d-inline-flex align-items-center gap-1">
                      <ShieldAlert size={14} /> Emergency: {HOSPITAL_CONTACT.emergencyPhone}
                    </p>
                  </div>
                </div>
              </div>

              <div className="cs-card-static p-4">
                <div className="d-flex gap-3 align-items-start">
                  <div className="cs-icon-box" style={{ background: '#e6f7f5', color: '#0f766e' }}>
                    <Mail size={22} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Email</h6>
                    <p className="text-secondary small mb-0">{HOSPITAL_CONTACT.email}</p>
                  </div>
                </div>
              </div>

              <div className="cs-card-static p-4">
                <div className="d-flex gap-3 align-items-start">
                  <div className="cs-icon-box" style={{ background: '#eef2f6', color: '#0b2545' }}>
                    <Clock size={22} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Working Hours</h6>
                    <p className="text-secondary small mb-0">{HOSPITAL_CONTACT.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="cs-card-static p-4 p-lg-5 h-100">
                <h4 className="fw-bold mb-1">Send us a message</h4>
                <p className="text-secondary small mb-4">
                  Our care desk is happy to assist with scheduling, department information, and general inquiries.
                </p>

                <form onSubmit={handleContactSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="contact-name" className="cs-form-label">Full Name *</label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        className={`form-control cs-form-control ${contactErrors.name ? 'is-invalid' : ''}`}
                        placeholder="e.g. Riya Verma"
                        value={contactForm.name}
                        onChange={handleContactChange}
                      />
                      {contactErrors.name && <div className="invalid-feedback">{contactErrors.name}</div>}
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email" className="cs-form-label">Email Address *</label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        className={`form-control cs-form-control ${contactErrors.email ? 'is-invalid' : ''}`}
                        placeholder="you@example.com"
                        value={contactForm.email}
                        onChange={handleContactChange}
                      />
                      {contactErrors.email && <div className="invalid-feedback">{contactErrors.email}</div>}
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-phone" className="cs-form-label">Phone Number (Optional)</label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        className="form-control cs-form-control"
                        placeholder="+1 (555) 123-4567"
                        value={contactForm.phone}
                        onChange={handleContactChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-subject" className="cs-form-label">Subject *</label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        className={`form-control cs-form-control ${contactErrors.subject ? 'is-invalid' : ''}`}
                        placeholder="Appointment Inquiry"
                        value={contactForm.subject}
                        onChange={handleContactChange}
                      />
                      {contactErrors.subject && <div className="invalid-feedback">{contactErrors.subject}</div>}
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message" className="cs-form-label">Message *</label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows="4"
                        className={`form-control cs-form-control ${contactErrors.message ? 'is-invalid' : ''}`}
                        placeholder="Tell us how we can assist you..."
                        value={contactForm.message}
                        onChange={handleContactChange}
                      />
                      {contactErrors.message && <div className="invalid-feedback">{contactErrors.message}</div>}
                    </div>

                    <div className="col-12 pt-2">
                      <button type="submit" className="btn btn-cs-primary px-4">
                        <Send size={17} />
                        <span>Send Message</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeedbackModal
        open={contactModalOpen}
        type="success"
        title="Message Sent Successfully!"
        message="Thank you for contacting CARESOFT. Our care team has received your inquiry and will follow up soon."
        primaryLabel="Close"
        onPrimary={() => setContactModalOpen(false)}
      />
    </div>
  );
}
