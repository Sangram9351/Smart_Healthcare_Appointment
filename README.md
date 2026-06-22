# Smart Healthcare Appointment System

A full-stack web application for managing healthcare appointments with role-based access for **Patients**, **Doctors**, and **Administrators**. Built with the MERN stack (MongoDB, Express.js, React, Node.js) and styled with Tailwind CSS.

---

## 📌 Project Overview

This system streamlines the appointment booking workflow in a healthcare setting. Patients can browse doctors by specialization, view real-time available time slots, and book appointments. Doctors manage their schedules and confirm or cancel appointments. Admins oversee the entire platform — managing users, viewing statistics, and monitoring all appointments.

---

## 🚀 Features

### Patient
- Register and log in with secure JWT authentication
- Browse available doctors filtered by specialization
- View real-time available time slots for each doctor
- Book appointments with reason and preferred time
- View upcoming and past appointments
- Receive appointment status notifications

### Doctor
- Manage daily appointment schedule
- View assigned appointments with patient details
- Confirm or cancel appointments
- Set weekly availability with custom slot durations (15–120 min)
- Receive notifications for new bookings

### Admin
- Dashboard with real-time statistics (total patients, doctors, appointments, today's bookings)
- View and manage all users (enable/disable accounts)
- View all appointments across the system
- Oversee platform activity

### Common
- **Role-Based Access Control (RBAC)** — protected routes for Admin, Doctor, and Patient
- **JWT Authentication** with bcrypt password hashing
- **Notification System** — in-app notifications with read/unread tracking and 24-hour appointment reminders
- **Smart Slot Management** — auto-generates available slots, prevents double-booking with overlap detection
- **Responsive UI** — fully responsive design with Tailwind CSS

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router DOM, Axios |
| **Styling** | Tailwind CSS, Lucide React (icons) |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose ODM |
| **Auth** | JSON Web Token (JWT), bcrypt.js |
| **Validation** | express-validator |
| **Environment** | dotenv |

---

## 📁 Project Structure

```
Health Care Project/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── adminController.js     # Admin dashboard & user management
│   │   ├── appointmentsController.js  # Booking & appointment CRUD
│   │   ├── authController.js      # Register, login, profile
│   │   ├── doctorsController.js   # Doctor profile & availability
│   │   └── notificationsController.js # Notifications & reminders
│   ├── middleware/
│   │   ├── auth.js                # JWT verification middleware
│   │   └── roleCheck.js           # Role-based access middleware
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   ├── Notification.js
│   │   └── User.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── appointments.js
│   │   ├── auth.js
│   │   ├── doctors.js
│   │   └── notifications.js
│   ├── utils/
│   │   └── slotUtils.js           # Slot generation & overlap logic
│   ├── server.js                  # Express app entry point
│   ├── seed.js                    # Database seeder with sample data
│   └── .env                       # Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── NotificationBell.jsx
    │   │   ├── NotificationPanel.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx     # Global auth state
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   └── AdminDashboard.jsx
    │   │   ├── doctor/
    │   │   │   └── DoctorDashboard.jsx
    │   │   ├── patient/
    │   │   │   ├── BookAppointment.jsx
    │   │   │   └── PatientDashboard.jsx
    │   │   ├── HomePage.jsx
    │   │   ├── Login.jsx
    │   │   └── Register.jsx
    │   ├── App.jsx
    │   ├── api.js                  # Axios instance with interceptors
    │   ├── index.css
    │   └── main.jsx
    └── vite.config.js
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user profile |

### Doctors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List all available doctors |
| GET | `/api/doctors/:id/slots` | Get available slots for a doctor |
| PUT | `/api/doctors/availability` | Update doctor availability (Doctor only) |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/appointments` | Book an appointment (Patient) |
| GET | `/api/appointments/my` | Get patient's appointments |
| GET | `/api/appointments/doctor` | Get doctor's appointments |
| PUT | `/api/appointments/:id/status` | Update appointment status (Doctor) |
| DELETE | `/api/appointments/:id` | Cancel appointment |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get user notifications |
| PUT | `/api/notifications/:id/read` | Mark notification as read |
| PUT | `/api/notifications/read-all` | Mark all as read |
| POST | `/api/notifications/reminders` | Trigger appointment reminders |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard statistics |
| GET | `/api/admin/users` | List all users (filter by role) |
| PUT | `/api/admin/users/:id/toggle-status` | Enable/disable user account |
| GET | `/api/admin/appointments` | View all appointments |

---

## ⚙️ Setup & Installation

### Prerequisites
- **Node.js** (v16 or higher)
- **MongoDB** (local or MongoDB Atlas)
- **MongoDB Compass** (optional, for database browsing)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/healthcare-appointment-system.git
cd healthcare-appointment-system
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/healthcare-appointments
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

### 3. Seed the Database
```bash
npm run seed
```

This creates sample users and data:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@healthcare.com | admin123 |
| Doctor | rajesh@healthcare.com | doctor123 |
| Doctor | priya@healthcare.com | doctor123 |
| Doctor | amit@healthcare.com | doctor123 |
| Doctor | sneha@healthcare.com | doctor123 |
| Doctor | vikram@healthcare.com | doctor123 |
| Patient | rahul@gmail.com | patient123 |
| Patient | anita@gmail.com | patient123 |
| Patient | suresh@gmail.com | patient123 |

### 4. Start the Backend Server
```bash
npm start
```
Server runs on `http://localhost:5000`

### 5. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`

### 6. Connect MongoDB Compass (Optional)
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Browse the `healthcare-appointments` database

---

## 🔐 Authentication Flow

1. User registers or logs in via `/api/auth/login`
2. Server returns a **JWT token** (expires in 7 days)
3. Frontend stores the token in `localStorage`
4. All protected API calls include the token in the `Authorization: Bearer <token>` header
5. Backend middleware verifies the token and checks role permissions
6. Role-based routing redirects users to their respective dashboards

---



## 📄 License

This project is open source and available under the [MIT License](LICENSE).
