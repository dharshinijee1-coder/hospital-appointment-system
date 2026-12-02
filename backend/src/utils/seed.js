require('dotenv').config();
const bcrypt = require('bcryptjs');
const { db } = require('../config/db');

function seedDatabase() {
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (existingUsers.count > 0) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  console.log('Seeding SmartCare Hospital database (Demo Data)...');

  const adminPass = bcrypt.hashSync('Admin@123', 10);
  const doctorPass = bcrypt.hashSync('Doctor@123', 10);
  const patientPass = bcrypt.hashSync('Patient@123', 10);

  // 1. Admin
  const insertUser = db.prepare(`
    INSERT INTO users (full_name, email, password_hash, role, phone)
    VALUES (?, ?, ?, ?, ?)
  `);

  const adminRes = insertUser.run('Dr. Eleanor Vance (Admin)', 'admin@smartcare.demo', adminPass, 'admin', '+1-555-0100');
  const adminId = adminRes.lastInsertRowid;

  // 2. 10 Departments
  const departmentsData = [
    ['Cardiology', 'cardiology', 'Comprehensive heart and vascular care including ECG, echocardiography, and preventive cardiology.', 'HeartPulse', 'Mon-Sat, 09:00 AM - 05:00 PM | Standard & Emergency'],
    ['Neurology', 'neurology', 'Diagnosis and treatment of brain, spine, and nervous system disorders.', 'Brain', 'Mon-Fri, 09:00 AM - 04:00 PM | Specialist Consultations'],
    ['Orthopedics', 'orthopedics', 'Joint replacement, sports medicine, fracture care, and spine rehabilitation.', 'Bone', 'Mon-Sat, 09:00 AM - 05:00 PM | Trauma & Rehab'],
    ['Dermatology', 'dermatology', 'Clinical and cosmetic skin, hair, and nail treatments.', 'Sparkles', 'Mon-Sat, 10:00 AM - 05:00 PM | Outpatient Clinic'],
    ['Pediatrics', 'pediatrics', 'Compassionate medical care for infants, children, and adolescents.', 'Baby', 'Mon-Sat, 08:30 AM - 05:30 PM | Child Wellness'],
    ['General Medicine', 'general-medicine', 'Primary care, chronic disease management, and preventive health checkups.', 'Stethoscope', 'Mon-Sat, 08:00 AM - 06:00 PM | Walk-in & Scheduled'],
    ['ENT', 'ent', 'Ear, nose, throat, and head & neck specialist consultations.', 'Ear', 'Mon-Fri, 09:30 AM - 04:30 PM | Outpatient Clinic'],
    ['Dentistry', 'dentistry', 'Preventive, restorative, and cosmetic dental care for all ages.', 'Smile', 'Mon-Sat, 09:00 AM - 05:00 PM | Dental Suite'],
    ['Gynecology', 'gynecology', 'Women’s reproductive health, prenatal care, and wellness.', 'HeartHandshake', 'Mon-Sat, 09:00 AM - 05:00 PM | Women’s Center'],
    ['Ophthalmology', 'ophthalmology', 'Comprehensive eye exams, cataract care, and vision correction.', 'Eye', 'Mon-Fri, 09:00 AM - 04:30 PM | Vision Center']
  ];

  const insertDept = db.prepare(`
    INSERT INTO departments (name, slug, description, icon, consultation_info)
    VALUES (?, ?, ?, ?, ?)
  `);
  const deptIds = departmentsData.map((d) => Number(insertDept.run(...d).lastInsertRowid));

  // 3. 10 Doctors
  const doctorsData = [
    ['Dr. Arjun Mehta', 'doctor@smartcare.demo', '+1-555-0201', deptIds[0], 'Interventional Cardiologist', 'MD, DM (Cardiology), FACC', 14, 150, 'Senior cardiologist specializing in preventive heart care and echocardiography.'],
    ['Dr. Sarah Lin', 'sarah.lin@smartcare.demo', '+1-555-0202', deptIds[1], 'Clinical Neurologist', 'MD, DM (Neurology)', 11, 140, 'Expert in migraine management, epilepsy, and neurodegenerative disorders.'],
    ['Dr. Marcus Thorne', 'marcus.thorne@smartcare.demo', '+1-555-0203', deptIds[2], 'Orthopedic Surgeon', 'MS (Ortho), Fellowship in Joint Replacement', 16, 130, 'Specializes in minimally invasive knee and hip arthroplasty.'],
    ['Dr. Priya Nair', 'priya.nair@smartcare.demo', '+1-555-0204', deptIds[3], 'Consultant Dermatologist', 'MD (Dermatology)', 9, 100, 'Focused on clinical dermatology, eczema, and laser skin therapies.'],
    ['Dr. David Kim', 'david.kim@smartcare.demo', '+1-555-0205', deptIds[4], 'Senior Pediatrician', 'MD (Pediatrics), FAAP', 12, 95, 'Dedicated to pediatric wellness, immunizations, and adolescent care.'],
    ['Dr. Elena Rostova', 'elena.rostova@smartcare.demo', '+1-555-0206', deptIds[5], 'Internal Medicine Physician', 'MD (Internal Medicine)', 15, 85, 'Primary care physician managing diabetes, hypertension, and preventive health.'],
    ['Dr. Omar Hassan', 'omar.hassan@smartcare.demo', '+1-555-0207', deptIds[6], 'ENT Specialist', 'MS (ENT), DLO', 10, 110, 'Treats sinus disorders, hearing loss, and pediatric ENT conditions.'],
    ['Dr. Hannah Abbott', 'hannah.abbott@smartcare.demo', '+1-555-0208', deptIds[7], 'Chief Dental Surgeon', 'DDS, MDS (Prosthodontics)', 8, 90, 'Provides gentle restorative dentistry, implants, and smile design.'],
    ['Dr. Maya Kapoor', 'maya.kapoor@smartcare.demo', '+1-555-0209', deptIds[8], 'Obstetrician & Gynecologist', 'MD, DGO, FICOG', 13, 125, 'Comprehensive women’s healthcare and high-risk pregnancy management.'],
    ['Dr. Lucas Sterling', 'lucas.sterling@smartcare.demo', '+1-555-0210', deptIds[9], 'Ophthalmic Surgeon', 'MS (Ophthalmology), FRCS', 11, 115, 'Specializes in cataract surgery, glaucoma, and retinal screening.']
  ];

  const insertDoctor = db.prepare(`
    INSERT INTO doctors (user_id, department_id, specialization, qualifications, experience_years, consultation_fee, bio)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAvail = db.prepare(`
    INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes)
    VALUES (?, ?, ?, ?, ?)
  `);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const doctorIds = [];

  doctorsData.forEach((doc) => {
    const uRes = insertUser.run(doc[0], doc[1], doctorPass, 'doctor', doc[2]);
    const dRes = insertDoctor.run(Number(uRes.lastInsertRowid), doc[3], doc[4], doc[5], doc[6], doc[7], doc[8]);
    const doctorId = Number(dRes.lastInsertRowid);
    doctorIds.push({ id: doctorId, userId: Number(uRes.lastInsertRowid), deptId: doc[3], fee: doc[7], name: doc[0] });

    days.forEach((day) => {
      insertAvail.run(doctorId, day, '09:00', '13:00', 30);
      insertAvail.run(doctorId, day, '14:00', '17:00', 30);
    });
  });

  // 4. 20 Patients
  const patientNames = [
    ['Aarav Sharma', 'patient@smartcare.demo', '+1-555-0301', '1992-05-14', 'Male', '120 Oak St, Springfield'],
    ['Sophia Martinez', 'sophia.m@smartcare.demo', '+1-555-0302', '1988-11-22', 'Female', '45 Maple Ave, Springfield'],
    ['Liam OConnor', 'liam.o@smartcare.demo', '+1-555-0303', '1979-03-08', 'Male', '89 Pine Rd, Springfield'],
    ['Emma Watson', 'emma.w@smartcare.demo', '+1-555-0304', '1995-07-19', 'Female', '210 Cedar Ln, Springfield'],
    ['Noah Patel', 'noah.p@smartcare.demo', '+1-555-0305', '2001-01-30', 'Male', '33 Birch Ct, Springfield'],
    ['Olivia Chen', 'olivia.c@smartcare.demo', '+1-555-0306', '1985-09-12', 'Female', '77 Elm St, Springfield'],
    ['Ethan Brooks', 'ethan.b@smartcare.demo', '+1-555-0307', '1990-12-03', 'Male', '14 Walnut Way, Springfield'],
    ['Ava Jenkins', 'ava.j@smartcare.demo', '+1-555-0308', '1998-04-25', 'Female', '65 Willow Dr, Springfield'],
    ['Mason Reed', 'mason.r@smartcare.demo', '+1-555-0309', '1974-08-17', 'Male', '98 Spruce St, Springfield'],
    ['Isabella Gomez', 'isabella.g@smartcare.demo', '+1-555-0310', '1993-02-11', 'Female', '302 Ash Blvd, Springfield'],
    ['Lucas Bennett', 'lucas.b@smartcare.demo', '+1-555-0311', '1982-06-29', 'Male', '55 Poplar Pl, Springfield'],
    ['Mia Foster', 'mia.f@smartcare.demo', '+1-555-0312', '1999-10-05', 'Female', '18 Chestnut Ave, Springfield'],
    ['James Rivera', 'james.r@smartcare.demo', '+1-555-0313', '1968-03-21', 'Male', '404 Sycamore St, Springfield'],
    ['Charlotte Hayes', 'charlotte.h@smartcare.demo', '+1-555-0314', '1991-07-07', 'Female', '29 Magnolia Ln, Springfield'],
    ['Benjamin Price', 'benjamin.p@smartcare.demo', '+1-555-0315', '1987-11-15', 'Male', '81 Hickory Rd, Springfield'],
    ['Amelia Ross', 'amelia.r@smartcare.demo', '+1-555-0316', '1996-05-02', 'Female', '112 Cypress Ct, Springfield'],
    ['Elijah Ward', 'elijah.w@smartcare.demo', '+1-555-0317', '1980-09-28', 'Male', '67 Redwood Dr, Springfield'],
    ['Harper Cox', 'harper.c@smartcare.demo', '+1-555-0318', '2003-12-19', 'Female', '90 Alder St, Springfield'],
    ['Daniel Simmons', 'daniel.s@smartcare.demo', '+1-555-0319', '1976-04-09', 'Male', '155 Juniper Ave, Springfield'],
    ['Evelyn Perry', 'evelyn.p@smartcare.demo', '+1-555-0320', '1994-08-23', 'Female', '230 Sequoia Blvd, Springfield']
  ];

  const insertPatient = db.prepare(`
    INSERT INTO patients (user_id, date_of_birth, gender, address, blood_group, emergency_contact)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const bloodGroups = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-'];
  const patientIds = [];

  patientNames.forEach((p, idx) => {
    const uRes = insertUser.run(p[0], p[1], patientPass, 'patient', p[2]);
    const pRes = insertPatient.run(
      Number(uRes.lastInsertRowid),
      p[3],
      p[4],
      p[5],
      bloodGroups[idx % bloodGroups.length],
      '+1-555-0999'
    );
    patientIds.push({ id: Number(pRes.lastInsertRowid), userId: Number(uRes.lastInsertRowid), name: p[0] });
  });

  // 5. 30 Appointments
  const insertAppt = db.prepare(`
    INSERT INTO appointments (appointment_code, patient_id, doctor_id, department_id, appointment_date, appointment_time, reason, consultation_type, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertInvoice = db.prepare(`
    INSERT INTO invoices (invoice_number, appointment_id, patient_id, doctor_id, amount, payment_status, paid_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertReview = db.prepare(`
    INSERT INTO reviews (appointment_id, patient_id, doctor_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);

  const today = new Date();
  const formatDate = (offsetDays) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  };

  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00'];
  const reasons = [
    'Annual preventive checkup',
    'Follow-up consultation',
    'Persistent headache and fatigue',
    'Chest discomfort evaluation',
    'Knee pain after exercise',
    'Skin rash assessment',
    'Routine dental cleaning',
    'Vision screening'
  ];

  for (let i = 0; i < 30; i++) {
    const pat = patientIds[i % patientIds.length];
    const doc = doctorIds[i % doctorIds.length];
    const offset = i < 12 ? -(12 - i) : i < 18 ? 0 : (i - 17);
    const dateStr = formatDate(offset);
    const timeStr = times[i % times.length];
    const status = offset < 0 ? (i % 5 === 0 ? 'Cancelled' : 'Completed') : offset === 0 ? (i % 2 === 0 ? 'Confirmed' : 'Pending') : 'Pending';
    const cType = i % 3 === 0 ? 'Video' : 'In-Person';
    const code = `SC-${2026001 + i}`;

    const aRes = insertAppt.run(code, pat.id, doc.id, doc.deptId, dateStr, timeStr, reasons[i % reasons.length], cType, status);
    const apptId = Number(aRes.lastInsertRowid);

    const invStatus = status === 'Completed' ? 'Paid' : status === 'Cancelled' ? 'Refunded' : 'Pending';
    const paidAt = invStatus === 'Paid' ? new Date().toISOString() : null;
    insertInvoice.run(`INV-${2026001 + i}`, apptId, pat.id, doc.id, doc.fee, invStatus, paidAt);

    if (status === 'Completed' && i < 10) {
      insertReview.run(apptId, pat.id, doc.id, 4 + (i % 2), 'Very professional, attentive, and thorough consultation.');
    }
  }

  // 6. Notifications
  const insertNotif = db.prepare(`
    INSERT INTO notifications (user_id, title, message, type, is_read)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertNotif.run(patientIds[0].userId, 'Welcome to SmartCare (Demo)', 'Your patient portal is ready. Book appointments anytime.', 'info', 0);
  insertNotif.run(patientIds[0].userId, 'Appointment Confirmed', 'Your upcoming consultation with Dr. Arjun Mehta is confirmed.', 'success', 0);
  insertNotif.run(doctorIds[0].userId, 'Today’s Schedule Ready', 'You have appointments scheduled for today. Review your queue.', 'info', 0);
  insertNotif.run(adminId, 'System Seeded', 'Demo hospital data (10 doctors, 20 patients, 30 appointments) loaded.', 'info', 0);

  // 7. Activity Logs & Settings
  db.prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)').run(adminId, 'SYSTEM_SEED', 'Initialized SmartCare demonstration dataset');
  db.prepare('INSERT INTO system_settings (key, value) VALUES (?, ?)').run('hospital_name', 'SmartCare Medical Center');
  db.prepare('INSERT INTO system_settings (key, value) VALUES (?, ?)').run('emergency_phone', '+1-800-SMARTCARE');
  db.prepare('INSERT INTO system_settings (key, value) VALUES (?, ?)').run('support_email', 'support@smartcare.demo');

  console.log('SmartCare database seeded successfully.');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
