import docRavi from '../assets/doc-ravi.jpg';
import docPriya from '../assets/doc-priya.jpg';
import docRohan from '../assets/doc-rohan.jpg';
import docKavita from '../assets/doc-kavita.jpg';
import aboutDoctor from '../assets/about-banner.png';

const DOCTOR_PHOTO_BY_ID = {
  user_doc_001: docRavi,
  user_doc_002: docPriya,
  user_doc_003: aboutDoctor,
  user_doc_005: docRohan,
  user_doc_006: docKavita,
};

export function getDoctorPhoto(doctor) {
  if (!doctor) return null;
  if (doctor.photoUrl) return doctor.photoUrl;
  return DOCTOR_PHOTO_BY_ID[doctor.id] || null;
}
