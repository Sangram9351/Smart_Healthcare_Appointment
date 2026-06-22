import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Heart, Shield, Clock, Phone, MapPin, Mail,
  Calendar, Stethoscope, Users, Activity, ArrowRight,
  Star, Ambulance, Baby, Brain, Bone, Eye, Pill, Syringe,
  ChevronRight, Facebook, Twitter, Instagram, Youtube
} from 'lucide-react';

const departments = [
  { icon: <Heart size={28} />, name: 'Cardiology', desc: 'Complete cardiac care including diagnostics, interventional procedures, and rehabilitation.' },
  { icon: <Brain size={28} />, name: 'Neurology', desc: 'Advanced neurological treatments for brain, spine, and nervous system disorders.' },
  { icon: <Bone size={28} />, name: 'Orthopedics', desc: 'Joint replacements, fracture care, sports medicine, and spine surgery.' },
  { icon: <Baby size={28} />, name: 'Pediatrics', desc: 'Comprehensive child healthcare from newborn care to adolescent medicine.' },
  { icon: <Eye size={28} />, name: 'Ophthalmology', desc: 'Vision care including LASIK, cataract surgery, and retinal treatments.' },
  { icon: <Stethoscope size={28} />, name: 'General Medicine', desc: 'Primary healthcare, preventive checkups, and chronic disease management.' },
  { icon: <Pill size={28} />, name: 'Dermatology', desc: 'Skin care, cosmetic treatments, and advanced dermatological procedures.' },
  { icon: <Syringe size={28} />, name: 'Oncology', desc: 'Comprehensive cancer care with chemotherapy, radiation, and surgical oncology.' }
];

const services = [
  { title: '24/7 Emergency', desc: 'Round-the-clock emergency and trauma care with rapid response teams.' },
  { title: 'ICU & Critical Care', desc: 'State-of-the-art intensive care units with specialized monitoring.' },
  { title: 'Diagnostic Lab', desc: 'Advanced imaging, pathology, and blood testing with quick reports.' },
  { title: 'Pharmacy', desc: 'In-house pharmacy with all essential medicines available 24 hours.' },
  { title: 'Ambulance Service', desc: 'Fleet of fully-equipped ambulances with trained paramedics.' },
  { title: 'Health Packages', desc: 'Affordable preventive health checkup packages for all age groups.' }
];

const doctors = [
  { name: 'Dr. Rajesh Kumar', spec: 'Cardiology', exp: '15+ Years' },
  { name: 'Dr. Priya Sharma', spec: 'Dermatology', exp: '12+ Years' },
  { name: 'Dr. Amit Patel', spec: 'Orthopedics', exp: '18+ Years' },
  { name: 'Dr. Sneha Reddy', spec: 'Pediatrics', exp: '14+ Years' },
  { name: 'Dr. Vikram Singh', spec: 'General Physician', exp: '10+ Years' }
];

const stats = [
  { value: '500+', label: 'Beds', icon: <Activity size={24} /> },
  { value: '200+', label: 'Doctors', icon: <Stethoscope size={24} /> },
  { value: '50,000+', label: 'Happy Patients', icon: <Users size={24} /> },
  { value: '25+', label: 'Years of Service', icon: <Shield size={24} /> }
];

