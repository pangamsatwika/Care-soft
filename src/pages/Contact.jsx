import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send, ShieldAlert } from 'lucide-react';
import { HOSPITAL_CONTACT } from '../data/siteData';
import { STORAGE_KEYS, generateId, readStorage, writeStorage } from '../utils/localStorage';
import { validateEmail } from '../utils/auth';
import FeedbackModal from '../components/FeedbackModal';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [modalOpen, setModalOpen] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your full name.';
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!validateEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) nextErrors.subject = 'Please add a subject for your inquiry.';
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message (at least 10 characters).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const messages = readStorage(STORAGE_KEYS.MESSAGES, []);
    writeStorage(STORAGE_KEYS.MESSAGES, [
      {
        id: generateId('msg'),
        ...form,
        createdAt: new Date().toISOString(),
      },
      ...messages,
    ]);

    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setModalOpen(true);
  };

  return (
    <div className="cs-fade-in">
      <section className="cs-page-banner">
        <div className="container position-relative">
          <span className="cs-pill-badge hero mb-3">Contact Us</span>
          <h1 className="display-5 fw-bold mb-3">We&apos;re here to help you every step of the way</h1>
          <p className="lead mb-0 opacity-75" style={{ maxWidth: 640 }}>
            Questions about appointments, specialists, or hospital facilities? Send our care team a message.
          </p>
        </div>
      </section>

      <section className="cs-section cs-section-muted">
        <div className="container">
          <div className="row g-4">
            {/* Contact Info */}
            <div className="col-lg-5 d-flex flex-column gap-3">
              <div className="cs-card-static p-4">
                <div className="d-flex gap-3 align-items-start">
                  <div className="cs-icon-box" style={{ background: '#e6f7f5', color: '#0d9488' }}>
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">Hospital Address (Demo)</h6>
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
                    <h6 className="fw-bold mb-1">Phone Support (Demo)</h6>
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
                    <h6 className="fw-bold mb-1">Email (Demo)</h6>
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

            {/* Form */}
            <div className="col-lg-7">
              <div className="cs-card-static p-4 p-lg-5 h-100">
                <h3 className="fw-bold mb-1">Send us a message</h3>
                <p className="text-secondary small mb-4">
                  Our demonstration care desk responds promptly and stores your inquiry locally in the browser.
                </p>

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="contact-name" className="cs-form-label">Full Name *</label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        className={`form-control cs-form-control ${errors.name ? 'is-invalid' : ''}`}
                        placeholder="e.g. Riya Verma"
                        value={form.name}
                        onChange={handleChange}
                      />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email" className="cs-form-label">Email Address *</label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        className={`form-control cs-form-control ${errors.email ? 'is-invalid' : ''}`}
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-phone" className="cs-form-label">Phone Number (Optional)</label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        className="form-control cs-form-control"
                        placeholder="+1 (555) 123-4567"
                        value={form.phone}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-subject" className="cs-form-label">Subject *</label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        className={`form-control cs-form-control ${errors.subject ? 'is-invalid' : ''}`}
                        placeholder="Appointment Inquiry"
                        value={form.subject}
                        onChange={handleChange}
                      />
                      {errors.subject && <div className="invalid-feedback">{errors.subject}</div>}
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message" className="cs-form-label">Message *</label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows="5"
                        className={`form-control cs-form-control ${errors.message ? 'is-invalid' : ''}`}
                        placeholder="Tell us how we can assist you..."
                        value={form.message}
                        onChange={handleChange}
                      />
                      {errors.message && <div className="invalid-feedback">{errors.message}</div>}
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
        open={modalOpen}
        type="success"
        title="Message Sent Successfully!"
        message="Thank you for contacting CARESOFT. Our care team has received your inquiry (saved in LocalStorage for this demo)."
        primaryLabel="Close"
        onPrimary={() => setModalOpen(false)}
      />
    </div>
  );
}
