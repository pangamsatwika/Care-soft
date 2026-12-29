import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarDays,
  CalendarX,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  Save,
  SlidersHorizontal,
  UserCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import DashboardShell from '../components/DashboardShell';
import Calendar from '../components/Calendar';
import AppointmentCard from '../components/AppointmentCard';
import { DEFAULT_TIME_SLOTS, SPECIALIZATIONS, getISODate } from '../utils/localStorage';
import {
  formatReadableDate,
  getAppointmentStats,
  getBookedSlotsForDate,
  sortAppointmentsByDateTime,
} from '../utils/appointmentUtils';

export default function DoctorDashboard() {
  const {
    currentUser,
    appointments,
    availability,
    userNotifications,
    unreadNotificationCount,
    logout,
    updateProfile,
    setDoctorDateAvailability,
    updateAppointmentStatus,
    syncFromStorage,
    flushUnshownPopups,
    markAllNotificationsRead,
    pushToast,
  } = useApp();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDate, setSelectedDate] = useState(getISODate());

  // Sync & popup notifications on dashboard open
  useEffect(() => {
    syncFromStorage();
    const timer = setTimeout(() => {
      flushUnshownPopups();
    }, 300);
    return () => clearTimeout(timer);
  }, [syncFromStorage, flushUnshownPopups]);

  const doctorId = currentUser?.id;
  const doctorSchedule = useMemo(() => availability?.[doctorId] || {}, [availability, doctorId]);

  const doctorAppointments = useMemo(
    () => sortAppointmentsByDateTime(appointments.filter((a) => a.doctorId === doctorId)),
    [appointments, doctorId]
  );

  const stats = useMemo(() => getAppointmentStats(doctorAppointments), [doctorAppointments]);

  const pendingAppointments = useMemo(
    () => doctorAppointments.filter((a) => a.status === 'Pending'),
    [doctorAppointments]
  );
  const confirmedAppointments = useMemo(
    () => doctorAppointments.filter((a) => a.status === 'Confirmed'),
    [doctorAppointments]
  );
  const rejectedAppointments = useMemo(
    () => doctorAppointments.filter((a) => a.status === 'Rejected'),
    [doctorAppointments]
  );
  const todayAppointments = useMemo(
    () => doctorAppointments.filter((a) => a.date === getISODate() && a.status !== 'Cancelled'),
    [doctorAppointments]
  );

  // Selected date availability state — store overrides keyed by date to avoid effect syncing
  const selectedDateConfig = doctorSchedule?.[selectedDate];
  const bookedSlotsOnSelected = useMemo(
    () => getBookedSlotsForDate(doctorAppointments, doctorId, selectedDate),
    [doctorAppointments, doctorId, selectedDate]
  );

  const [dateDrafts, setDateDrafts] = useState({});
  const activeDraft = dateDrafts[selectedDate] || {
    status: selectedDateConfig?.status || 'unavailable',
    slots: Array.isArray(selectedDateConfig?.slots) ? [...selectedDateConfig.slots] : [],
  };
  const draftStatus = activeDraft.status;
  const draftSlots = activeDraft.slots;

  const updateActiveDraft = (updater) => {
    setDateDrafts((prev) => {
      const base = prev[selectedDate] || {
        status: selectedDateConfig?.status || 'unavailable',
        slots: Array.isArray(selectedDateConfig?.slots) ? [...selectedDateConfig.slots] : [],
      };
      return { ...prev, [selectedDate]: updater(base) };
    });
  };

  const setDraftStatus = (nextStatus) => {
    updateActiveDraft((base) => ({
      ...base,
      status: nextStatus,
      slots: nextStatus === 'available' && base.slots.length === 0 ? [...DEFAULT_TIME_SLOTS] : base.slots,
    }));
  };

  // Bulk availability state
  const [bulkDays, setBulkDays] = useState(7);
  const [bulkSlots, setBulkSlots] = useState([...DEFAULT_TIME_SLOTS]);

  // Profile form state (initialized from currentUser)
  const [profileForm, setProfileForm] = useState(() => ({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    specialization: currentUser?.specialization || SPECIALIZATIONS[0],
    experience: currentUser?.experience || '',
    qualification: currentUser?.qualification || '',
    bio: currentUser?.bio || '',
  }));

  const toggleDraftSlot = (slot) => {
    if (bookedSlotsOnSelected.includes(slot)) return;
    updateActiveDraft((base) => ({
      ...base,
      slots: base.slots.includes(slot)
        ? base.slots.filter((s) => s !== slot)
        : [...base.slots, slot],
    }));
  };

  const handleSaveDateAvailability = (forcedStatus, forcedSlots) => {
    const statusToSave = forcedStatus || draftStatus;
    const rawSlots = forcedSlots || draftSlots;
    const slotsToSave =
      statusToSave === 'available'
        ? rawSlots.length > 0
          ? DEFAULT_TIME_SLOTS.filter((s) => rawSlots.includes(s))
          : [...DEFAULT_TIME_SLOTS]
        : [];

    setDoctorDateAvailability(doctorId, selectedDate, statusToSave, slotsToSave);
    setDateDrafts((prev) => {
      const next = { ...prev };
      delete next[selectedDate];
      return next;
    });
    pushToast({
      type: 'success',
      title: 'Availability Saved',
      message:
        statusToSave === 'available'
          ? `${formatReadableDate(selectedDate)} is now marked Available with ${slotsToSave.length} time slots.`
          : `${formatReadableDate(selectedDate)} is now marked Unavailable.`,
    });
  };

  const handleApplyBulk = () => {
    if (bulkSlots.length === 0) {
      pushToast({
        type: 'warning',
        title: 'Select Time Slots',
        message: 'Please select at least one time slot before applying bulk availability.',
      });
      return;
    }

    const orderedSlots = DEFAULT_TIME_SLOTS.filter((s) => bulkSlots.includes(s));
    const today = new Date();
    for (let i = 0; i < Number(bulkDays); i += 1) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const iso = getISODate(d);
      setDoctorDateAvailability(doctorId, iso, 'available', orderedSlots);
    }

    pushToast({
      type: 'success',
      title: 'Schedule Updated',
      message: `Marked the next ${bulkDays} days as available with ${orderedSlots.length} daily slots.`,
    });
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) return;
    updateProfile(doctorId, profileForm);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: UserCircle2 },
    { id: 'calendar', label: 'My Calendar', icon: CalendarDays },
    { id: 'availability', label: 'Manage Availability', icon: SlidersHorizontal },
    {
      id: 'requests',
      label: 'Appointment Requests',
      icon: ClipboardList,
      badge: pendingAppointments.length,
    },
    {
      id: 'confirmed',
      label: 'Confirmed Appointments',
      icon: CalendarCheck,
      badge: confirmedAppointments.length,
    },
    { id: 'rejected', label: 'Rejected Appointments', icon: CalendarX },
  ];

  return (
    <DashboardShell
      user={currentUser}
      roleLabel={currentUser?.specialization || 'Doctor Portal'}
      items={sidebarItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={handleLogout}
      unreadCount={unreadNotificationCount}
      onBellClick={() => {
        markAllNotificationsRead();
        setActiveTab('requests');
      }}
      primaryAction={
        <button
          type="button"
          className="btn btn-cs-primary py-2 px-3 small text-nowrap"
          onClick={() => setActiveTab('calendar')}
        >
          <CalendarDays size={16} />
          <span>My Calendar</span>
        </button>
      }
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div>
          <div className="cs-workspace-greeting mb-4">
            <div>
              <div className="small fw-semibold mb-1" style={{ color: '#0d9488' }}>
                {currentUser?.specialization || 'Clinical Portal'} • {currentUser?.email}
              </div>
              <h3 className="fw-bold mb-1" style={{ color: '#0b2545' }}>
                Welcome, {currentUser?.name}
              </h3>
              <p className="text-secondary small mb-0">
                You have {pendingAppointments.length} pending request
                {pendingAppointments.length === 1 ? '' : 's'} and {todayAppointments.length} visit
                {todayAppointments.length === 1 ? '' : 's'} scheduled today.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-cs-primary px-4"
                onClick={() => setActiveTab('requests')}
              >
                Review Requests
              </button>
              <button
                type="button"
                className="btn btn-cs-outline"
                onClick={() => setActiveTab('calendar')}
              >
                Update Calendar
              </button>
            </div>
          </div>

          <div className="cs-stats-strip mb-4">
            <div className="row g-0">
              {[
                { label: 'Total', value: stats.total, color: '#0b2545', bg: '#e8eef5', icon: ClipboardList },
                { label: 'Pending', value: stats.pending, color: '#b45309', bg: '#fef3c7', icon: Clock },
                { label: 'Confirmed', value: stats.confirmed, color: '#15803d', bg: '#dcfce7', icon: CheckCircle2 },
                { label: 'Rejected', value: stats.rejected, color: '#b91c1c', bg: '#fee2e2', icon: XCircle },
                { label: 'Today', value: stats.today, color: '#0d9488', bg: '#e6f7f5', icon: CalendarDays },
              ].map((metric) => {
                const Icon = metric.icon;
                return (
                  <div key={metric.label} className="col-6 col-md-4 col-lg">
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
                        style={{ width: 40, height: 40, borderRadius: 11, background: metric.bg, color: metric.color }}
                      >
                        <Icon size={18} />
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
                      <h5 className="fw-bold mb-0">Pending Appointment Requests</h5>
                      <div className="text-muted small">Approve or decline incoming patient requests</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-link p-0 small fw-semibold text-decoration-none text-nowrap"
                      style={{ color: '#0d9488' }}
                      onClick={() => setActiveTab('requests')}
                    >
                      View all →
                    </button>
                  </div>
                  {pendingAppointments.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                      {pendingAppointments.slice(0, 4).map((appt) => (
                        <AppointmentCard
                          key={appt.id}
                          appointment={appt}
                          viewAs="doctor"
                          variant="row"
                          onAccept={(id) => updateAppointmentStatus(id, 'Confirmed')}
                          onReject={(id) => updateAppointmentStatus(id, 'Rejected')}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="cs-card-static p-5 text-center">
                      <CheckCircle2 size={36} className="mb-2" style={{ color: '#0d9488' }} />
                      <h6 className="fw-bold mb-1">All Caught Up!</h6>
                      <p className="text-secondary small mb-0">
                        No pending appointment requests right now. New requests will appear here automatically.
                      </p>
                    </div>
                  )}
                </div>

                <div className="col-xl-4 d-flex flex-column gap-4">
                  <div className="cs-card-static p-3 p-md-4">
                    <h6 className="fw-bold mb-3">Quick Actions</h6>
                    <div className="d-flex flex-column gap-2">
                      <button type="button" className="cs-quick-action-btn" onClick={() => setActiveTab('calendar')}>
                        <CalendarDays size={18} style={{ color: '#0d9488' }} />
                        <span>Manage Monthly Calendar</span>
                      </button>
                      <button type="button" className="cs-quick-action-btn" onClick={() => setActiveTab('availability')}>
                        <SlidersHorizontal size={18} style={{ color: '#0284c7' }} />
                        <span>Bulk Availability Slots</span>
                      </button>
                      <button type="button" className="cs-quick-action-btn" onClick={() => setActiveTab('confirmed')}>
                        <CalendarCheck size={18} style={{ color: '#15803d' }} />
                        <span>View Confirmed Visits</span>
                      </button>
                    </div>
                  </div>

                  <div className="cs-card-static p-3 p-md-4 flex-grow-1">
                    <h6 className="fw-bold mb-3">Recent Activity</h6>
                    {userNotifications.length > 0 ? (
                      <div className="d-flex flex-column gap-2">
                        {userNotifications.slice(0, 4).map((n) => (
                          <div key={n.id} className={`cs-notif-item type-${n.type || 'info'} small`}>
                            <div className="fw-bold text-dark mb-1">{n.title}</div>
                            <div className="text-secondary" style={{ fontSize: '0.82rem', lineHeight: 1.45 }}>
                              {n.message}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted small mb-0 text-center py-3">No recent notifications.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="row justify-content-center">
              <div className="col-xl-8">
                <div className="cs-card-static p-4 p-md-5">
                  <h4 className="fw-bold mb-1">My Doctor Profile</h4>
                  <p className="text-secondary small mb-4">
                    Changes made here update across the public Available Doctors directory and appointments.
                  </p>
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
                      <div className="col-md-6">
                        <label className="cs-form-label">Medical Specialization</label>
                        <select
                          className="form-select cs-form-select"
                          value={profileForm.specialization}
                          onChange={(e) => setProfileForm((p) => ({ ...p, specialization: e.target.value }))}
                        >
                          {SPECIALIZATIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="cs-form-label">Years of Experience</label>
                        <input
                          type="number"
                          className="form-control cs-form-control"
                          value={profileForm.experience}
                          onChange={(e) => setProfileForm((p) => ({ ...p, experience: e.target.value }))}
                          min="0"
                          max="70"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="cs-form-label">Qualification</label>
                        <input
                          type="text"
                          className="form-control cs-form-control"
                          value={profileForm.qualification}
                          onChange={(e) => setProfileForm((p) => ({ ...p, qualification: e.target.value }))}
                        />
                      </div>
                      <div className="col-12">
                        <label className="cs-form-label">Professional Bio</label>
                        <textarea
                          rows="4"
                          className="form-control cs-form-control"
                          value={profileForm.bio}
                          onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                        />
                      </div>
                      <div className="col-12 pt-2">
                        <button type="submit" className="btn btn-cs-primary px-4">
                          <Save size={17} />
                          <span>Save Profile Changes</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* CALENDAR */}
          {activeTab === 'calendar' && (
            <div className="row g-4">
              <div className="col-xl-8">
                <Calendar
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  doctorSchedule={doctorSchedule}
                  doctorAppointments={doctorAppointments}
                />
              </div>
              <div className="col-xl-4">
                <div className="cs-card-static p-4 h-100">
                  <span className="cs-pill-badge teal mb-2">Selected Date</span>
                  <h5 className="fw-bold mb-1">{formatReadableDate(selectedDate)}</h5>
                  <p className="text-muted small mb-3">ISO Key: {selectedDate}</p>

                  <div className="mb-3">
                    <label className="cs-form-label d-block">Date Status</label>
                    <div className="cs-role-switcher">
                      <button
                        type="button"
                        className={`cs-role-btn py-2 ${draftStatus === 'available' ? 'active' : ''}`}
                        onClick={() => setDraftStatus('available')}
                      >
                        Available
                      </button>
                      <button
                        type="button"
                        className={`cs-role-btn py-2 ${draftStatus === 'unavailable' ? 'active' : ''}`}
                        onClick={() => setDraftStatus('unavailable')}
                      >
                        Unavailable
                      </button>
                    </div>
                  </div>

                  {draftStatus === 'available' ? (
                    <div className="mb-4">
                      <label className="cs-form-label d-block">
                        Appointment Time Slots ({draftSlots.length} selected)
                      </label>
                      <div className="d-flex flex-wrap gap-2">
                        {DEFAULT_TIME_SLOTS.map((slot) => {
                          const isBooked = bookedSlotsOnSelected.includes(slot);
                          const isSelected = draftSlots.includes(slot) || isBooked;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isBooked}
                              onClick={() => toggleDraftSlot(slot)}
                              className={`cs-slot-pill ${isBooked ? 'booked' : isSelected ? 'active' : ''}`}
                              title={isBooked ? 'Already booked by a patient' : 'Toggle slot availability'}
                            >
                              <Clock size={14} />
                              <span>{slot}</span>
                            </button>
                          );
                        })}
                      </div>
                      {bookedSlotsOnSelected.length > 0 && (
                        <div className="small text-warning mt-2 fw-semibold">
                          Orange slots are reserved by active appointments.
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="alert alert-secondary small py-2 rounded-3 mb-4">
                      This date will appear grey on your calendar and will be hidden from patient booking.
                    </div>
                  )}

                  <div className="d-grid gap-2">
                    <button
                      type="button"
                      className="btn btn-cs-primary py-2"
                      onClick={() => handleSaveDateAvailability()}
                    >
                      <Save size={17} />
                      <span>Save Date Settings</span>
                    </button>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-success btn-sm rounded-3 flex-grow-1 fw-semibold"
                        onClick={() => handleSaveDateAvailability('available', [...DEFAULT_TIME_SLOTS])}
                      >
                        Quick Available
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-3 flex-grow-1 fw-semibold"
                        onClick={() => handleSaveDateAvailability('unavailable', [])}
                      >
                        Mark Off
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MANAGE AVAILABILITY */}
          {activeTab === 'availability' && (
            <div className="row g-4">
              <div className="col-lg-6">
                <div className="cs-card-static p-4 h-100">
                  <span className="cs-pill-badge sky mb-2">Bulk Schedule Tool</span>
                  <h4 className="fw-bold mb-2">Apply slots across upcoming days</h4>
                  <p className="text-secondary small mb-4">
                    Quickly open your consultation schedule for the next several days with consistent time slots.
                  </p>

                  <div className="mb-3">
                    <label className="cs-form-label">Number of Days (starting today)</label>
                    <select
                      className="form-select cs-form-select"
                      value={bulkDays}
                      onChange={(e) => setBulkDays(Number(e.target.value))}
                    >
                      <option value={5}>Next 5 days</option>
                      <option value={7}>Next 7 days</option>
                      <option value={14}>Next 14 days</option>
                      <option value={30}>Next 30 days</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="cs-form-label d-block">Daily Time Slots</label>
                    <div className="d-flex flex-wrap gap-2">
                      {DEFAULT_TIME_SLOTS.map((slot) => {
                        const active = bulkSlots.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            className={`cs-slot-pill ${active ? 'active' : ''}`}
                            onClick={() =>
                              setBulkSlots((prev) =>
                                prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
                              )
                            }
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button type="button" className="btn btn-cs-primary w-100 py-2" onClick={handleApplyBulk}>
                    <CalendarCheck size={18} />
                    <span>Apply Availability to {bulkDays} Days</span>
                  </button>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="cs-card-static p-4 h-100">
                  <h5 className="fw-bold mb-3">Upcoming Configured Dates</h5>
                  <div className="table-responsive" style={{ maxHeight: 380 }}>
                    <table className="table cs-table mb-0">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Status</th>
                          <th>Slots</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(doctorSchedule)
                          .sort(([a], [b]) => a.localeCompare(b))
                          .slice(0, 15)
                          .map(([iso, info]) => (
                            <tr
                              key={iso}
                              style={{ cursor: 'pointer' }}
                              onClick={() => {
                                setSelectedDate(iso);
                                setActiveTab('calendar');
                              }}
                            >
                              <td className="fw-semibold">{formatReadableDate(iso)}</td>
                              <td>
                                <span
                                  className={`cs-status-badge ${
                                    info.status === 'available'
                                      ? 'status-badge-confirmed'
                                      : 'status-badge-cancelled'
                                  }`}
                                >
                                  {info.status === 'available' ? 'Available' : 'Unavailable'}
                                </span>
                              </td>
                              <td>{info.slots?.length || 0} slots</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* APPOINTMENT REQUESTS */}
          {activeTab === 'requests' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="fw-bold mb-0">Pending Appointment Requests ({pendingAppointments.length})</h5>
                  <p className="text-muted small mb-0">
                    Accepting reserves the slot; rejecting releases it for other patients and notifies the requester.
                  </p>
                </div>
              </div>

              {pendingAppointments.length > 0 ? (
                <div className="row g-3">
                  {pendingAppointments.map((appt) => (
                    <div key={appt.id} className="col-lg-6">
                      <AppointmentCard
                        appointment={appt}
                        viewAs="doctor"
                        onAccept={(id) => updateAppointmentStatus(id, 'Confirmed')}
                        onReject={(id) => updateAppointmentStatus(id, 'Rejected')}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="cs-card-static p-5 text-center">
                  <CheckCircle2 size={40} className="mb-2" style={{ color: '#0d9488' }} />
                  <h5 className="fw-bold">No Pending Requests</h5>
                  <p className="text-secondary small mb-0">
                    New appointment requests from patients will appear here automatically.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* CONFIRMED */}
          {activeTab === 'confirmed' && (
            <div>
              <h5 className="fw-bold mb-3">Confirmed Appointments ({confirmedAppointments.length})</h5>
              {confirmedAppointments.length > 0 ? (
                <div className="row g-3">
                  {confirmedAppointments.map((appt) => (
                    <div key={appt.id} className="col-lg-6">
                      <AppointmentCard appointment={appt} viewAs="doctor" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="cs-card-static p-5 text-center text-secondary small">
                  You have no confirmed appointments yet.
                </div>
              )}
            </div>
          )}

          {/* REJECTED */}
          {activeTab === 'rejected' && (
            <div>
              <h5 className="fw-bold mb-3">Rejected Appointments ({rejectedAppointments.length})</h5>
              {rejectedAppointments.length > 0 ? (
                <div className="row g-3">
                  {rejectedAppointments.map((appt) => (
                    <div key={appt.id} className="col-lg-6">
                      <AppointmentCard appointment={appt} viewAs="doctor" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="cs-card-static p-5 text-center text-secondary small">
                  No rejected appointments on record.
                </div>
              )}
            </div>
          )}
    </DashboardShell>
  );
}
