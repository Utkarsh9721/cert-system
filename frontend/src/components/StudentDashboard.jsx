import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import './student.css'
const StudentDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Student Dashboard</h2>
        <div className="student-info">
          <div className="info-card">
            <h4>Student ID</h4>
            <p>{user.studentId}</p>
          </div>
          <div className="info-card">
            <h4>Name</h4>
            <p>{user.name}</p>
          </div>
          <div className="info-card">
            <h4>Email</h4>
            <p>{user.email}</p>
          </div>
          <div className="info-card">
            <h4>Role</h4>
            <p>{user.role}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/upload-certificate" className="action-card">
          <h3>📄 Upload Certificate</h3>
          <p>Upload your academic certificates to the blockchain</p>
        </Link>

        <Link to="/my-certificates" className="action-card">
          <h3>📋 My Certificates</h3>
          <p>View and manage your uploaded certificates</p>
        </Link>

        <Link to="/blockchain-info" className="action-card">
          <h3>⛓️ Blockchain Info</h3>
          <p>View blockchain status and transaction history</p>
        </Link>
      </div>
    </div>
  );
};

export default StudentDashboard;