import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, Search, Stethoscope, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import DoctorCard from '../components/DoctorCard';
import { SPECIALIZATIONS } from '../utils/localStorage';

export default function Doctors() {
  const { doctors, availability, currentUser } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSpec = searchParams.get('specialization') || 'All';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpec, setSelectedSpec] = useState(initialSpec);

  const filterOptions = useMemo(() => {
    const dynamicSpecs = doctors.map((d) => d.specialization).filter(Boolean);
    return ['All', ...Array.from(new Set([...SPECIALIZATIONS, ...dynamicSpecs]))];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSpec = selectedSpec === 'All' || doc.specialization === selectedSpec;
      const matchesSearch =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        (doc.specialization || '').toLowerCase().includes(query) ||
        (doc.qualification || '').toLowerCase().includes(query);
      return matchesSpec && matchesSearch;
    });
  }, [doctors, searchTerm, selectedSpec]);

  const handleSpecChange = (spec) => {
    setSelectedSpec(spec);
    if (spec === 'All') {
      searchParams.delete('specialization');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ specialization: spec }, { replace: true });
    }
  };

  const handleBook = (doctor) => {
    if (currentUser?.role === 'patient') {
      navigate('/patient-dashboard', { state: { tab: 'book', preselectDoctorId: doctor.id } });
    } else if (currentUser?.role === 'doctor') {
      navigate('/doctor-dashboard');
    } else {
      navigate('/login', {
        state: {
          info: `Please log in as a patient to book an appointment with ${doctor.name}.`,
          preselectDoctorId: doctor.id,
        },
      });
    }
  };

  return (
    <div className="cs-fade-in">
      <section className="cs-page-banner">
        <div className="container position-relative">
          <span className="cs-pill-badge hero mb-3">Available Doctors</span>
          <h1 className="display-5 fw-bold mb-3">Find the right specialist for your care</h1>
          <p className="lead mb-0 opacity-75" style={{ maxWidth: 660 }}>
            Browse every doctor registered in CARESOFT, filter by specialty, and book directly into open calendar slots.
          </p>
        </div>
      </section>

      <section className="cs-section cs-section-muted pt-5">
        <div className="container">
          {/* Search & Filter Bar */}
          <div className="cs-card-static p-3 p-md-4 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-lg-6">
                <div className="position-relative">
                  <Search
                    size={18}
                    className="position-absolute text-muted"
                    style={{ left: 14, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    className="form-control cs-form-control ps-5"
                    placeholder="Search by doctor name, specialization, or qualification..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="btn btn-sm position-absolute text-muted p-1"
                      style={{ right: 8, top: '50%', transform: 'translateY(-50%)' }}
                      onClick={() => setSearchTerm('')}
                      aria-label="Clear search"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0 rounded-start-3">
                    <Filter size={16} style={{ color: '#0d9488' }} />
                  </span>
                  <select
                    className="form-select cs-form-select border-start-0 rounded-end-3"
                    value={selectedSpec}
                    onChange={(e) => handleSpecChange(e.target.value)}
                  >
                    {filterOptions.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec === 'All' ? 'All Specializations' : spec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="col-lg-2 text-lg-end">
                <span className="cs-pill-badge teal w-100 justify-content-center py-2">
                  {filteredDoctors.length} {filteredDoctors.length === 1 ? 'Doctor' : 'Doctors'}
                </span>
              </div>
            </div>
          </div>

          {/* Results */}
          {filteredDoctors.length > 0 ? (
            <div className="row g-4">
              {filteredDoctors.map((doctor) => (
                <div key={doctor.id} className="col-md-6 col-lg-4">
                  <DoctorCard doctor={doctor} availability={availability} onBook={handleBook} />
                </div>
              ))}
            </div>
          ) : (
            <div className="cs-card-static p-5 text-center">
              <div
                className="cs-icon-box mx-auto mb-3"
                style={{ width: 64, height: 64, background: '#e6f7f5', color: '#0d9488' }}
              >
                <Stethoscope size={30} />
              </div>
              <h4 className="fw-bold mb-2">No matching doctors found</h4>
              <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: 460 }}>
                Only doctors registered in this CARESOFT demo appear here. Try clearing your filters or register a new doctor in that specialty.
              </p>
              <div className="d-flex flex-wrap gap-2 justify-content-center">
                <button
                  type="button"
                  className="btn btn-cs-outline"
                  onClick={() => {
                    setSearchTerm('');
                    handleSpecChange('All');
                  }}
                >
                  Clear Filters
                </button>
                <Link to="/register" state={{ role: 'doctor' }} className="btn btn-cs-primary">
                  Register a Doctor
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
