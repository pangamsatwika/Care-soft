import { CalendarDays, CheckCircle2, Clock, Mail, MessageSquareText, XCircle } from 'lucide-react';
import { STATUS_META, formatReadableDate, getInitials } from '../utils/appointmentUtils';

const STATUS_ACCENT = {
  Pending: '#f59e0b',
  Confirmed: '#16a34a',
  Rejected: '#dc2626',
  Cancelled: '#94a3b8',
};

export default function AppointmentCard({
  appointment,
  viewAs = 'doctor', // 'doctor' | 'patient'
  variant = 'card', // 'card' | 'row'
  photo = null,
  onAccept,
  onReject,
  onCancel,
}) {
  const meta = STATUS_META[appointment.status] || STATUS_META.Pending;
  const accent = STATUS_ACCENT[appointment.status] || '#0d9488';
  const title = viewAs === 'doctor' ? appointment.patientName : appointment.doctorName;
  const subtitle = viewAs === 'doctor' ? appointment.patientEmail : appointment.doctorSpecialization;

  const renderAvatar = (size = 46) => {
    if (photo && viewAs === 'patient') {
      return (
        <img
          src={photo}
          alt={title}
          className="flex-shrink-0"
          style={{
            width: size,
            height: size,
            borderRadius: 14,
            objectFit: 'cover',
            objectPosition: 'top center',
            border: '2px solid #e6f7f5',
          }}
        />
      );
    }

    return (
      <div
        className="cs-avatar-circle flex-shrink-0"
        style={{
          width: size,
          height: size,
          borderRadius: 14,
          fontSize: size >= 46 ? '0.95rem' : '0.85rem',
          background:
            viewAs === 'doctor'
              ? 'linear-gradient(135deg, #0b2545 0%, #0284c7 100%)'
              : 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)',
          boxShadow: 'none',
        }}
      >
        {getInitials(title)}
      </div>
    );
  };

  if (variant === 'row') {
    return (
      <div
        className="cs-appt-row"
        style={{ borderLeftColor: accent }}
      >
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="d-flex align-items-start gap-3 min-w-0 flex-grow-1">
            {renderAvatar(46)}
            <div className="min-w-0 flex-grow-1">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                <h6 className="fw-bold mb-0 text-truncate" style={{ color: '#0b2545' }}>
                  {title}
                </h6>
                <span className={`cs-status-badge ${meta.badgeClass}`}>{meta.label}</span>
              </div>

              <div className="text-muted small d-flex flex-wrap align-items-center gap-3 mb-2">
                <span className="d-inline-flex align-items-center gap-1">
                  {viewAs === 'doctor' && <Mail size={13} />}
                  <span>{subtitle}</span>
                </span>
                <span className="cs-meta-chip">
                  <CalendarDays size={13} style={{ color: '#0d9488' }} />
                  <span>{formatReadableDate(appointment.date)}</span>
                </span>
                <span className="cs-meta-chip">
                  <Clock size={13} style={{ color: '#0284c7' }} />
                  <span>{appointment.time}</span>
                </span>
              </div>

              <div className="small text-secondary d-flex align-items-start gap-2">
                <MessageSquareText size={14} className="flex-shrink-0 mt-1" style={{ color: '#0d9488' }} />
                <span>{appointment.reason}</span>
              </div>
            </div>
          </div>

          <div className="d-flex flex-row flex-md-column gap-2 flex-shrink-0 align-self-md-center">
            {viewAs === 'doctor' && appointment.status === 'Pending' && (
              <>
                <button
                  type="button"
                  className="btn btn-cs-primary btn-sm py-2 px-3 text-nowrap"
                  onClick={() => onAccept?.(appointment.id)}
                >
                  <CheckCircle2 size={15} />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm rounded-3 fw-semibold py-2 px-3 text-nowrap d-inline-flex align-items-center justify-content-center gap-1"
                  onClick={() => onReject?.(appointment.id)}
                >
                  <XCircle size={15} />
                  <span>Reject</span>
                </button>
              </>
            )}

            {viewAs === 'patient' && (appointment.status === 'Pending' || appointment.status === 'Confirmed') && onCancel && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm rounded-3 fw-semibold py-2 px-3 text-nowrap"
                onClick={() => onCancel(appointment.id)}
              >
                Cancel Visit
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="cs-appt-card h-100 d-flex flex-column"
      style={{ borderTopColor: accent }}
    >
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <div className="d-flex align-items-center gap-3 min-w-0">
          {renderAvatar(48)}
          <div className="min-w-0">
            <h6 className="fw-bold mb-0 text-truncate" style={{ color: '#0b2545' }}>
              {title}
            </h6>
            <div className="text-muted small text-truncate">
              {viewAs === 'doctor' ? (
                <span className="d-inline-flex align-items-center gap-1">
                  <Mail size={13} className="flex-shrink-0" />
                  <span className="text-truncate">{subtitle}</span>
                </span>
              ) : (
                subtitle
              )}
            </div>
          </div>
        </div>

        <span className={`cs-status-badge ${meta.badgeClass} flex-shrink-0`}>{meta.label}</span>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <span className="cs-meta-chip filled">
          <CalendarDays size={14} style={{ color: '#0d9488' }} />
          <span>{formatReadableDate(appointment.date)}</span>
        </span>
        <span className="cs-meta-chip filled">
          <Clock size={14} style={{ color: '#0284c7' }} />
          <span>{appointment.time}</span>
        </span>
      </div>

      <div className="p-3 rounded-3 bg-light border small text-secondary mb-3 flex-grow-1">
        <div className="d-flex align-items-center gap-1 fw-semibold mb-1" style={{ fontSize: '0.75rem', color: '#0b2545' }}>
          <MessageSquareText size={13} style={{ color: '#0d9488' }} />
          <span>Reason for Visit</span>
        </div>
        <p className="mb-0" style={{ lineHeight: 1.5 }}>{appointment.reason}</p>
      </div>

      {viewAs === 'doctor' && appointment.status === 'Pending' && (
        <div className="d-flex flex-wrap gap-2 mt-auto">
          <button
            type="button"
            className="btn btn-cs-primary flex-grow-1 py-2 small text-nowrap"
            onClick={() => onAccept?.(appointment.id)}
          >
            <CheckCircle2 size={16} />
            <span>Accept Appointment</span>
          </button>
          <button
            type="button"
            className="btn btn-outline-danger rounded-3 fw-semibold flex-grow-1 py-2 small d-inline-flex align-items-center justify-content-center gap-1 text-nowrap"
            onClick={() => onReject?.(appointment.id)}
          >
            <XCircle size={16} />
            <span>Reject Appointment</span>
          </button>
        </div>
      )}

      {viewAs === 'patient' && (appointment.status === 'Pending' || appointment.status === 'Confirmed') && onCancel && (
        <div className="mt-auto">
          <button
            type="button"
            className="btn btn-outline-danger btn-sm rounded-3 fw-semibold w-100 py-2"
            onClick={() => onCancel(appointment.id)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </div>
  );
}
