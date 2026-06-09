import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../components/AuthContext';
import { QRCodeCanvas } from 'qrcode.react';

// Configure your backend URL (same as in AuthContext)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8787';

const MyCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [showQrScanner, setShowQrScanner] = useState(null);
  const [scannedData, setScannedData] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BACKEND_URL}/api/certificates/my-certificates`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setCertificates(response.data.certificates || []);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading certificates...</div>;
  }

  return (
    <div className="my-certificates">
      <h2>My Certificates</h2>
      <p className="certificate-count">Total Certificates: {certificates.length}</p>

      {certificates.length === 0 ? (
        <div className="no-certificates">
          <h3>No certificates uploaded yet</h3>
          <p>Upload your first certificate to get started!</p>
          <a href="/upload-certificate" className="btn btn-primary">
            Upload Certificate
          </a>
        </div>
      ) : (
        <div className="certificates-grid">
          {certificates.map(certificate => (
            <div key={certificate.id || certificate._id} className="certificate-card">
              <div className="certificate-header">
                <h3>{certificate.certificateName}</h3>
                <span className={`status-badge status-${certificate.status || 'pending'}`}>
                  {certificate.status || 'Pending'}
                </span>
              </div>
              
              <div className="certificate-details">
                <p><strong>Certificate ID:</strong> {certificate.certificateId}</p>
                <p><strong>Type:</strong> {certificate.certificateType}</p>
                <p><strong>Issue Date:</strong> {new Date(certificate.issueDate).toLocaleDateString()}</p>
                <p><strong>Issuing Authority:</strong> {certificate.issuingAuthority}</p>
                {certificate.credits && <p><strong>Credits:</strong> {certificate.credits}</p>}
                {certificate.gpa && <p><strong>GPA:</strong> {certificate.gpa}</p>}
              </div>

              {certificate.cloudinaryUrl && (
                <div className="certificate-file-section">
                  <button 
                    className="toggle-file-btn"
                    onClick={() => setExpandedId(expandedId === certificate.id ? null : certificate.id)}
                  >
                    {expandedId === certificate.id ? 'Hide File URL' : 'Show File URL'}
                  </button>
                  
                  {expandedId === certificate.id && (
                    <div className="certificate-file-details">
                      <div className="file-preview">
                        <p><strong>File URL:</strong></p>
                        <div className="url-display">
                          <input 
                            type="text" 
                            value={certificate.cloudinaryUrl} 
                            readOnly 
                            className="url-input"
                          />
                          <button 
                            className="copy-btn"
                            onClick={() => {
                              navigator.clipboard.writeText(certificate.cloudinaryUrl);
                              alert('URL copied to clipboard!');
                            }}
                          >
                            Copy
                          </button>
                        </div>
                        
                        <div className="file-actions">
                          <button 
                            className="btn btn-view"
                            onClick={() => window.open(certificate.cloudinaryUrl, '_blank')}
                          >
                            View Certificate
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCertificates;