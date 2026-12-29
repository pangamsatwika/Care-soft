export const STORAGE_KEYS = {
  USERS: 'caresoft_users',
  APPOINTMENTS: 'caresoft_appointments',
  DOCTOR_AVAILABILITY: 'caresoft_doctor_availability',
  NOTIFICATIONS: 'caresoft_notifications',
  CURRENT_SESSION: 'caresoft_current_session',
  MESSAGES: 'caresoft_contact_messages',
};

export const DEFAULT_TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
];

export const SPECIALIZATIONS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Dermatology',
  'Pediatrics',
  'General Medicine',
  'Dental Care',
  'Ophthalmology',
];

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    // Notify listeners in the same tab too (native storage event only fires across tabs)
    window.dispatchEvent(new CustomEvent('caresoft:storage', { detail: { key } }));
  } catch (err) {
    console.error(`Failed to write localStorage key "${key}":`, err);
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent('caresoft:storage', { detail: { key } }));
  } catch (err) {
    console.error(`Failed to remove localStorage key "${key}":`, err);
  }
}

export function generateId(prefix = 'id') {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}

export function getISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildSeedDates(offsets, slots = DEFAULT_TIME_SLOTS) {
  const result = {};
  const today = new Date();
  offsets.forEach((offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    result[getISODate(d)] = {
      status: 'available',
      slots: [...slots],
    };
  });
  return result;
}

export function formatDoctorName(name = '') {
  const trimmed = name.trim();
  if (!trimmed) return 'Dr. Specialist';
  return /^dr\.?\s/i.test(trimmed) ? trimmed.replace(/^dr\.?\s+/i, 'Dr. ') : `Dr. ${trimmed}`;
}

export function getDoctorPlainName(name = '') {
  return name.trim().replace(/^dr\.?\s+/i, '');
}

