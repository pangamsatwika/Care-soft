import { Award, Calendar, Clock, GraduationCap } from 'lucide-react';
import { getDoctorAvailableDayNames, getInitials } from '../utils/appointmentUtils';
import { getDoctorPhoto } from '../utils/doctorAvatars';

export default function DoctorCard({ doctor, availability, onBook }) {
  const availableDays = getDoctorAvailableDayNames(availability, doctor.id);
  const photo = getDoctorPhoto(doctor);

  return (
    <div className="cs-card h-100 d-flex flex-column overflow-hidden">
      <div className="cs-doctor-card-top d-flex align-items-center gap-3">
        {photo ? (
          <img
            src={photo}
            alt={doctor.name}
            className="cs-doctor-photo"
          />
        ) : (
          <div
            className="cs-avatar-circle"
            style={{
              width: 72,
              height: 72,
              fontSize: '1.3rem',
              background: doctor.avatarColor || 'linear-gradient(135deg, #0d9488, #0b2545)',
            }}
          >
            {getInitials(doctor.name)}
          </div>
        )}
        <div className="min-w-0">
          <span className="cs-pill-badge teal mb-1" style={{ fontSize: '0.73rem', padding: '0.2rem 0.65rem' }}>
            {doctor.specialization}
          </span>
          <h5 className="fw-bold mb-0 text-truncate">{doctor.name}</h5>
        </div>
      </div>

      <div className="p-4 d-flex flex-column flex-grow-1">
        <p className="text-secondary small mb-3" style={{ lineHeight: 1.55 }}>
          {doctor.bio || `Experienced ${doctor.specialization} specialist dedicated to compassionate, modern healthcare.`}
        </p>

        <div className="d-flex flex-column gap-2 small mb-4">
          <div className="d-flex align-items-center gap-2 text-secondary">
            <GraduationCap size={16} className="flex-shrink-0" style={{ color: '#0d9488' }} />
            <span className="text-truncate">{doctor.qualification || 'MBBS, MD'}</span>
          </div>
          <div className="d-flex align-items-center gap-2 text-secondary">
            <Award size={16} className="flex-shrink-0" style={{ color: '#0284c7' }} />
            <span>{doctor.experience || '5'}+ Years of Experience</span>
          </div>
          <div className="d-flex align-items-start gap-2 text-secondary">
            <Clock size={16} className="flex-shrink-0 mt-1" style={{ color: '#0b2545' }} />
            <div>
              {availableDays.length > 0 ? (
                <div className="d-flex flex-wrap gap-1">
                  {availableDays.map((day) => (
                    <span
                      key={day}
                      className="badge rounded-pill"
                      style={{
                        background: '#e6f7f5',
                        color: '#0f766e',
                        fontWeight: 600,
                        fontSize: '0.7rem',
                      }}
                    >
                      {day}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-muted">Availability updating soon</span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-cs-primary w-100 mt-auto py-2"
          onClick={() => onBook(doctor)}
        >
          <Calendar size={17} />
          <span>Book Appointment</span>
        </button>
      </div>
    </div>
  );
}
