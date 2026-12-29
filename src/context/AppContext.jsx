import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_TIME_SLOTS,
  STORAGE_KEYS,
  generateId,
  readStorage,
  seedInitialData,
  writeStorage,
} from '../utils/localStorage';
import {
  getCurrentSession,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from '../utils/auth';
import { buildNotificationMessage, isSlotBooked } from '../utils/appointmentUtils';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Ensure demo data exists in localStorage before reading initial state
  seedInitialData();

  const [users, setUsers] = useState(() => readStorage(STORAGE_KEYS.USERS, []));
  const [appointments, setAppointments] = useState(() => readStorage(STORAGE_KEYS.APPOINTMENTS, []));
  const [availability, setAvailability] = useState(() => readStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, {}));
  const [notifications, setNotifications] = useState(() => readStorage(STORAGE_KEYS.NOTIFICATIONS, []));
  const [session, setSession] = useState(() => getCurrentSession());
  const [activeToasts, setActiveToasts] = useState([]);

  const syncFromStorage = useCallback(() => {
    setUsers(readStorage(STORAGE_KEYS.USERS, []));
    setAppointments(readStorage(STORAGE_KEYS.APPOINTMENTS, []));
    setAvailability(readStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, {}));
    setNotifications(readStorage(STORAGE_KEYS.NOTIFICATIONS, []));
    setSession(getCurrentSession());
  }, []);

  useEffect(() => {
    const handleStorageEvent = (e) => {
      if (!e.key || Object.values(STORAGE_KEYS).includes(e.key)) {
        syncFromStorage();
      }
    };
    const handleCustomEvent = () => {
      syncFromStorage();
    };
    const handleFocus = () => {
      syncFromStorage();
    };

    window.addEventListener('storage', handleStorageEvent);
    window.addEventListener('caresoft:storage', handleCustomEvent);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorageEvent);
      window.removeEventListener('caresoft:storage', handleCustomEvent);
      window.removeEventListener('focus', handleFocus);
    };
  }, [syncFromStorage]);

  const dismissToast = useCallback((toastId) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  const pushToast = useCallback((toast) => {
    const id = toast.id || generateId('toast');
    const entry = {
      id,
      type: toast.type || 'info',
      title: toast.title || 'CARESOFT Notification',
      message: toast.message,
      duration: toast.duration ?? 6000,
    };
    setActiveToasts((prev) => {
      if (prev.some((t) => t.id === id)) return prev;
      return [...prev, entry].slice(-4);
    });
    return id;
  }, []);

  const currentUser = useMemo(() => {
    if (!session) return null;
    return users.find((u) => u.id === session.userId) || null;
  }, [session, users]);

  const doctors = useMemo(() => users.filter((u) => u.role === 'doctor'), [users]);

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notifications, currentUser]);

  const unreadNotificationCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  // Register
  const handleRegister = useCallback(
    (payload) => {
      const result = registerUser(payload);
      if (result.ok) {
        syncFromStorage();
      }
      return result;
    },
    [syncFromStorage]
  );

  // Login
  const handleLogin = useCallback(
    (email, password) => {
      const result = loginUser(email, password);
      if (result.ok) {
        syncFromStorage();
      }
      return result;
    },
    [syncFromStorage]
  );

  // Logout
  const handleLogout = useCallback(() => {
    logoutUser();
    setActiveToasts([]);
    syncFromStorage();
  }, [syncFromStorage]);

  // Update Profile
  const handleUpdateProfile = useCallback(
    (userId, updates) => {
      const result = updateUserProfile(userId, updates);
      if (result.ok) {
        // Keep appointment display names in sync if doctor/patient changes name
        if (updates.name) {
          const currentAppointments = readStorage(STORAGE_KEYS.APPOINTMENTS, []);
          const nextAppointments = currentAppointments.map((appt) => {
            if (appt.doctorId === userId) {
              return { ...appt, doctorName: result.user.name, doctorSpecialization: result.user.specialization || appt.doctorSpecialization };
            }
            if (appt.patientId === userId) {
              return { ...appt, patientName: result.user.name };
            }
            return appt;
          });
          writeStorage(STORAGE_KEYS.APPOINTMENTS, nextAppointments);
        }
        syncFromStorage();
        pushToast({
          type: 'success',
          title: 'Profile Updated',
          message: 'Your profile details have been saved successfully.',
        });
      }
      return result;
    },
    [pushToast, syncFromStorage]
  );

  // Add persistent notification
  const addNotification = useCallback((notif) => {
    const existing = readStorage(STORAGE_KEYS.NOTIFICATIONS, []);
    const newNotif = {
      id: generateId('notif'),
      read: false,
      shownAsPopup: false,
      createdAt: new Date().toISOString(),
      ...notif,
    };
    const next = [newNotif, ...existing];
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, next);
    setNotifications(next);
    return newNotif;
  }, []);

  const markNotificationRead = useCallback((notifId) => {
    const existing = readStorage(STORAGE_KEYS.NOTIFICATIONS, []);
    const next = existing.map((n) => (n.id === notifId ? { ...n, read: true } : n));
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, next);
    setNotifications(next);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    const existing = readStorage(STORAGE_KEYS.NOTIFICATIONS, []);
    const next = existing.map((n) =>
      n.userId === currentUser.id ? { ...n, read: true, shownAsPopup: true } : n
    );
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, next);
    setNotifications(next);
  }, [currentUser]);

  const flushUnshownPopups = useCallback(() => {
    if (!currentUser) return;
    const existing = readStorage(STORAGE_KEYS.NOTIFICATIONS, []);
    const unshown = existing.filter((n) => n.userId === currentUser.id && !n.shownAsPopup);
    if (unshown.length === 0) return;

    unshown.slice(0, 3).forEach((n) => {
      pushToast({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        duration: 8000,
      });
    });

    const unshownIds = new Set(unshown.map((n) => n.id));
    const next = existing.map((n) => (unshownIds.has(n.id) ? { ...n, shownAsPopup: true } : n));
    writeStorage(STORAGE_KEYS.NOTIFICATIONS, next);
    setNotifications(next);
  }, [currentUser, pushToast]);

  // Doctor availability management
  const setDoctorDateAvailability = useCallback((doctorId, date, status, slots = DEFAULT_TIME_SLOTS) => {
    const current = readStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, {});
    const doctorSchedule = { ...(current[doctorId] || {}) };
    doctorSchedule[date] = {
      status,
      slots: status === 'available' ? [...slots] : [],
    };
    const next = { ...current, [doctorId]: doctorSchedule };
    writeStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, next);
    setAvailability(next);
    return next;
  }, []);

  const clearDoctorDateAvailability = useCallback((doctorId, date) => {
    const current = readStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, {});
    const doctorSchedule = { ...(current[doctorId] || {}) };
    delete doctorSchedule[date];
    const next = { ...current, [doctorId]: doctorSchedule };
    writeStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, next);
    setAvailability(next);
    return next;
  }, []);

  // Book appointment (patient)
  const bookAppointment = useCallback(
    ({ doctorId, date, time, reason }) => {
      if (!currentUser || currentUser.role !== 'patient') {
        return { ok: false, error: 'Please log in as a patient to book an appointment.' };
      }

      const freshUsers = readStorage(STORAGE_KEYS.USERS, []);
      const doctor = freshUsers.find((u) => u.id === doctorId && u.role === 'doctor');
      if (!doctor) {
        return { ok: false, error: 'Selected doctor could not be found.' };
      }

      const freshAvailability = readStorage(STORAGE_KEYS.DOCTOR_AVAILABILITY, {});
      const dateConfig = freshAvailability?.[doctorId]?.[date];
      if (!dateConfig || dateConfig.status !== 'available') {
        return { ok: false, error: 'Selected date is not available for this doctor.' };
      }
      if (!Array.isArray(dateConfig.slots) || !dateConfig.slots.includes(time)) {
        return { ok: false, error: 'Selected time slot is no longer offered on this date.' };
      }

      const freshAppointments = readStorage(STORAGE_KEYS.APPOINTMENTS, []);
      if (isSlotBooked(freshAppointments, doctorId, date, time)) {
        return {
          ok: false,
          error: 'This time slot has already been booked. Please select another available slot.',
        };
      }

      const now = new Date().toISOString();
      const newAppointment = {
        id: generateId('appointment'),
        doctorId: doctor.id,
        patientId: currentUser.id,
        doctorName: doctor.name,
        doctorSpecialization: doctor.specialization,
        patientName: currentUser.name,
        patientEmail: currentUser.email,
        date,
        time,
        reason: reason.trim(),
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      };

      const nextAppointments = [newAppointment, ...freshAppointments];
      writeStorage(STORAGE_KEYS.APPOINTMENTS, nextAppointments);
      setAppointments(nextAppointments);

      const patientMessage = buildNotificationMessage('Pending', {
        doctorName: doctor.name,
        date,
        time,
      });

      addNotification({
        userId: currentUser.id,
        role: 'patient',
        type: 'info',
        title: 'Appointment Request Submitted',
        message: patientMessage,
        appointmentId: newAppointment.id,
        shownAsPopup: true,
      });

      addNotification({
        userId: doctor.id,
        role: 'doctor',
        type: 'info',
        title: 'New Appointment Request',
        message: `${currentUser.name} requested an appointment on ${date} at ${time}.`,
        appointmentId: newAppointment.id,
        shownAsPopup: false,
      });

      pushToast({
        type: 'success',
        title: 'Request Submitted',
        message: patientMessage,
      });

      return { ok: true, appointment: newAppointment };
    },
    [addNotification, currentUser, pushToast]
  );

  // Update appointment status (Accept / Reject / Cancel)
  const updateAppointmentStatus = useCallback(
    (appointmentId, newStatus) => {
      const freshAppointments = readStorage(STORAGE_KEYS.APPOINTMENTS, []);
      const idx = freshAppointments.findIndex((a) => a.id === appointmentId);
      if (idx === -1) {
        return { ok: false, error: 'Appointment not found.' };
      }

      const target = freshAppointments[idx];
      const updated = {
        ...target,
        status: newStatus,
        updatedAt: new Date().toISOString(),
      };

      const nextAppointments = [...freshAppointments];
      nextAppointments[idx] = updated;
      writeStorage(STORAGE_KEYS.APPOINTMENTS, nextAppointments);
      setAppointments(nextAppointments);

      if (newStatus === 'Confirmed' || newStatus === 'Rejected') {
        const message = buildNotificationMessage(newStatus, {
          doctorName: target.doctorName,
          date: target.date,
          time: target.time,
        });

        addNotification({
          userId: target.patientId,
          role: 'patient',
          type: newStatus === 'Confirmed' ? 'success' : 'danger',
          title: newStatus === 'Confirmed' ? 'Appointment Confirmed' : 'Appointment Declined',
          message,
          appointmentId: target.id,
          shownAsPopup: false,
        });

        pushToast({
          type: newStatus === 'Confirmed' ? 'success' : 'warning',
          title: `Appointment ${newStatus}`,
          message:
            newStatus === 'Confirmed'
              ? `Confirmed ${target.patientName}'s appointment for ${target.date} at ${target.time}. The slot is now reserved.`
              : `Rejected ${target.patientName}'s request. The ${target.time} slot on ${target.date} has been released.`,
        });
      } else if (newStatus === 'Cancelled') {
        const message = buildNotificationMessage('Cancelled', {
          doctorName: target.doctorName,
          date: target.date,
          time: target.time,
        });
        addNotification({
          userId: target.doctorId,
          role: 'doctor',
          type: 'warning',
          title: 'Appointment Cancelled',
          message: `${target.patientName} cancelled the appointment scheduled for ${target.date} at ${target.time}.`,
          appointmentId: target.id,
          shownAsPopup: false,
        });
        pushToast({
          type: 'info',
          title: 'Appointment Cancelled',
          message,
        });
      }

      return { ok: true, appointment: updated };
    },
    [addNotification, pushToast]
  );

  const value = useMemo(
    () => ({
      users,
      doctors,
      appointments,
      availability,
      notifications,
      userNotifications,
      unreadNotificationCount,
      session,
      currentUser,
      activeToasts,
      syncFromStorage,
      register: handleRegister,
      login: handleLogin,
      logout: handleLogout,
      updateProfile: handleUpdateProfile,
      setDoctorDateAvailability,
      clearDoctorDateAvailability,
      bookAppointment,
      updateAppointmentStatus,
      markNotificationRead,
      markAllNotificationsRead,
      flushUnshownPopups,
      pushToast,
      dismissToast,
    }),
    [
      users,
      doctors,
      appointments,
      availability,
      notifications,
      userNotifications,
      unreadNotificationCount,
      session,
      currentUser,
      activeToasts,
      syncFromStorage,
      handleRegister,
      handleLogin,
      handleLogout,
      handleUpdateProfile,
      setDoctorDateAvailability,
      clearDoctorDateAvailability,
      bookAppointment,
      updateAppointmentStatus,
      markNotificationRead,
      markAllNotificationsRead,
      flushUnshownPopups,
      pushToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