export function seedInitialData() {
  const existingUsers = readStorage(STORAGE_KEYS.USERS, null);
  if (existingUsers !== null) {
    return;
  }

  const now = new Date().toISOString();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const inThreeDays = new Date();
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  const inTwoDays = new Date();
  inTwoDays.setDate(inTwoDays.getDate() + 2);

  const seedUsers = [
    {
      id: 'user_doc_001',
      name: 'Dr. Ravi Kumar',
      email: 'ravi@caresoft.demo',
      phone: '+1 (555) 234-8901',
      password: 'password123',
      role: 'doctor',
      specialization: 'Cardiology',
      experience: '14',
      qualification: 'MD, DM (Cardiology)',
      bio: 'Senior interventional cardiologist dedicated to preventive heart care, echocardiography, and minimally invasive cardiac therapies.',
      avatarColor: '#0d9488',
      createdAt: now,
    },
    {
      id: 'user_doc_002',
      name: 'Dr. Priya Nair',
      email: 'priya@caresoft.demo',
      phone: '+1 (555) 345-6721',
      password: 'password123',
      role: 'doctor',
      specialization: 'Neurology',
      experience: '11',
      qualification: 'MBBS, MD, DM (Neurology)',
      bio: 'Specialist in migraine management, epilepsy care, stroke rehabilitation, and comprehensive neurological diagnostics.',
      avatarColor: '#0f2942',
      createdAt: now,
    },
    {
      id: 'user_doc_003',
      name: 'Dr. Arjun Mehta',
      email: 'arjun@caresoft.demo',
      phone: '+1 (555) 456-7822',
      password: 'password123',
      role: 'doctor',
      specialization: 'Orthopedics',
      experience: '16',
      qualification: 'MS (Orthopedics), Fellowship in Joint Replacement',
      bio: 'Orthopedic surgeon experienced in sports injuries, arthroscopic reconstruction, and robotic-assisted knee and hip replacements.',
      avatarColor: '#0284c7',
      createdAt: now,
    },
    {
      id: 'user_doc_004',
      name: 'Dr. Meera Iyer',
      email: 'meera@caresoft.demo',
      phone: '+1 (555) 567-8933',
      password: 'password123',
      role: 'doctor',
      specialization: 'Dermatology',
      experience: '9',
      qualification: 'MD (Dermatology, Venereology)',
      bio: 'Clinical and aesthetic dermatologist focusing on eczema, acne therapy, skin screenings, and modern laser treatments.',
      avatarColor: '#0891b2',
      createdAt: now,
    },
    {
      id: 'user_doc_005',
      name: 'Dr. Rohan Kapoor',
      email: 'rohan@caresoft.demo',
      phone: '+1 (555) 678-9044',
      password: 'password123',
      role: 'doctor',
      specialization: 'Pediatrics',
      experience: '12',
      qualification: 'MBBS, MD (Pediatrics)',
      bio: 'Compassionate pediatrician providing newborn wellness checks, immunizations, and adolescent preventive healthcare.',
      avatarColor: '#0f766e',
      createdAt: now,
    },
    {
      id: 'user_doc_006',
      name: 'Dr. Kavita Desai',
      email: 'kavita@caresoft.demo',
      phone: '+1 (555) 789-0155',
      password: 'password123',
      role: 'doctor',
      specialization: 'General Medicine',
      experience: '10',
      qualification: 'MBBS, MD (Internal Medicine)',
      bio: 'Primary care physician helping families manage chronic wellness, diabetes, hypertension, and acute illnesses.',
      avatarColor: '#1e3a5f',
      createdAt: now,
    },
    {
      id: 'user_pat_001',
      name: 'Ananya Sharma',
      email: 'ananya@caresoft.demo',
      phone: '+1 (555) 987-6543',
      age: '29',
      gender: 'Female',
      password: 'password123',
      role: 'patient',
      createdAt: now,
    },
  ];

  const seedAvailability = {
    user_doc_001: {
      ...buildSeedDates([0, 1, 2, 3, 4, 6, 8, 10]),
      [getISODate(new Date(Date.now() + 5 * 86400000))]: { status: 'unavailable', slots: [] },
    },
    user_doc_002: buildSeedDates([1, 2, 4, 5, 7, 9, 11]),
    user_doc_003: buildSeedDates([0, 2, 3, 5, 6, 8, 12]),
    user_doc_004: buildSeedDates([1, 3, 4, 6, 7, 10, 13]),
    user_doc_005: buildSeedDates([0, 1, 3, 4, 5, 8, 9]),
    user_doc_006: buildSeedDates([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
  };

  const seedAppointments = [
    {
      id: 'appointment_seed_001',
      doctorId: 'user_doc_001',
      patientId: 'user_pat_001',
      doctorName: 'Dr. Ravi Kumar',
      doctorSpecialization: 'Cardiology',
      patientName: 'Ananya Sharma',
      patientEmail: 'ananya@caresoft.demo',
      date: getISODate(tomorrow),
      time: '10:00 AM',
      reason: 'Annual preventive cardiac screening and ECG review',
      status: 'Confirmed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'appointment_seed_002',
      doctorId: 'user_doc_002',
      patientId: 'user_pat_001',
      doctorName: 'Dr. Priya Nair',
      doctorSpecialization: 'Neurology',
      patientName: 'Ananya Sharma',
      patientEmail: 'ananya@caresoft.demo',
      date: getISODate(inTwoDays),
      time: '02:00 PM',
      reason: 'Recurring tension headaches consultation',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'appointment_seed_003',
      doctorId: 'user_doc_003',
      patientId: 'user_pat_001',
      doctorName: 'Dr. Arjun Mehta',
      doctorSpecialization: 'Orthopedics',
      patientName: 'Ananya Sharma',
      patientEmail: 'ananya@caresoft.demo',
      date: getISODate(inThreeDays),
      time: '11:00 AM',
      reason: 'Mild knee soreness after running',
      status: 'Rejected',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const seedNotifications = [
    {
      id: 'notif_seed_001',
      userId: 'user_pat_001',
      role: 'patient',
      type: 'success',
      title: 'Appointment Confirmed',
      message: `Great news! Dr. Ravi Kumar has accepted your appointment. Your appointment is confirmed for ${getISODate(tomorrow)} at 10:00 AM.`,
      appointmentId: 'appointment_seed_001',
      read: false,
      shownAsPopup: true,
      createdAt: now,
    },
    {
      id: 'notif_seed_002',
      userId: 'user_pat_001',
      role: 'patient',
      type: 'danger',
      title: 'Appointment Declined',
      message: 'Your appointment request with Dr. Arjun Mehta was declined. Please select another available date or doctor.',
      appointmentId: 'appointment_seed_003',
      read: false,
      shownAsPopup: true,
      createdAt: now,
    },
    {
      id: 'notif_seed_003',
      userId: 'user_doc_002',
      role: 'doctor',
      type: 'info',
      title: 'New Appointment Request',
      message: `Ananya Sharma requested an appointment on ${getISODate(inTwoDays)} at 02:00 PM.`,
      appointmentId: 'appointment_seed_002',
      read: false,
      shownAsPopup: true,
      createdAt: now,
    },
  ];

  writeStorage(STORAGE_KEYS.USERS, seedUsers);
  writeStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, seedAvailability);
  writeStorage(STORAGE_KEYS.APPOINTMENTS, seedAppointments);
  writeStorage(STORAGE_KEYS.NOTIFICATIONS, seedNotifications);
}
