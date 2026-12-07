# SMARTCARE – Hospital Appointment & Management System Documentation

> **Academic Demonstration Notice:** This application is an academic demonstration platform. Payments use a clearly labelled simulated payment flow, and no real clinical or financial transactions occur.

---

## 1. Project Overview & Tech Stack

**SMARTCARE** is a full-stack Hospital Appointment & Management System supporting three role-based portals (**Admin**, **Doctor**, and **Patient**) alongside a public landing page.

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Framer Motion, Lucide React, Recharts, `qrcode.react`, Axios |
| **Backend** | Node.js (CommonJS), Express v5, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, `multer`, `cors`, `dotenv`, `uuid` |
| **Database** | SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`) with `WAL` journal mode and `PRAGMA foreign_keys = ON` |
| **Testing & Linting** | Node.js built-in test runner (`node --test tests/*.test.js`), `oxlint` (frontend) |

---

## 2. Folder Structure

```text
Hospital Appointment System/
├── .gitignore
├── README.md
├── DOCUMENTATION.md
├── start.bat                          # Windows quick-start script
├── backend/
│   ├── .env.example                   # Environment variable template
│   ├── package.json
│   ├── data/                          # SQLite database files (smartcare.db, -shm, -wal)
│   ├── tests/
│   │   └── api.test.js                # Automated backend API tests
│   └── src/
│       ├── server.js                  # Express app entry point, CORS, static uploads, route mounting
│       ├── config/
│       │   └── db.js                  # SQLite connection, WAL/FK pragmas, schema initialization
│       ├── middleware/
│       │   └── auth.js                # JWT authentication & role-based authorization middleware
│       ├── routes/
│       │   ├── admin.js               # Admin stats, activity logs, system settings
│       │   ├── appointments.js        # Booking, rescheduling, status updates, reviews, live queue
│       │   ├── auth.js                # Register, login, profile, avatar upload, password reset
│       │   ├── billing.js             # Invoices, simulated payment, admin refunds
│       │   ├── departments.js         # Department CRUD
│       │   ├── doctors.js             # Doctor CRUD, availability, slot generation
│       │   ├── notifications.js       # User notifications & read-state management
│       │   ├── patients.js            # Patient listing, update, deletion
│       │   └── prescriptions.js       # Prescription listing & creation
│       └── utils/
│           ├── helpers.js             # createNotification() and logActivity()
│           └── seed.js                # Database seed script with demo accounts & sample data
└── frontend/
    ├── .oxlintrc.json
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── main.jsx                   # React root mount
        ├── App.jsx                    # ErrorBoundary, Providers, lazy-loaded routes
        ├── App.css
        ├── index.css
        ├── assets/                    # Static images (hero.png, stethoscope-3d.jpg, etc.)
        ├── components/
        │   ├── ConfirmDialog.jsx      # Reusable confirmation modal
        │   ├── PageSpinner.jsx        # Page & navigation loading spinners
        │   └── ProtectedRoute.jsx     # Role-guarded route wrapper
        ├── context/
        │   ├── AuthContext.jsx        # Auth state, token persistence, login/logout
        │   ├── LanguageContext.jsx    # Multi-language / i18n context
        │   └── ToastContext.jsx       # Toast notification context
        ├── layouts/
        │   └── DashboardLayout.jsx    # Shared sidebar/header layout for dashboards
        ├── pages/
        │   ├── LandingPage.jsx        # Public home, about, departments, doctors, FAQ
        │   ├── LoginPage.jsx          # Login & forgot-password flow
        │   ├── RegisterPage.jsx       # Role-aware registration
        │   ├── AdminDashboard.jsx     # Admin analytics, user/dept/billing/settings management
        │   ├── DoctorDashboard.jsx    # Doctor schedule, queue, appointments, prescriptions
        │   └── PatientDashboard.jsx   # Patient booking, appointments, billing, prescriptions
        ├── services/
        │   ├── api.js                 # Axios instance with auth interceptors
        │   ├── adminService.js        # Admin API calls
        │   ├── doctorService.js       # Doctor API calls
        │   ├── landingService.js      # Public landing API calls
        │   └── patientService.js      # Patient API calls
        └── utils/
            └── format.js              # Date, currency, and display formatting helpers
```

---

## 3. Database Schema

Initialized in `backend/src/config/db.js` with `PRAGMA foreign_keys = ON` and `PRAGMA journal_mode = WAL`.

### Entity-Relationship Overview
- `users` (1) ── (1) `doctors` or `patients` (via `user_id`, `ON DELETE CASCADE`)
- `departments` (1) ── (N) `doctors` (`ON DELETE RESTRICT`)
- `doctors` (1) ── (N) `doctor_availability` (`ON DELETE CASCADE`)
- `patients` (1) & `doctors` (1) & `departments` (1) ── (N) `appointments`
- `appointments` (1) ── (1) `invoices` (`ON DELETE CASCADE`)
- `appointments` (1) ── (1) `reviews` (`ON DELETE CASCADE`)
- `appointments` (1) ── (1) `prescriptions` (`ON DELETE CASCADE`)
- `users` (1) ── (N) `notifications` (`ON DELETE CASCADE`)
- `users` (1) ── (N) `activity_logs` (`ON DELETE SET NULL`)

### Tables

1. **`users`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `full_name` (TEXT NOT NULL)
   - `email` (TEXT NOT NULL UNIQUE)
   - `password_hash` (TEXT NOT NULL)
   - `role` (TEXT NOT NULL, `CHECK(role IN ('admin', 'doctor', 'patient'))`)
   - `phone`, `security_question`, `security_answer`, `avatar_url` (TEXT)
   - `is_active` (INTEGER NOT NULL DEFAULT 1)
   - `created_at`, `updated_at` (TEXT DEFAULT `datetime('now')`)

2. **`departments`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `name` (TEXT NOT NULL UNIQUE), `slug` (TEXT NOT NULL UNIQUE)
   - `description` (TEXT NOT NULL), `icon` (TEXT DEFAULT `'Stethoscope'`), `consultation_info` (TEXT)
   - `created_at` (TEXT)

3. **`doctors`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `user_id` (INTEGER NOT NULL UNIQUE FK → `users.id`)
   - `department_id` (INTEGER NOT NULL FK → `departments.id`)
   - `specialization` (TEXT NOT NULL), `qualifications` (TEXT NOT NULL)
   - `experience_years` (INTEGER DEFAULT 1), `consultation_fee` (REAL DEFAULT 500)
   - `bio` (TEXT), `is_available` (INTEGER DEFAULT 1), `created_at` (TEXT)

4. **`patients`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `user_id` (INTEGER NOT NULL UNIQUE FK → `users.id`)
   - `date_of_birth` (TEXT), `gender` (TEXT `CHECK(gender IN ('Male', 'Female', 'Other'))`)
   - `address`, `blood_group`, `emergency_contact` (TEXT), `created_at` (TEXT)

5. **`doctor_availability`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `doctor_id` (INTEGER NOT NULL FK → `doctors.id`)
   - `day_of_week` (TEXT NOT NULL, `'Monday'`–`'Sunday'`)
   - `start_time`, `end_time` (TEXT NOT NULL)
   - `slot_duration_minutes` (INTEGER DEFAULT 30), `is_active` (INTEGER DEFAULT 1)
   - `UNIQUE(doctor_id, day_of_week, start_time)`

6. **`appointments`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `appointment_code` (TEXT NOT NULL UNIQUE)
   - `patient_id` (INTEGER NOT NULL FK → `patients.id`)
   - `doctor_id` (INTEGER NOT NULL FK → `doctors.id`)
   - `department_id` (INTEGER NOT NULL FK → `departments.id`)
   - `appointment_date`, `appointment_time`, `reason` (TEXT NOT NULL)
   - `consultation_type` (TEXT DEFAULT `'In-Person'`, `CHECK(consultation_type IN ('In-Person', 'Video'))`)
   - `status` (TEXT DEFAULT `'Pending'`, `CHECK(status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled'))`)
   - `notes` (TEXT), `is_emergency` (INTEGER DEFAULT 0), `token_number` (INTEGER DEFAULT 0)
   - `created_at`, `updated_at` (TEXT)
   - **Unique Index:** `idx_unique_active_slot` on `(doctor_id, appointment_date, appointment_time) WHERE status != 'Cancelled'`

7. **`invoices`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `invoice_number` (TEXT NOT NULL UNIQUE)
   - `appointment_id` (INTEGER NOT NULL UNIQUE FK → `appointments.id`)
   - `patient_id` (INTEGER NOT NULL FK → `patients.id`)
   - `doctor_id` (INTEGER NOT NULL FK → `doctors.id`)
   - `amount` (REAL NOT NULL)
   - `payment_status` (TEXT DEFAULT `'Pending'`, `CHECK(payment_status IN ('Paid', 'Pending', 'Refunded'))`)
   - `payment_method` (TEXT DEFAULT `'Simulated Card'`), `paid_at`, `created_at` (TEXT)

8. **`prescriptions`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `appointment_id` (INTEGER NOT NULL UNIQUE FK → `appointments.id`)
   - `doctor_id` (INTEGER NOT NULL FK → `doctors.id`)
   - `patient_id` (INTEGER NOT NULL FK → `patients.id`)
   - `diagnosis` (TEXT NOT NULL), `medications` (TEXT NOT NULL), `instructions` (TEXT)
   - `created_at` (TEXT DEFAULT `CURRENT_TIMESTAMP`)

9. **`reviews`**
   - `id` (INTEGER PK AUTOINCREMENT)
   - `appointment_id` (INTEGER NOT NULL UNIQUE FK → `appointments.id`)
   - `patient_id` (INTEGER NOT NULL FK → `patients.id`)
   - `doctor_id` (INTEGER NOT NULL FK → `doctors.id`)
   - `rating` (INTEGER NOT NULL `CHECK(rating BETWEEN 1 AND 5)`), `comment` (TEXT), `created_at` (TEXT)

10. **`notifications`**
    - `id` (INTEGER PK AUTOINCREMENT), `user_id` (INTEGER NOT NULL FK → `users.id`)
    - `title`, `message` (TEXT NOT NULL), `type` (TEXT DEFAULT `'info'`), `is_read` (INTEGER DEFAULT 0), `created_at` (TEXT)

11. **`activity_logs`**
    - `id` (INTEGER PK AUTOINCREMENT), `user_id` (INTEGER FK → `users.id` ON DELETE SET NULL)
    - `action` (TEXT NOT NULL), `details` (TEXT), `created_at` (TEXT)

12. **`system_settings`**
    - `key` (TEXT PK), `value` (TEXT NOT NULL)

---

## 4. Business Logic & Rules

### Authentication & Security (`backend/src/routes/auth.js`, `backend/src/middleware/auth.js`)
- **JWT Verification:** `authenticateToken` reads `Authorization: Bearer <token>`, verifies it with `JWT_SECRET`, and checks that the user exists and `is_active === 1` in `users`.
- **Role-Based Access Control (RBAC):** `authorizeRoles(...roles)` restricts routes to specific roles (`admin`, `doctor`, `patient`).
- **Rate Limiting:** `authLimiter` limits `/register`, `/login`, and `/forgot-password` to **50 requests per 15 minutes**.
- **Password Rules:** Minimum 6 characters; hashed with `bcryptjs` (salt rounds = 10). Emails are normalized (`toLowerCase().trim()`).
- **Avatar Uploads:** `multer` stores avatars in `uploads/avatars/`, max size **2 MB**, allowed extensions: `.jpg`, `.jpeg`, `.png`, `.webp`.

### Appointment & Queue Logic (`backend/src/routes/appointments.js`)
- **Past Date Prevention:** Appointments cannot be booked for dates earlier than today (`appointment_date < todayStr`).
- **Double-Booking Prevention:** Enforced both in application logic and at the database level via `idx_unique_active_slot` (`WHERE status != 'Cancelled'`).
- **Token Queue:** Each booking auto-assigns `token_number = MAX(token_number) + 1` for that `(doctor_id, appointment_date)`. Supports `is_emergency` flag.
- **Appointment Code:** Generated as `SC-<last6DigitsOfTimestamp><2RandomDigits>`.
- **Automatic Invoicing:** Booking an appointment automatically creates a `Pending` invoice (`INV-...`) for the doctor's `consultation_fee`.
- **Notifications & Audit:** Booking triggers notifications to both patient and doctor, and logs `APPOINTMENT_BOOKED` in `activity_logs`.

### Billing & Simulated Payments (`backend/src/routes/billing.js`)
- **Role Scoping:** Patients see only their invoices; doctors see invoices for their appointments; admins see all invoices.
- **Simulated Payment:** `POST /api/billing/:id/pay` marks a `Pending` invoice as `Paid` with `payment_method = 'Simulated Payment (Demo)'` and notifies the patient.
- **Refunds:** Only `admin` can issue refunds (`POST /api/billing/:id/refund`), setting `payment_status = 'Refunded'`.

---

## 5. API Endpoints Summary

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Health** | `/api/health` | `GET /` (Service health check) |
| **Auth** | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PUT /profile`, `POST /avatar`, `GET /security-question`, `POST /forgot-password` |
| **Departments** | `/api/departments` | `GET /` (Public), `POST /`, `PUT /:id`, `DELETE /:id` (Admin) |
| **Doctors** | `/api/doctors` | `GET /`, `GET /:id`, `GET /:id/slots` (Public), `POST /`, `DELETE /:id` (Admin), `PUT /:id`, `PUT /:id/availability` (Admin/Doctor) |
| **Patients** | `/api/patients` | `GET /` (Admin/Doctor), `PUT /:id`, `DELETE /:id` (Admin) |
| **Appointments** | `/api/appointments` | `GET /`, `POST /` (Patient/Admin), `PUT /:id/reschedule`, `PUT /:id/status`, `POST /:id/review` (Patient), `GET /queue/live` |
| **Prescriptions** | `/api/prescriptions` | `GET /` (Role-scoped), `POST /` (Doctor) |
| **Billing** | `/api/billing` | `GET /` (Role-scoped), `POST /:id/pay`, `POST /:id/refund` (Admin) |
| **Notifications** | `/api/notifications` | `GET /`, `PUT /:id/read`, `PUT /read-all` |
| **Admin** | `/api/admin` | `GET /stats`, `GET /logs`, `GET /settings`, `PUT /settings` (All Admin-only) |

---

## 6. User Stories

### Public / Guest
- As a visitor, I can browse hospital information, departments, doctors, and FAQs on the Landing Page (`/`, `/about`, `/departments`, `/doctors`, `/faq`).
- As a new user, I can register as a Patient (or Doctor/Admin) with a security question for password recovery.
- As a returning user, I can log in or reset my password using my security question.

### Patient (`/patient/*`)
- As a patient, I can view available doctors, departments, and real-time time slots, and book In-Person or Video appointments.
- As a patient, I can reschedule or cancel my appointments and track my live queue token number.
- As a patient, I can view my invoices and complete a simulated payment.
- As a patient, I can view prescriptions issued by my doctor and submit ratings/reviews for completed appointments.

### Doctor (`/doctor/*`)
- As a doctor, I can manage my weekly availability schedule (`doctor_availability`) and profile details.
- As a doctor, I can view my daily appointment queue, confirm/complete/cancel appointments, and add consultation notes.
- As a doctor, I can issue digital prescriptions (diagnosis, medications, instructions) linked to appointments.

### Admin (`/admin/*`)
- As an admin, I can view hospital-wide analytics and KPIs (`/api/admin/stats`) and audit `activity_logs`.
- As an admin, I can manage departments, doctors, patients, and system settings.
- As an admin, I can monitor billing and issue invoice refunds.

---

## 7. Setup & Testing

- **Backend:** `cd backend && npm install && npm run seed && npm run dev` (runs on `http://localhost:5000`).
- **Frontend:** `cd frontend && npm install && npm run dev` (runs on `http://localhost:5173`).
- **Tests:** `cd backend && npm test` runs `backend/tests/api.test.js`.
- **Demo Accounts:**
  - Admin: `admin@smartcare.demo` / `Admin@123`
  - Doctor: `doctor@smartcare.demo` / `Doctor@123`
  - Patient: `patient@smartcare.demo` / `Patient@123`
