import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom'; // Added Link import
import { AuthProvider, useAuth } from './components/AuthContext';
import Navbar from './components/Navbar';
import Login from  './components/login';
import Register from './components/register';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';
import CertificateUpload from './components/CertificateUpload';
import MyCertificates from './components/MyCertificates';
import Contact from './components/contact';
import About from './components/About';
import Testimonials from './components/Testimonials';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="container">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/testimonials" element={<Testimonials />} />
              <Route path="/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/upload-certificate" element={<ProtectedRoute><CertificateUpload /></ProtectedRoute>} />
              <Route path="/my-certificates" element={<ProtectedRoute><MyCertificates /></ProtectedRoute>} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

function Home() {
  const { user } = useAuth();
  
  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>Documents/Certificate System</h1>
        <p>Secure, transparent, and immutable certificate management using blockchain technology</p>
        {!user ? (
          <div className="auth-buttons">
            <Link to="/login" className="btn btn-primary">Student Login</Link>
            <Link to="/register" className="btn btn-secondary">Student Register</Link>
            <Link to="/about" className="btn btn-outline">Learn More</Link>
          </div>
        ) : (
          <div className="dashboard-link">
            <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn btn-primary">
              Go to Dashboard
            </Link>
          </div>
        )}
      </div>
      
      <div className="features">
        <div className="feature-card">
          <h3>🔒 Secure Storage</h3>
          <p>All certificates stored on blockchain for maximum security and tamper-proof verification</p>
        </div>
        <div className="feature-card">
          <h3>🌐 Transparent Verification</h3>
          <p>Instant verification of certificate authenticity with complete transparency</p>
        </div>
        <div className="feature-card">
          <h3>📄 Digital Certificates</h3>
          <p>Upload, manage, and share all your academic certificates digitally</p>
        </div>
        <div className="feature-card">
          <h3>⚡ Instant Verification</h3>
          <p>Employers can verify credentials instantly without contacting institutions</p>
        </div>
      </div>

      {/* Testimonials Preview Section */}
      <div className="testimonials-preview">
        <h2>Trusted by Thousands</h2>
        <div className="testimonials-grid">
          <div className="testimonial-preview-card">
            <div className="testimonial-text">"This platform saved us weeks of verification time!"</div>
            <div className="testimonial-author">- HR Manager, Tech Corp</div>
          </div>
          <div className="testimonial-preview-card">
            <div className="testimonial-text">"Finally, a secure way to share my certificates globally"</div>
            <div className="testimonial-author">- International Student</div>
          </div>
          <div className="testimonial-preview-card">
            <div className="testimonial-text">"The blockchain integration is seamless and reliable"</div>
            <div className="testimonial-author">- University Administrator</div>
          </div>
        </div>
        <div className="text-center mt-4">
          <Link to="/testimonials" className="btn btn-secondary">View More Testimonials →</Link>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <h3>10,000+</h3>
              <p>Certificates Secured</p>
            </div>
            <div className="stat-item">
              <h3>50+</h3>
              <p>Partner Institutions</p>
            </div>
            <div className="stat-item">
              <h3>99.9%</h3>
              <p>Uptime</p>
            </div>
            <div className="stat-item">
              <h3>24/7</h3>
              <p>Support Available</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="cta-section">
        <h2>Ready to Secure Your Academic Credentials?</h2>
        <p>Join thousands of students and institutions using our blockchain-powered platform</p>
        <div className="cta-buttons">
          {!user ? (
            <>
              <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
              <Link to="/contact" className="btn btn-secondary btn-lg">Schedule Demo</Link>
            </>
          ) : (
            <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn btn-primary btn-lg">
              Go to Your Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  return user && user.role === 'admin' ? children : <Navigate to="/" />;
}

export default App;