const HomePage = () => {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar - only show when NOT logged in */}
      {!user && (
      <div className="bg-primary text-white text-sm py-2">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-between items-center gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1"><Phone size={12} /> +91 98765 43210</span>
            <span className="hidden sm:flex items-center gap-1"><Mail size={12} /> info@sunrisehospital.in</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={12} />
            <span>Open 24/7 | Emergency: +91 98765 00000</span>
          </div>
        </div>
      </div>
      )}

      {/* Navigation - only show when NOT logged in */}
      {!user && (
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Heart size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 leading-tight">Sunrise Hospital</h1>
              <p className="text-[10px] text-gray-400 -mt-0.5">Multispecialty & Trauma Centre</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#home" className="hover:text-primary transition-colors">Home</a>
            <a href="#about" className="hover:text-primary transition-colors">About</a>
            <a href="#departments" className="hover:text-primary transition-colors">Departments</a>
            <a href="#doctors" className="hover:text-primary transition-colors">Doctors</a>
            <a href="#services" className="hover:text-primary transition-colors">Services</a>
            <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-primary font-medium hover:underline">
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm bg-primary text-white px-4 py-2 rounded-lg hover:bg-secondary transition-all"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </nav>
      )}

      {/* Hero Section */}
      <section id="home" className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-300 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-28 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-6">
              <Star size={14} className="text-yellow-300" />
              <span>NABH Accredited | Rated 4.8/5 by Patients</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Your Health,<br />
              Our <span className="text-cyan-300">Priority</span>
            </h1>
            <p className="text-lg text-blue-100 mb-8 max-w-lg">
              Sunrise Hospital provides world-class multispecialty healthcare with cutting-edge technology,
              experienced doctors, and compassionate care for every patient.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-white text-primary px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-lg"
              >
                <Calendar size={18} />
                Book Appointment Online
                <ArrowRight size={16} />
              </Link>
              <a
                href="tel:+919876500000"
                className="inline-flex items-center gap-2 border-2 border-white/50 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/10 transition-all"
              >
                <Phone size={18} />
                Emergency Helpline
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white -mt-8 relative z-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-xl border grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {stats.map((s, i) => (
              <div key={i} className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-3 text-primary">
                  {s.icon}
                </div>
                <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">About Us</p>
              <h2 className="text-3xl font-bold text-gray-800 mb-6">
                Trusted Healthcare for Over 25 Years
              </h2>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Sunrise Hospital & Research Centre is one of India's leading multispecialty hospitals,
                established in 2000. Located in the heart of the city, we are committed to delivering
                high-quality, affordable healthcare to patients from all walks of life.
              </p>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Our hospital is equipped with the latest medical technology including robotic surgery systems,
                advanced MRI/CT scanners, and modular operation theatres. With a team of 200+ experienced
                doctors and 500+ trained nursing staff, we provide round-the-clock care across 30+ specialties.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Shield size={20} className="text-primary flex-shrink-0" />
                  <span className="text-sm text-gray-700">NABH Accredited</span>
                </div>
                <div className="flex items-center gap-3">
                  <Shield size={20} className="text-primary flex-shrink-0" />
                  <span className="text-sm text-gray-700">ISO 9001:2015 Certified</span>
                </div>
                <div className="flex items-center gap-3">
                  <Shield size={20} className="text-primary flex-shrink-0" />
                  <span className="text-sm text-gray-700">Cashless Insurance</span>
                </div>
                <div className="flex items-center gap-3">
                  <Shield size={20} className="text-primary flex-shrink-0" />
                  <span className="text-sm text-gray-700">Ayushman Bharat Empanelled</span>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Why Choose Sunrise?</h3>
              <ul className="space-y-4">
                {[
                  'Advanced robotic and minimally invasive surgeries',
                  'Dedicated stroke and cardiac emergency units',
                  'Comprehensive cancer care under one roof',
                  'Neonatal ICU with level III NICU facility',
                  'Organ transplant programs (kidney, liver)',
                  'International patient care desk with translation services'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <ChevronRight size={18} className="text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Departments */}
      <section id="departments" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Our Specialties</p>
            <h2 className="text-3xl font-bold text-gray-800">Departments</h2>
            <p className="text-gray-500 mt-2 max-w-lg mx-auto">
              We offer comprehensive care across 30+ medical specialties with dedicated teams of expert physicians and surgeons.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {departments.map((dept, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border hover:shadow-lg hover:border-primary/20 transition-all group">
                <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-all">
                  {dept.icon}
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{dept.name}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{dept.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appointment System CTA */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary text-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-6">
            <Calendar size={14} />
            Smart Appointment System
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Skip the Queue. Book Online.
          </h2>
          <p className="text-blue-100 max-w-xl mx-auto mb-8 text-lg">
            Our Smart Healthcare Appointment System lets you browse doctors, pick a convenient time slot,
            and get reminders -- all from your phone. No more waiting for hours at the hospital.
          </p>
          <div className="grid sm:grid-cols-3 gap-6 max-w-2xl mx-auto mb-10">
            {[
              { step: '1', title: 'Choose Doctor', desc: 'Browse by specialization' },
              { step: '2', title: 'Pick a Slot', desc: 'Select date and time' },
              { step: '3', title: 'Get Confirmed', desc: 'Receive instant confirmation' }
            ].map((s, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-5">
                <div className="w-10 h-10 bg-white text-primary rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">
                  {s.step}
                </div>
                <h4 className="font-semibold mb-1">{s.title}</h4>
                <p className="text-sm text-blue-200">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-white text-primary px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-lg"
            >
              <Calendar size={18} />
              Get Started Now
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 border-2 border-white/50 text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition-all"
            >
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Doctors */}
      <section id="doctors" className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Expert Team</p>
            <h2 className="text-3xl font-bold text-gray-800">Our Doctors</h2>
            <p className="text-gray-500 mt-2">
              Meet our experienced medical professionals dedicated to providing the best patient outcomes.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {doctors.map((doc, i) => (
              <div key={i} className="bg-white rounded-xl border p-5 text-center hover:shadow-lg transition-all group">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Stethoscope size={28} className="text-primary" />
                </div>
                <h3 className="font-semibold text-gray-800 text-sm">{doc.name}</h3>
                <p className="text-xs text-primary font-medium mt-1">{doc.spec}</p>
                <p className="text-xs text-gray-400 mt-0.5">{doc.exp} Experience</p>
                <Link
                  to="/register"
                  className="mt-4 block w-full text-xs bg-blue-50 text-primary py-2 rounded-lg font-medium hover:bg-primary hover:text-white transition-all"
                >
                  Book Now
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Facilities</p>
            <h2 className="text-3xl font-bold text-gray-800">Our Services</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border hover:shadow-md transition-all flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
                  {i === 0 && <Ambulance size={22} />}
                  {i === 1 && <Activity size={22} />}
                  {i === 2 && <Stethoscope size={22} />}
                  {i === 3 && <Pill size={22} />}
                  {i === 4 && <Ambulance size={22} />}
                  {i === 5 && <Heart size={22} />}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">{svc.title}</h3>
                  <p className="text-sm text-gray-500">{svc.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Get in Touch</p>
            <h2 className="text-3xl font-bold text-gray-800">Contact Us</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl border p-6 text-center hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary">
                <MapPin size={24} />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Address</h3>
              <p className="text-sm text-gray-500">
                Sunrise Hospital & Research Centre<br />
                42, Mahatma Gandhi Road<br />
                Bengaluru, Karnataka 560001
              </p>
            </div>
            <div className="bg-white rounded-xl border p-6 text-center hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary">
                <Phone size={24} />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Phone</h3>
              <p className="text-sm text-gray-500">
                General: +91 98765 43210<br />
                Emergency: +91 98765 00000<br />
                Appointment: +91 98765 11111
              </p>
            </div>
            <div className="bg-white rounded-xl border p-6 text-center hover:shadow-md transition-all">
              <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary">
                <Clock size={24} />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Working Hours</h3>
              <p className="text-sm text-gray-500">
                OPD: Mon-Sat, 8:00 AM - 8:00 PM<br />
                Emergency: 24 Hours, All Days<br />
                Pharmacy: 24 Hours, All Days
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Heart size={16} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">Sunrise Hospital</h3>
              </div>
              <p className="text-sm leading-relaxed">
                Providing world-class multispecialty healthcare with compassion and cutting-edge technology since 2000.
              </p>
              <div className="flex gap-3 mt-4">
                <a href="#" className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                  <Facebook size={14} />
                </a>
                <a href="#" className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                  <Twitter size={14} />
                </a>
                <a href="#" className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                  <Instagram size={14} />
                </a>
                <a href="#" className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                  <Youtube size={14} />
                </a>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#departments" className="hover:text-white transition-colors">Departments</a></li>
                <li><a href="#doctors" className="hover:text-white transition-colors">Our Doctors</a></li>
                <li><a href="#services" className="hover:text-white transition-colors">Services</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Patient Services</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/register" className="hover:text-white transition-colors">Online Appointment</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Patient Login</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Health Packages</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Insurance & TPA</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Patient Rights</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact Info</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                  42, MG Road, Bengaluru, Karnataka 560001
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={14} className="flex-shrink-0" />
                  +91 98765 43210
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={14} className="flex-shrink-0" />
                  info@sunrisehospital.in
                </li>
                <li className="flex items-center gap-2">
                  <Ambulance size={14} className="flex-shrink-0" />
                  Emergency: +91 98765 00000
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 flex flex-wrap justify-between items-center gap-2 text-xs">
            <p>&copy; 2025 Sunrise Hospital & Research Centre. All rights reserved.</p>
            <p>Smart Healthcare Appointment System | Team 3 - Infosys Project</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
