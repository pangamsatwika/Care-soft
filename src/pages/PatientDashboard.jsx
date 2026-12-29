import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  ListChecks,
  Save,
  Search,
  Stethoscope,
  UserCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import DashboardShell from '../components/DashboardShell';
import DoctorCard from '../components/DoctorCard';
import AppointmentCard from '../components/AppointmentCard';
import FeedbackModal from '../components/FeedbackModal';
import { SPECIALIZATIONS } from '../utils/localStorage';
import {
  STATUS_META,
  formatReadableDate,
  getAppointmentStats,
  getAvailableDatesForDoctor,
  getAvailableSlotsForDoctorDate,
  sortAppointmentsByDateTime,
} from '../utils/appointmentUtils';
import { getDoctorPhoto } from '../utils/doctorAvatars';

export default function PatientDashboard() {
  const {
    currentUser,
    doctors,
    appointments,
    availability,
    userNotifications,
    unreadNotificationCount,
    logout,
    updateProfile,
    bookAppointment,
    updateAppointmentStatus,
    markNotificationRead,
    markAllNotificationsRead,
    syncFromStorage,
    flushUnshownPopups,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(location.state?.tab || 'overview');

  // Sync & popup notifications on mount + whenever switching to overview/notifications
  useEffect(() => {
    syncFromStorage();
    const timer = setTimeout(() => {
      flushUnshownPopups();
    }, 350);
    return () => clearTimeout(timer);
  }, [syncFromStorage, flushUnshownPopups, activeTab]);

  // Trigger popups when fresh notifications arrive from another tab or action
  useEffect(() => {
    if (userNotifications.some((n) => !n.shownAsPopup)) {
      flushUnshownPopups();
    }
  }, [userNotifications, flushUnshownPopups]);

  const patientId = currentUser?.id;

  const patientAppointments = useMemo(
    () => sortAppointmentsByDateTime(appointments.filter((a) => a.patientId === patientId)),
    [appointments, patientId]
  );

  const stats = useMemo(() => getAppointmentStats(patientAppointments), [patientAppointments]);

  // Booking form state
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    location.state?.preselectDoctorId || doctors[0]?.id || ''
  );
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [reason, setReason] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingModal, setBookingModal] = useState({ open: false, message: '' });

  // Doctor search state inside dashboard
  const [docSearch, setDocSearch] = useState('');
  const [docSpec, setDocSpec] = useState('All');

  // Status filter
  const [statusFilter, setStatusFilter] = useState('All');

  // Profile form
  const [profileForm, setProfileForm] = useState(() => ({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    age: currentUser?.age || '',
    gender: currentUser?.gender || 'Female',
  }));

  // Ensure selectedDoctorId stays valid
  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) || null,
    [doctors, selectedDoctorId]
  );

  const availableDates = useMemo(() => {
    if (!selectedDoctorId) return [];
    return getAvailableDatesForDoctor(availability, selectedDoctorId, appointments);
  }, [availability, selectedDoctorId, appointments]);

  const effectiveDate = selectedDate && availableDates.includes(selectedDate) ? selectedDate : '';

  const availableSlots = useMemo(() => {
    if (!selectedDoctorId || !effectiveDate) return [];
    return getAvailableSlotsForDoctorDate(availability, selectedDoctorId, effectiveDate, appointments);
  }, [availability, selectedDoctorId, effectiveDate, appointments]);

  const effectiveTime = selectedTime && availableSlots.includes(selectedTime) ? selectedTime : '';

  const filteredDoctors = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSpec = docSpec === 'All' || doc.specialization === docSpec;
      const matchesQ =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        (doc.specialization || '').toLowerCase().includes(q);
      return matchesSpec && matchesQ;
    });
  }, [doctors, docSearch, docSpec]);

  const filteredAppointments = useMemo(() => {
    if (statusFilter === 'All') return patientAppointments;
    return patientAppointments.filter((a) => a.status === statusFilter);
  }, [patientAppointments, statusFilter]);

  const handleBookSubmit = (e) => {
    e.preventDefault();
    setBookingError('');

    if (!selectedDoctorId) {
      setBookingError('Please select a doctor.');
      return;
    }
    if (!effectiveDate) {
      setBookingError('Please select an available appointment date.');
      return;
    }
    if (!effectiveTime) {
      setBookingError('Please choose an available time slot.');
      return;
    }
    if (!reason.trim() || reason.trim().length < 5) {
      setBookingError('Please provide a brief reason for your visit (at least 5 characters).');
      return;
    }

    const res = bookAppointment({
      doctorId: selectedDoctorId,
      date: effectiveDate,
      time: effectiveTime,
      reason,
    });

    if (!res.ok) {
      setBookingError(res.error);
      return;
    }

    setBookingModal({
      open: true,
      message:
        'Your appointment request has been submitted successfully and is waiting for doctor approval.',
    });
    setSelectedTime('');
    setReason('');
  };

  const handlePickDoctorFromList = (doctor) => {
    setSelectedDoctorId(doctor.id);
    setSelectedDate('');
    setSelectedTime('');
    setActiveTab('book');
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) return;
    updateProfile(patientId, profileForm);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: UserCircle2 },
    { id: 'doctors', label: 'Available Doctors', icon: Stethoscope },
    { id: 'book', label: 'Book Appointment', icon: CalendarPlus },
    { id: 'appointments', label: 'My Appointments', icon: ClipboardList },
    { id: 'status', label: 'Appointment Status', icon: ListChecks },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationCount,
    },
  ];

  const activeTitle = sidebarItems.find((i) => i.id === activeTab)?.label || 'Patient Dashboard';

  return (
    <DashboardShell
      user={currentUser}
      roleLabel="Patient Portal"
      items={sidebarItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={handleLogout}
      unreadCount={unreadNotificationCount}
      onBellClick={() => setActiveTab('notifications')}
      primaryAction={
        <button
          type="button"
          className="btn btn-cs-primary py-2 px-3 small text-nowrap"
          onClick={() => setActiveTab('book')}
        >
          <CalendarPlus size={16} />
          <span>Book Appointment</span>
        </button>
      }
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div>
          <div className="cs-workspace-greeting mb-4">
            <div>
              <div className="small fw-semibold mb-1" style={{ color: '#0d9488' }}>
                {activeTitle} • {currentUser?.email}
              </div>
              <h3 className="fw-bold mb-1" style={{ color: '#0b2545' }}>
                Hello, {currentUser?.name}
              </h3>
              <p className="text-secondary small mb-0">
                Track your appointments, explore specialists, and stay updated on doctor confirmations.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-cs-primary px-4"
                onClick={() => setActiveTab('book')}
              >
                <CalendarPlus size={17} />
                <span>Book New Visit</span>
              </button>
              <button
                type="button"
                className="btn btn-cs-outline"
                onClick={() => setActiveTab('status')}
              >
                Status Tracker
              </button>
            </div>
          </div>

          <div className="cs-stats-strip mb-4">
            <div className="row g-0">
              {[
                { label: 'Total Appointments', value: stats.total, color: '#0b2545', bg: '#e8eef5', icon: ClipboardList },
                { label: 'Pending Approval', value: stats.pending, color: '#b45309', bg: '#fef3c7', icon: Clock },
                { label: 'Confirmed Visits', value: stats.confirmed, color: '#15803d', bg: '#dcfce7', icon: CheckCircle2 },
                { label: 'Rejected Requests', value: stats.rejected, color: '#b91c1c', bg: '#fee2e2', icon: XCircle },
              ].map((metric) => {
                const Icon = metric.icon;
                return (
                  <div key={metric.label} className="col-6 col-lg-3">
                    <div className="cs-stats-strip-cell">
                      <div>
                        <div className="text-muted small fw-medium mb-1">
                          <span className="cs-stats-dot" style={{ background: metric.color }} />
                          {metric.label}
                        </div>
                        <div className="cs-metric-value">{metric.value}</div>
                      </div>
                      <div
                        className="cs-icon-box"
                        style={{ width: 44, height: 44, borderRadius: 12, background: metric.bg, color: metric.color }}
                      >
                        <Icon size={20} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="row g-4">
                <div className="col-xl-8">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h5 className="fw-bold mb-0">Upcoming &amp; Recent Appointments</h5>
                      <div className="text-muted small">Your latest scheduled and requested visits</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-link p-0 small fw-semibold text-decoration-none text-nowrap"
                      style={{ color: '#0d9488' }}
                      onClick={() => setActiveTab('appointments')}
                    >
                      View all →
                    </button>
                  </div>
                  {patientAppointments.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                      {patientAppointments.slice(0, 4).map((appt) => {
                        const matchedDoctor = doctors.find((d) => d.id === appt.doctorId);
                        return (
                          <AppointmentCard
                            key={appt.id}
                            appointment={appt}
                            viewAs="patient"
                            variant="row"
                            photo={getDoctorPhoto(matchedDoctor)}
                            onCancel={(id) => updateAppointmentStatus(id, 'Cancelled')}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="cs-card-static p-5 text-center">
                      <CalendarPlus size={36} className="mb-2" style={{ color: '#0d9488' }} />
                      <h6 className="fw-bold mb-1">No Appointments Yet</h6>
                      <p className="text-secondary small mb-3">Browse available specialists and book your first visit in seconds.</p>
                      <button type="button" className="btn btn-cs-primary btn-sm px-4" onClick={() => setActiveTab('book')}>
                        Book Your First Appointment
                      </button>
                    </div>
                  )}
                </div>

                <div className="col-xl-4 d-flex flex-column gap-4">
                  <div className="cs-card-static p-3 p-md-4">
                    <h6 className="fw-bold mb-3">Quick Actions</h6>
                    <div className="d-flex flex-column gap-2">
                      <button type="button" className="cs-quick-action-btn" onClick={() => setActiveTab('book')}>
                        <CalendarPlus size={18} style={{ color: '#0d9488' }} />
                        <span>Schedule New Appointment</span>
                      </button>
                      <button type="button" className="cs-quick-action-btn" onClick={() => setActiveTab('doctors')}>
                        <Stethoscope size={18} style={{ color: '#0284c7' }} />
                        <span>Browse Available Doctors</span>
                      </button>
                      <button type="button" className="cs-quick-action-btn" onClick={() => setActiveTab('status')}>
                        <ListChecks size={18} style={{ color: '#0b2545' }} />
                        <span>Open Status Tracker</span>
                      </button>
                    </div>
                  </div>

                  <div className="cs-card-static p-3 p-md-4 flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="fw-bold mb-0">Latest Notifications</h6>
                      <button
                        type="button"
                        className="btn btn-link p-0 small fw-semibold text-decoration-none"
                        style={{ color: '#0d9488' }}
                        onClick={() => setActiveTab('notifications')}
                      >
                        All →
                      </button>
                    </div>
                    {userNotifications.length > 0 ? (
                      <div className="d-flex flex-column gap-2">
                        {userNotifications.slice(0, 4).map((n) => (
                          <div key={n.id} className={`cs-notif-item type-${n.type || 'info'} small`}>
                            <div className="fw-bold text-dark mb-1">{n.title}</div>
                            <div className="text-secondary" style={{ lineHeight: 1.45 }}>
                              {n.message}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted small mb-0 text-center py-4">No notifications yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="row justify-content-center">
              <div className="col-xl-7">
                <div className="cs-card-static p-4 p-md-5">
                  <h4 className="fw-bold mb-1">My Patient Profile</h4>
                  <p className="text-secondary small mb-4">Keep your contact details up to date for seamless scheduling.</p>
                  <form onSubmit={handleProfileSave}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="cs-form-label">Full Name</label>
                        <input
                          type="text"
                          className="form-control cs-form-control"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="cs-form-label">Email Address</label>
                        <input
                          type="email"
                          className="form-control cs-form-control bg-light"
                          value={currentUser?.email || ''}
                          readOnly
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="cs-form-label">Phone Number</label>
                        <input
                          type="tel"
                          className="form-control cs-form-control"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="col-md-3 col-6">
                        <label className="cs-form-label">Age</label>
                        <input
                          type="number"
                          min="1"
                          max="120"
                          className="form-control cs-form-control"
                          value={profileForm.age}
                          onChange={(e) => setProfileForm((p) => ({ ...p, age: e.target.value }))}
                        />
                      </div>
                      <div className="col-md-3 col-6">
                        <label className="cs-form-label">Gender</label>
                        <select
                          className="form-select cs-form-select"
                          value={profileForm.gender}
                          onChange={(e) => setProfileForm((p) => ({ ...p, gender: e.target.value }))}
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="col-12 pt-2">
                        <button type="submit" className="btn btn-cs-primary px-4">
                          <Save size={17} />
                          <span>Save Profile</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* AVAILABLE DOCTORS */}
          {activeTab === 'doctors' && (
            <div>
              <div className="cs-card-static p-3 mb-4">
                <div className="row g-2 align-items-center">
                  <div className="col-md-7">
                    <div className="position-relative">
                      <Search
                        size={17}
                        className="position-absolute text-muted"
                        style={{ left: 13, top: '50%', transform: 'translateY(-50%)' }}
                      />
                      <input
                        type="text"
                        className="form-control cs-form-control ps-5"
                        placeholder="Search registered doctors..."
                        value={docSearch}
                        onChange={(e) => setDocSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-5">
                    <select
                      className="form-select cs-form-select"
                      value={docSpec}
                      onChange={(e) => setDocSpec(e.target.value)}
                    >
                      <option value="All">All Specializations</option>
                      {SPECIALIZATIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {filteredDoctors.length > 0 ? (
                <div className="row g-4">
                  {filteredDoctors.map((doctor) => (
                    <div key={doctor.id} className="col-md-6 col-xl-4">
                      <DoctorCard
                        doctor={doctor}
                        availability={availability}
                        onBook={handlePickDoctorFromList}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="cs-card-static p-5 text-center text-secondary small">
                  No doctors match your search criteria.
                </div>
              )}
            </div>
          )}

          {/* BOOK APPOINTMENT */}
          {activeTab === 'book' && (
            <div className="row g-4">
              <div className="col-xl-7">
                <div className="cs-card-static p-4 p-md-5">
                  <span className="cs-pill-badge teal mb-2">Smart Booking</span>
                  <h4 className="fw-bold mb-1">Request an Appointment</h4>
                  <p className="text-secondary small mb-4">
                    Only dates marked available by your doctor appear below. Booked time slots are automatically hidden to prevent duplicates.
                  </p>

                  {bookingError && (
                    <div className="alert alert-danger small py-2 rounded-3 mb-3">{bookingError}</div>
                  )}

                  <form onSubmit={handleBookSubmit}>
                    <div className="row g-3">
                      <div className="col-md-7">
                        <label htmlFor="book-doctor" className="cs-form-label">Select Doctor *</label>
                        <select
                          id="book-doctor"
                          className="form-select cs-form-select"
                          value={selectedDoctorId}
                          onChange={(e) => {
                            setSelectedDoctorId(e.target.value);
                            setSelectedDate('');
                            setSelectedTime('');
                            setBookingError('');
                          }}
                          required
                        >
                          <option value="">Choose a registered doctor...</option>
                          {doctors.map((doc) => (
                            <option key={doc.id} value={doc.id}>
                              {doc.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-5">
                        <label className="cs-form-label">Doctor Specialization</label>
                        <input
                          type="text"
                          className="form-control cs-form-control bg-light"
                          value={selectedDoctor?.specialization || '—'}
                          readOnly
                        />
                      </div>

                      <div className="col-12">
                        <label htmlFor="book-date" className="cs-form-label">
                          Select Available Date *
                        </label>
                        {selectedDoctorId && availableDates.length === 0 ? (
                          <div className="alert alert-warning small py-2 rounded-3 mb-0">
                            This doctor currently has no open upcoming dates. Please choose another doctor or check back later.
                          </div>
                        ) : (
                          <select
                            id="book-date"
                            className="form-select cs-form-select"
                            value={effectiveDate}
                            onChange={(e) => {
                              setSelectedDate(e.target.value);
                              setSelectedTime('');
                              setBookingError('');
                            }}
                            disabled={!selectedDoctorId}
                            required
                          >
                            <option value="">Choose an available date...</option>
                            {availableDates.map((iso) => (
                              <option key={iso} value={iso}>
                                {formatReadableDate(iso)} ({iso})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className="col-12">
                        <label className="cs-form-label d-block">Available Time Slots *</label>
                        {!effectiveDate ? (
                          <div className="p-3 rounded-3 bg-light border text-muted small">
                            Select a doctor and available date to see open time slots.
                          </div>
                        ) : availableSlots.length === 0 ? (
                          <div className="alert alert-warning small py-2 rounded-3 mb-0">
                            All time slots for this date are already booked. Please choose another date.
                          </div>
                        ) : (
                          <div className="d-flex flex-wrap gap-2">
                            {availableSlots.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                className={`cs-slot-pill ${effectiveTime === slot ? 'active' : ''}`}
                                onClick={() => {
                                  setSelectedTime(slot);
                                  setBookingError('');
                                }}
                              >
                                <Clock size={14} />
                                <span>{slot}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="col-12">
                        <label htmlFor="book-reason" className="cs-form-label">Reason for Visit *</label>
                        <textarea
                          id="book-reason"
                          rows="3"
                          className="form-control cs-form-control"
                          placeholder="Briefly describe your symptoms or consultation purpose..."
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12 pt-2">
                        <button type="submit" className="btn btn-cs-primary w-100 py-3">
                          <CalendarCheck size={19} />
                          <span>Book Appointment</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <div className="col-xl-5">
                <div className="cs-card-static p-4">
                  <h5 className="fw-bold mb-3">Booking Summary</h5>
                  <div className="d-flex flex-column gap-3 small">
                    <div className="p-3 rounded-3 bg-light border">
                      <div className="text-muted">Doctor</div>
                      <div className="fw-bold fs-6">{selectedDoctor?.name || 'Not selected'}</div>
                      {selectedDoctor && (
                        <div className="text-secondary">
                          {selectedDoctor.specialization} • {selectedDoctor.qualification}
                        </div>
                      )}
                    </div>
                    <div className="p-3 rounded-3 bg-light border">
                      <div className="text-muted">Date &amp; Time</div>
                      <div className="fw-bold">
                        {effectiveDate ? formatReadableDate(effectiveDate) : 'No date selected'}
                      </div>
                      <div className="text-secondary">
                        {effectiveTime || 'No time slot selected'}
                      </div>
                    </div>
                    <div className="p-3 rounded-3 border" style={{ background: '#e6f7f5', borderColor: '#99e2d8' }}>
                      <div className="fw-bold mb-1" style={{ color: '#0f766e' }}>
                        What happens next?
                      </div>
                      <p className="mb-0 text-secondary">
                        Your request immediately appears inside the selected doctor&apos;s dashboard. You&apos;ll receive a popup notification as soon as it is accepted or declined.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MY APPOINTMENTS */}
          {activeTab === 'appointments' && (
            <div>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h5 className="fw-bold mb-0">My Appointments ({filteredAppointments.length})</h5>
                <div className="d-flex flex-wrap gap-1">
                  {['All', 'Pending', 'Confirmed', 'Rejected', 'Cancelled'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                        statusFilter === status ? 'btn-cs-navy' : 'btn-cs-outline'
                      }`}
                      onClick={() => setStatusFilter(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredAppointments.length > 0 ? (
                <div className="row g-3">
                  {filteredAppointments.map((appt) => {
                    const matchedDoctor = doctors.find((d) => d.id === appt.doctorId);
                    return (
                      <div key={appt.id} className="col-lg-6">
                        <AppointmentCard
                          appointment={appt}
                          viewAs="patient"
                          photo={getDoctorPhoto(matchedDoctor)}
                          onCancel={(id) => updateAppointmentStatus(id, 'Cancelled')}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="cs-card-static p-5 text-center text-secondary small">
                  No appointments found under &ldquo;{statusFilter}&rdquo;.
                </div>
              )}
            </div>
          )}

          {/* APPOINTMENT STATUS TABLE */}
          {activeTab === 'status' && (
            <div className="cs-card-static overflow-hidden">
              <div className="p-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <h5 className="fw-bold mb-0">Appointment Status Tracker</h5>
                  <p className="text-muted small mb-0">Live status synced directly from CARESOFT LocalStorage.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-cs-primary btn-sm py-2 px-3"
                  onClick={() => setActiveTab('book')}
                >
                  <CalendarPlus size={16} />
                  <span>New Appointment</span>
                </button>
              </div>

              <div className="table-responsive">
                <table className="table cs-table mb-0">
                  <thead>
                    <tr>
                      <th>Doctor Name</th>
                      <th>Specialization</th>
                      <th>Appointment Date</th>
                      <th>Appointment Time</th>
                      <th>Appointment Status</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientAppointments.length > 0 ? (
                      patientAppointments.map((appt) => {
                        const meta = STATUS_META[appt.status] || STATUS_META.Pending;
                        return (
                          <tr key={appt.id}>
                            <td className="fw-semibold text-dark">{appt.doctorName}</td>
                            <td>{appt.doctorSpecialization}</td>
                            <td>{formatReadableDate(appt.date)}</td>
                            <td>{appt.time}</td>
                            <td>
                              <span className={`cs-status-badge ${meta.badgeClass}`}>
                                {meta.label}
                              </span>
                            </td>
                            <td className="text-end">
                              {appt.status === 'Pending' || appt.status === 'Confirmed' ? (
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-sm rounded-3 fw-semibold"
                                  onClick={() => updateAppointmentStatus(appt.id, 'Cancelled')}
                                >
                                  Cancel
                                </button>
                              ) : appt.status === 'Rejected' ? (
                                <button
                                  type="button"
                                  className="btn btn-cs-outline btn-sm py-1 px-2"
                                  onClick={() => setActiveTab('book')}
                                >
                                  Rebook
                                </button>
                              ) : (
                                <span className="text-muted small">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-5 text-secondary">
                          No appointments recorded yet. Click &ldquo;New Appointment&rdquo; to book one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="cs-card-static p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                  <h5 className="fw-bold mb-0">Notifications ({userNotifications.length})</h5>
                  <p className="text-muted small mb-0">
                    All booking confirmations, approvals, and decline updates appear here.
                  </p>
                </div>
                {unreadNotificationCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-cs-outline btn-sm py-2 px-3"
                    onClick={markAllNotificationsRead}
                  >
                    <CheckCheck size={16} />
                    <span>Mark All as Read</span>
                  </button>
                )}
              </div>

              {userNotifications.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {userNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 p-md-4 rounded-4 border d-flex flex-column flex-sm-row justify-content-between gap-3 ${
                        notif.type === 'success'
                          ? 'bg-success-subtle border-success-subtle'
                          : notif.type === 'danger'
                          ? 'bg-danger-subtle border-danger-subtle'
                          : 'bg-light border-light-subtle'
                      }`}
                      style={{ opacity: notif.read ? 0.82 : 1 }}
                    >
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="fw-bold text-dark">{notif.title}</span>
                          {!notif.read && (
                            <span className="badge rounded-pill bg-primary" style={{ fontSize: '0.68rem' }}>
                              New
                            </span>
                          )}
                        </div>
                        <p className="mb-1 text-secondary small" style={{ lineHeight: 1.55 }}>
                          {notif.message}
                        </p>
                        <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                          {new Date(notif.createdAt).toLocaleString()}
                        </div>
                      </div>
                      {!notif.read && (
                        <button
                          type="button"
                          className="btn btn-sm btn-light border align-self-start rounded-3 fw-semibold flex-shrink-0"
                          onClick={() => markNotificationRead(notif.id)}
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5 text-secondary small">
                  You have no notifications yet.
                </div>
              )}
            </div>
          )}

      <FeedbackModal
        open={bookingModal.open}
        type="success"
        title="Appointment Requested!"
        message={bookingModal.message}
        primaryLabel="View Status"
        secondaryLabel="Book Another"
        onSecondary={() => setBookingModal({ open: false, message: '' })}
        onPrimary={() => {
          setBookingModal({ open: false, message: '' });
          setActiveTab('status');
        }}
      />
    </DashboardShell>
  );
}
