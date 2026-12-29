import { useNavigate } from 'react-router-dom';
import { CalendarCheck2 } from 'lucide-react';
import TreatmentCard from '../components/TreatmentCard';
import { TREATMENTS_DATA } from '../data/siteData';

export default function Treatments() {
  const navigate = useNavigate();

  const handleViewDoctors = (department) => {
    navigate(`/doctors?specialization=${encodeURIComponent(department)}`);
  };

  return (
    <div className="cs-fade-in">
      <section className="cs-page-banner">
        <div className="container position-relative">
          <span className="cs-pill-badge hero mb-3">Departments &amp; Treatments</span>
          <h1 className="display-5 fw-bold mb-3">Specialized care across eight medical centers</h1>
          <p className="lead mb-0 opacity-75" style={{ maxWidth: 660 }}>
            Explore CARESOFT clinical departments and jump straight to registered specialists in each field.
          </p>
        </div>
      </section>

      <section className="cs-section cs-section-muted">
        <div className="container">
          <div className="row g-4">
            {TREATMENTS_DATA.map((treatment) => (
              <div key={treatment.id} className="col-md-6 col-lg-3">
                <TreatmentCard treatment={treatment} onViewDoctors={handleViewDoctors} />
              </div>
            ))}
          </div>

          <div
            className="cs-card-static mt-5 p-4 p-lg-5 text-white d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4"
            style={{ background: 'linear-gradient(135deg, #0b2545 0%, #0d9488 100%)', border: 'none' }}
          >
            <div>
              <h3 className="text-white fw-bold mb-2">Not sure which department you need?</h3>
              <p className="mb-0 opacity-75" style={{ maxWidth: 560 }}>
                Start with a General Medicine specialist who can evaluate your symptoms and guide you to the right care plan.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-light fw-semibold px-4 py-3 rounded-3 d-inline-flex align-items-center gap-2 flex-shrink-0"
              onClick={() => handleViewDoctors('General Medicine')}
            >
              <CalendarCheck2 size={18} style={{ color: '#0d9488' }} />
              <span>View General Physicians</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
