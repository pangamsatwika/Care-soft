import { DEFAULT_TIME_SLOTS, formatDoctorName, getISODate } from './localStorage';

export const STATUS_META = {
  Pending: {
    badgeClass: 'status-badge-pending',
    label: 'Pending',
  },
  Confirmed: {
    badgeClass: 'status-badge-confirmed',
    label: 'Confirmed',
  },
  Rejected: {
    badgeClass: 'status-badge-rejected',
    label: 'Rejected',
  },
  Cancelled: {
    badgeClass: 'status-badge-cancelled',
    label: 'Cancelled',
  },
};

export function sortAppointmentsByDateTime(appointments) {
  return [...appointments].sort((a, b) => {
    const cmp = a.date.localeCompare(b.date);
    if (cmp !== 0) return cmp;
    return DEFAULT_TIME_SLOTS.indexOf(a.time) - DEFAULT_TIME_SLOTS.indexOf(b.time);
  });
}

export function isSlotBooked(appointments, doctorId, date, time) {
  return appointments.some(
    (appt) =>
      appt.doctorId === doctorId &&
      appt.date === date &&
      appt.time === time &&
      (appt.status === 'Pending' || appt.status === 'Confirmed')
  );
}

export function getBookedSlotsForDate(appointments, doctorId, date) {
  return appointments
    .filter(
      (appt) =>
        appt.doctorId === doctorId &&
        appt.date === date &&
        (appt.status === 'Pending' || appt.status === 'Confirmed')
    )
    .map((appt) => appt.time);
}

export function getAvailableDatesForDoctor(availabilityMap, doctorId, appointments = [], includePast = false) {
  const doctorSchedule = availabilityMap?.[doctorId] || {};
  const today = getISODate();

  return Object.entries(doctorSchedule)
    .filter(([date, info]) => {
      if (!info || info.status !== 'available') return false;
      if (!includePast && date < today) return false;
      const configuredSlots = Array.isArray(info.slots) ? info.slots : [];
      if (configuredSlots.length === 0) return false;
      const bookedSlots = getBookedSlotsForDate(appointments, doctorId, date);
      return configuredSlots.some((slot) => !bookedSlots.includes(slot));
    })
    .map(([date]) => date)
    .sort((a, b) => a.localeCompare(b));
}

export function getAvailableSlotsForDoctorDate(availabilityMap, doctorId, date, appointments = []) {
  const info = availabilityMap?.[doctorId]?.[date];
  if (!info || info.status !== 'available') return [];
  const configuredSlots = Array.isArray(info.slots) ? info.slots : [];
  const bookedSlots = getBookedSlotsForDate(appointments, doctorId, date);
  return configuredSlots.filter((slot) => !bookedSlots.includes(slot));
}

export function getAppointmentStats(appointments) {
  const today = getISODate();
  return {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'Pending').length,
    confirmed: appointments.filter((a) => a.status === 'Confirmed').length,
    rejected: appointments.filter((a) => a.status === 'Rejected').length,
    cancelled: appointments.filter((a) => a.status === 'Cancelled').length,
    today: appointments.filter((a) => a.date === today && a.status !== 'Cancelled').length,
  };
}

export function formatReadableDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDoctorAvailableDayNames(availabilityMap, doctorId) {
  const schedule = availabilityMap?.[doctorId] || {};
  const today = getISODate();
  const dayNames = new Set();

  Object.entries(schedule).forEach(([date, info]) => {
    if (date >= today && info?.status === 'available' && info?.slots?.length > 0) {
      const [y, m, d] = date.split('-').map(Number);
      const day = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short' });
      dayNames.add(day);
    }
  });

  const order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return order.filter((day) => dayNames.has(day));
}

export function buildNotificationMessage(type, { doctorName, date, time }) {
  const formattedDoctor = formatDoctorName(doctorName);
  if (type === 'Confirmed') {
    return `Great news! ${formattedDoctor} has accepted your appointment. Your appointment is confirmed for ${date} at ${time}.`;
  }
  if (type === 'Rejected') {
    return `Your appointment request with ${formattedDoctor} was declined. Please select another available date or doctor.`;
  }
  if (type === 'Pending') {
    return 'Your appointment request has been submitted successfully and is waiting for doctor approval.';
  }
  return `Your appointment with ${formattedDoctor} on ${date} at ${time} has been cancelled.`;
}

export function getInitials(name = '') {
  const cleaned = name.replace(/^dr\.?\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
