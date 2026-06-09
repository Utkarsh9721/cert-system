import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [blockchainData, setBlockchainData] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [selectedStatusAction, setSelectedStatusAction] = useState({});
  
  // New states for checkbox selection
  const [selectedCertificates, setSelectedCertificates] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [bulkAction, setBulkAction] = useState('verify');
  
  const navigate = useNavigate();

  // API endpoints - FIXED to use Cloudflare Worker
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8787';
  const API_BASE = `${BACKEND_URL}/api`;

  // Fetch all dashboard data on component mount
  useEffect(() => {
    fetchDashboardData();
    fetchBlockchainData();
  }, []);

  // Main function to fetch all dashboard data
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchDashboardStats(),
        fetchStudents(),
        fetchCertificates()
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch blockchain data
  const fetchBlockchainData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE}/blockchain/data`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBlockchainData(response.data.data || []);
    } catch (error) {
      console.error('Error fetching blockchain data:', error);
    }
  };

  // Fetch dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboardStats(response.data.dashboard || {});
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  // Fetch students
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE}/admin/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  // Fetch certificates
  const fetchCertificates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE}/admin/certificates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCertificates(response.data.certificates || []);
    } catch (error) {
      console.error('Error fetching certificates:', error);
    }
  };

  // Update certificate status
  const updateCertificateStatus = async (certificateId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_BASE}/admin/certificates/${certificateId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        alert(`Certificate ${status} successfully!`);
        
        setCertificates(prevCertificates => 
          prevCertificates.map(cert => 
            cert._id === certificateId 
              ? { ...cert, status: status } 
              : cert
          )
        );
        
        fetchDashboardStats();
        setSelectedStatusAction(prev => ({ ...prev, [certificateId]: false }));
        setSelectedCertificates(prev => prev.filter(id => id !== certificateId));
      } else {
        alert('Failed to update certificate status');
      }
    } catch (error) {
      console.error('Error updating certificate status:', error);
      alert('Failed to update certificate status');
    }
  };

  // Bulk update certificate status
  const bulkUpdateCertificateStatus = async (certificateIds, status) => {
    if (certificateIds.length === 0) {
      alert('Please select at least one certificate');
      return;
    }

    const action = status === 'verified' ? 'verify' : 'reject';
    if (!window.confirm(`Are you sure you want to ${action} ${certificateIds.length} certificate(s)?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const promises = certificateIds.map(certificateId => 
        axios.put(
          `${API_BASE}/admin/certificates/${certificateId}/status`,
          { status },
          { headers: { Authorization: `Bearer ${token}` } }
        )
      );

      const results = await Promise.all(promises);
      const allSuccess = results.every(response => response.data.success);

      if (allSuccess) {
        alert(`${certificateIds.length} certificate(s) ${status} successfully!`);
        
        setCertificates(prevCertificates => 
          prevCertificates.map(cert => 
            certificateIds.includes(cert._id) 
              ? { ...cert, status: status } 
              : cert
          )
        );
        
        fetchDashboardStats();
        setSelectedCertificates([]);
        setSelectAll(false);
      } else {
        alert('Some certificates failed to update');
      }
    } catch (error) {
      console.error('Error bulk updating certificate status:', error);
      alert('Failed to update certificates');
    }
  };

  const verifyCertificate = (certificateId) => {
    if (window.confirm('Are you sure you want to verify this certificate?')) {
      updateCertificateStatus(certificateId, 'verified');
    }
  };

  const rejectCertificate = (certificateId) => {
    if (window.confirm('Are you sure you want to reject this certificate?')) {
      updateCertificateStatus(certificateId, 'rejected');
    }
  };

  const viewCertificateFile = async (certificateId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_BASE}/admin/certificates/${certificateId}/file`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success && response.data.downloadUrl) {
        window.open(response.data.downloadUrl, '_blank');
      } else {
        alert('No download URL available');
      }
    } catch (error) {
      console.error('Error fetching certificate file:', error);
      alert('Error loading certificate file');
    }
  };

  const viewStudentDetails = (studentId) => {
    navigate(`/admin/student/${studentId}`);
  };

  const showCertificateDetails = (certificate) => {
    setSelectedCertificate(certificate);
    setShowCertificateModal(true);
  };

  const refreshData = () => {
    fetchDashboardData();
    setSelectedCertificates([]);
    setSelectAll(false);
  };

  const handleBlockchainTabClick = () => {
    navigate('/blockchain-info');
  };

  const handleTabClick = (tabName) => {
    if (tabName === 'blockchain') {
      handleBlockchainTabClick();
    } else {
      setActiveTab(tabName);
      if (tabName === 'students') {
        fetchStudents();
      } else if (tabName === 'certificates') {
        fetchCertificates();
      }
    }
  };

  const toggleStatusDropdown = (certificateId) => {
    setSelectedStatusAction(prev => ({
      ...prev,
      [certificateId]: !prev[certificateId]
    }));
  };

  const toggleCertificateSelection = (certificateId) => {
    setSelectedCertificates(prev => {
      if (prev.includes(certificateId)) {
        return prev.filter(id => id !== certificateId);
      } else {
        return [...prev, certificateId];
      }
    });
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedCertificates([]);
    } else {
      const allCertificateIds = certificates.map(cert => cert._id);
      setSelectedCertificates(allCertificateIds);
    }
    setSelectAll(!selectAll);
  };

  const handleBulkVerify = () => {
    bulkUpdateCertificateStatus(selectedCertificates, 'verified');
  };

  const handleBulkReject = () => {
    bulkUpdateCertificateStatus(selectedCertificates, 'rejected');
  };

  const handleBulkAction = () => {
    if (bulkAction === 'verify') {
      handleBulkVerify();
    } else {
      handleBulkReject();
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredStudents = students.filter(student => 
    student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-dashboard loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <div>Loading Admin Dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <div className="header-actions">
          <button className="refresh-btn" onClick={refreshData}>
            🔄 Refresh Data
          </button>
          <button 
            className="logout-btn"
            onClick={() => {
              localStorage.removeItem('token');
              navigate('/login');
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="admin-tabs">
        <button 
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => handleTabClick('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={activeTab === 'students' ? 'active' : ''}
          onClick={() => handleTabClick('students')}
        >
          👥 Students ({students.length})
        </button>
        <button 
          className={activeTab === 'certificates' ? 'active' : ''}
          onClick={() => handleTabClick('certificates')}
        >
          📜 Certificates ({certificates.length})
        </button>
        <button 
          className={activeTab === 'blockchain' ? 'active' : ''}
          onClick={() => handleTabClick('blockchain')}
        >
          ⛓️ Blockchain ({blockchainData.length})
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div className="dashboard-section">
          <h3>System Overview</h3>
          
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <div className="stat-number">{dashboardStats.totals?.students || 0}</div>
                <div className="stat-label">Total Students</div>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">📜</div>
              <div className="stat-info">
                <div className="stat-number">{dashboardStats.totals?.certificates || 0}</div>
                <div className="stat-label">Total Certificates</div>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">⏳</div>
              <div className="stat-info">
                <div className="stat-number">{dashboardStats.totals?.pending || 0}</div>
                <div className="stat-label">Pending Certificates</div>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <div className="stat-number">{dashboardStats.totals?.verified || 0}</div>
                <div className="stat-label">Verified Certificates</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="students-section">
          <div className="section-header">
            <h3>Registered Students ({students.length})</h3>
            <div className="section-actions">
              <input 
                type="text" 
                placeholder="Search students..." 
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => (
                  <tr key={student._id}>
                    <td className="monospace">{student.studentId}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.department}</td>
                    <td>
                      <button 
                        className="action-btn view-btn"
                        onClick={() => viewStudentDetails(student.studentId)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Certificates Tab */}
      {activeTab === 'certificates' && (
        <div className="certificates-section">
          <div className="section-header">
            <h3>All Certificates ({certificates.length})</h3>
          </div>
          
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Student</th>
                  <th>Certificate Name</th>
                  <th>Type</th>
                  <th>Issue Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map(certificate => (
                  <tr key={certificate._id}>
                    <td className="monospace">{certificate.certificateId}</td>
                    <td>{certificate.studentName}</td>
                    <td>{certificate.certificateName}</td>
                    <td>{certificate.certificateType}</td>
                    <td>{new Date(certificate.issueDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge status-${certificate.status}`}>
                        {certificate.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {certificate.status === 'pending' && (
                          <>
                            <button 
                              className="action-btn verify-btn"
                              onClick={() => verifyCertificate(certificate._id)}
                            >
                              ✅ Verify
                            </button>
                            <button 
                              className="action-btn reject-btn"
                              onClick={() => rejectCertificate(certificate._id)}
                            >
                              ❌ Reject
                            </button>
                          </>
                        )}
                        <button 
                          className="action-btn view-btn"
                          onClick={() => showCertificateDetails(certificate)}
                        >
                          📋 View
                        </button>
                        <button 
                          className="action-btn download-btn"
                          onClick={() => viewCertificateFile(certificate._id)}
                        >
                          📥 Download
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Certificate Details Modal */}
      {showCertificateModal && selectedCertificate && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Certificate Details</h3>
              <button 
                className="close-btn"
                onClick={() => setShowCertificateModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <label>Certificate ID:</label>
                  <span>{selectedCertificate.certificateId}</span>
                </div>
                <div className="detail-item">
                  <label>Student Name:</label>
                  <span>{selectedCertificate.studentName}</span>
                </div>
                <div className="detail-item">
                  <label>Certificate Name:</label>
                  <span>{selectedCertificate.certificateName}</span>
                </div>
                <div className="detail-item">
                  <label>Status:</label>
                  <span className={`status-badge status-${selectedCertificate.status}`}>
                    {selectedCertificate.status}
                  </span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn primary"
                onClick={() => viewCertificateFile(selectedCertificate._id)}
              >
                View Certificate File
              </button>
              <button 
                className="btn secondary"
                onClick={() => setShowCertificateModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;