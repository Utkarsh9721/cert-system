import React, { useState } from 'react';
import { useAuth } from '../components/AuthContext';
import axios from 'axios';
import './cirtificat.css';

// Configure your backend URL (same as in AuthContext)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8787';

const CertificateUpload = () => {
  const [formData, setFormData] = useState({
    certificateType: '',
    certificateName: '',
    issueDate: '',
    expiryDate: '',
    issuingAuthority: '',
    credits: '',
    gpa: ''
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { user } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!file) {
      setMessage('Please select a file');
      setLoading(false);
      return;
    }

    const submitData = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key]) {
        submitData.append(key, formData[key]);
      }
    });
    submitData.append('certificateFile', file);

    // Get token from localStorage
    const token = localStorage.getItem('token');

    try {
      const response = await axios.post(`${BACKEND_URL}/api/certificates/upload`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
      });

      setMessage('Certificate uploaded successfully!');
      setFormData({
        certificateType: '',
        certificateName: '',
        issueDate: '',
        expiryDate: '',
        issuingAuthority: '',
        credits: '',
        gpa: ''
      });
      setFile(null);
      // Reset file input
      const fileInput = document.getElementById('fileInput');
      if (fileInput) fileInput.value = '';

    } catch (error) {
      console.error('Upload error:', error);
      setMessage(error.response?.data?.message || 'Upload failed');
    }

    setLoading(false);
  };

  return (
    <div className="certificate-upload">
      <h2>Upload Certificate</h2>
      <div className="student-info">
        <p><strong>Student ID:</strong> {user?.studentId || 'N/A'}</p>
        <p><strong>Name:</strong> {user?.name || 'N/A'}</p>
      </div>

      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-row">
          <div className="form-group">
            <label>Certificate Type:</label>
            <select
              name="certificateType"
              value={formData.certificateType}
              onChange={handleChange}
              required
            >
              <option value="">Select Type</option>
              <option value="degree">Degree Certificate</option>
              <option value="course_completion">Course Completion</option>
              <option value="achievement">Achievement Certificate</option>
              <option value="transfer">Transfer Certificate</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Certificate Name:</label>
            <input
              type="text"
              name="certificateName"
              value={formData.certificateName}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Issue Date:</label>
            <input
              type="date"
              name="issueDate"
              value={formData.issueDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Expiry Date (if any):</label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Issuing Authority:</label>
          <input
            type="text"
            name="issuingAuthority"
            value={formData.issuingAuthority}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Credits:</label>
            <input
              type="number"
              name="credits"
              value={formData.credits}
              onChange={handleChange}
              min="0"
              step="0.5"
            />
          </div>

          <div className="form-group">
            <label>GPA:</label>
            <input
              type="number"
              name="gpa"
              value={formData.gpa}
              onChange={handleChange}
              min="0"
              max="4"
              step="0.01"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Certificate File (PDF/Image/Word):</label>
          <input
            id="fileInput"
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            required
          />
          <small>Max file size: 10MB</small>
        </div>

        {message && (
          <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload Certificate'}
        </button>
      </form>
    </div>
  );
};

export default CertificateUpload;