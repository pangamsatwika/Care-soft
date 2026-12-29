import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Eye,
  HeartPulse,
  Smile,
  Sparkles,
  Stethoscope,
} from 'lucide-react';

const ICON_MAP = {
  HeartPulse,
  Brain,
  Bone,
  Sparkles,
  Baby,
  Stethoscope,
  Smile,
  Eye,
};

export default function TreatmentCard({ treatment, onViewDoctors }) {
  const Icon = ICON_MAP[treatment.icon] || Stethoscope;

  return (
    <div className="cs-card cs-treatment-card h-100 p-4 d-flex flex-column">
      <div className="d-flex align-items-start justify-content-between mb-3">
        <div
          className="cs-icon-box"
          style={{
            background: `${treatment.accent}18`,
            color: treatment.accent,
            border: `1px solid ${treatment.accent}30`,
          }}
        >
          <Icon size={25} strokeWidth={2} />
        </div>
        <span className="badge rounded-pill bg-light text-secondary border small fw-semibold">
          Department
        </span>
      </div>

      <h5 className="fw-bold mb-1">{treatment.department}</h5>
      <p className="small fw-semibold mb-2" style={{ color: '#0d9488' }}>
        {treatment.tagline}
      </p>
      <p className="text-secondary small mb-3" style={{ lineHeight: 1.6 }}>
        {treatment.description}
      </p>

      {treatment.highlights && (
        <ul className="list-unstyled small mb-4 d-flex flex-column gap-1">
          {treatment.highlights.map((item) => (
            <li key={item} className="d-flex align-items-center gap-2 text-secondary">
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: treatment.accent,
                  flexShrink: 0,
                }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="btn btn-cs-outline mt-auto w-100 py-2"
        onClick={() => onViewDoctors(treatment.department)}
      >
        <span>View Doctors</span>
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
