import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  HeartHandshake,
  Microscope,
  ShieldCheck,
  Target,
  Telescope,
} from 'lucide-react';
import aboutDoctorImg from '../assets/about-banner.png';
import hospitalCareImg from '../assets/hospital-care.jpg';
import { WHY_CHOOSE_US } from '../data/siteData';

const FACILITIES = [
  {
    title: 'Modern Outpatient Wings',
    desc: 'Quiet, sunlit consultation rooms designed for comfort, accessibility, and privacy.',
    icon: Building2,
  },
  {
    title: 'Advanced Diagnostics',
    desc: 'Integrated ECG, digital imaging, and rapid pathology labs supporting faster clinical decisions.',
    icon: Microscope,
  },
  {
    title: 'Digital Care Coordination',
    desc: 'Role-based dashboards linking doctors and patients with real-time slot management.',
    icon: ShieldCheck,
  },
  {
    title: 'Patient Advocacy Team',
    desc: 'Friendly coordinators assisting families from appointment booking through follow-up visits.',
    icon: HeartHandshake,
  },
];

export default function About() {
  return (
    <div className="cs-fade-in">
      <section className="cs-page-banner">
        <div className="container position-relative">
          <span className="cs-pill-badge hero mb-3">About CARESOFT</span>
          <h1 className="display-5 fw-bold mb-3">Healthcare built on trust, clarity, and innovation</h1>
          <p className="lead mb-0 opacity-75" style={{ maxWidth: 650 }}>
            Discover our mission, clinical facilities, and why patients and specialists choose CARESOFT every day.
          </p>
        </div>
      </section>

      <section className="cs-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="cs-pill-badge teal mb-2">Who We Are</span>
              <h2 className="fw-bold mb-3">A modern hospital ecosystem designed for humans first</h2>
              <p className="text-secondary mb-3" style={{ lineHeight: 1.7 }}>
                CARESOFT brings together clinical expertise across eight core medical departments and couples it with an
                intuitive digital appointment platform. We believe scheduling a doctor should feel just as caring as the
                visit itself.
              </p>
              <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
                This interactive demonstration runs entirely in your browser using React and LocalStorage — allowing you
                to experience both the Doctor Portal and Patient Portal seamlessly end to end.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/doctors" className="btn btn-cs-primary">
                  <span>Meet Our Doctors</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/contact" className="btn btn-cs-outline">
                  Contact Our Team
                </Link>
              </div>
            </div>
            <div className="col-lg-6">
              <img
                src={hospitalCareImg}
                alt="CARESOFT clinical team consulting with a patient"
                className="img-fluid rounded-4 shadow-lg w-100"
                style={{ maxHeight: 420, objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section className="cs-section cs-section-muted">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-6">
              <div className="cs-card h-100 p-4 p-lg-5">
                <div className="cs-icon-box mb-3" style={{ background: '#e6f7f5', color: '#0d9488' }}>
                  <Target size={26} />
                </div>
                <h3 className="fw-bold mb-3">Our Mission</h3>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.75 }}>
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
                <h3 className="fw-bold mb-3">Our Vision</h3>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.75 }}>
                  To set the benchmark for modern hospital experiences where every family receives timely specialist care,
                  proactive preventive wellness, and clear digital communication at every milestone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FACILITIES */}
      <section className="cs-section">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 620 }}>
            <span className="cs-pill-badge sky mb-2">Healthcare Facilities</span>
            <h2 className="fw-bold mb-2">Equipped for calm, accurate care</h2>
            <p className="text-secondary mb-0">
              Thoughtfully designed spaces and clinical infrastructure supporting every department.
            </p>
          </div>

          <div className="row g-4">
            {FACILITIES.map((fac) => {
              const Icon = fac.icon;
              return (
                <div key={fac.title} className="col-md-6 col-lg-3">
                  <div className="cs-card h-100 p-4">
                    <div className="cs-icon-box mb-3" style={{ background: '#e6f7f5', color: '#0f766e' }}>
                      <Icon size={24} />
                    </div>
                    <h5 className="fw-bold mb-2">{fac.title}</h5>
                    <p className="text-secondary small mb-0" style={{ lineHeight: 1.65 }}>
                      {fac.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="cs-section cs-section-gradient border-top">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-5 text-center">
              <img
                src={aboutDoctorImg}
                alt="CARESOFT Specialist Doctor"
                className="img-fluid"
                style={{ maxHeight: 420, objectFit: 'contain' }}
              />
            </div>
            <div className="col-lg-7">
              <span className="cs-pill-badge teal mb-2">Why Choose CARESOFT</span>
              <h2 className="fw-bold mb-4">Four pillars that define our care promise</h2>
              <div className="row g-3">
                {WHY_CHOOSE_US.map((item) => (
                  <div key={item.number} className="col-sm-6">
                    <div className="cs-card-static p-4 h-100">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <Award size={18} style={{ color: '#0d9488' }} />
                        <span className="fw-bold small text-uppercase" style={{ color: '#0d9488' }}>
                          Pillar {item.number}
                        </span>
                      </div>
                      <h5 className="fw-bold mb-2">{item.title}</h5>
                      <p className="text-secondary small mb-0">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
