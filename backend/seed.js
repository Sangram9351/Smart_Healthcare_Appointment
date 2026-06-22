const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const Notification = require('./models/Notification');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Appointment.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing data');

    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@healthcare.com',
      password: 'admin123',
      role: 'admin',
      phone: '9876543210'
    });
    console.log('Admin created:', admin.email);

    // Create doctors
    const doctorsData = [
      { name: 'Dr. Rajesh Kumar', email: 'rajesh@healthcare.com', specialization: 'Cardiology', bio: 'Experienced cardiologist with 15 years of practice.' },
      { name: 'Dr. Priya Sharma', email: 'priya@healthcare.com', specialization: 'Dermatology', bio: 'Specialist in skin care and cosmetic dermatology.' },
      { name: 'Dr. Amit Patel', email: 'amit@healthcare.com', specialization: 'Orthopedics', bio: 'Orthopedic surgeon specializing in joint replacements.' },
      { name: 'Dr. Sneha Reddy', email: 'sneha@healthcare.com', specialization: 'Pediatrics', bio: 'Dedicated pediatrician caring for children since 2010.' },
      { name: 'Dr. Vikram Singh', email: 'vikram@healthcare.com', specialization: 'General Physician', bio: 'General physician with focus on preventive healthcare.' }
    ];

    const doctors = [];
    for (const doc of doctorsData) {
      const user = await User.create({
        name: doc.name,
        email: doc.email,
        password: 'doctor123',
        role: 'doctor',
        phone: '9' + Math.floor(100000000 + Math.random() * 900000000).toString()
      });

      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      const doctor = await Doctor.create({
        userId: user._id,
        specialization: doc.specialization,
        bio: doc.bio,
        isAvailable: true,
        availability: days.map(day => ({
          day,
          startTime: '09:00',
          endTime: '17:00',
          slotDuration: 30
        }))
      });
      doctors.push(doctor);
      console.log(`Doctor created: ${doc.name} (${doc.specialization})`);
    }

    // Create patients
    const patientsData = [
      { name: 'Rahul Verma', email: 'rahul@gmail.com', phone: '9876500001' },
      { name: 'Anita Gupta', email: 'anita@gmail.com', phone: '9876500002' },
      { name: 'Suresh Mehta', email: 'suresh@gmail.com', phone: '9876500003' }
    ];

    const patients = [];
    for (const pat of patientsData) {
      const user = await User.create({
        name: pat.name,
        email: pat.email,
        password: 'patient123',
        role: 'patient',
        phone: pat.phone
      });
      patients.push(user);
      console.log(`Patient created: ${pat.name}`);
    }

    // Create sample appointments
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const appointments = [
      { patient: patients[0], doctor: doctors[0], date: today, startTime: '10:00', endTime: '10:30', status: 'confirmed', reason: 'Regular checkup' },
      { patient: patients[1], doctor: doctors[0], date: today, startTime: '11:00', endTime: '11:30', status: 'pending', reason: 'Chest pain consultation' },
      { patient: patients[0], doctor: doctors[1], date: tomorrow, startTime: '14:00', endTime: '14:30', status: 'pending', reason: 'Skin rash' },
      { patient: patients[2], doctor: doctors[2], date: nextWeek, startTime: '09:30', endTime: '10:00', status: 'confirmed', reason: 'Knee pain' },
      { patient: patients[1], doctor: doctors[3], date: yesterday, startTime: '15:00', endTime: '15:30', status: 'completed', reason: 'Child vaccination' }
    ];

    for (const apt of appointments) {
      await Appointment.create({
        patientId: apt.patient._id,
        doctorId: apt.doctor._id,
        date: apt.date,
        startTime: apt.startTime,
        endTime: apt.endTime,
        status: apt.status,
        reason: apt.reason
      });

      // Create notifications
      await Notification.create({
        userId: apt.patient._id,
        message: `Appointment with ${apt.doctor.userId?.name || 'Doctor'} on ${new Date(apt.date).toLocaleDateString('en-IN')} at ${apt.startTime} - ${apt.status}`,
        type: apt.status === 'confirmed' ? 'confirmation' : 'info'
      });
    }
    console.log('Sample appointments and notifications created');

    console.log('\n=== SEED COMPLETE ===');
    console.log('\nLogin credentials:');
    console.log('Admin:   admin@healthcare.com / admin123');
    console.log('Doctors: rajesh@healthcare.com / doctor123');
    console.log('         priya@healthcare.com / doctor123');
    console.log('         amit@healthcare.com / doctor123');
    console.log('         sneha@healthcare.com / doctor123');
    console.log('         vikram@healthcare.com / doctor123');
    console.log('Patients: rahul@gmail.com / patient123');
    console.log('          anita@gmail.com / patient123');
    console.log('          suresh@gmail.com / patient123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
