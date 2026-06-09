import React from 'react';
import './About.css';

const About = () => {
  const teamMembers = [
    { id: 1, name: 'Rakhi', role: 'CEO & Founder', image: '👩‍💼', bio: 'Blockchain expert with 10+ years experience' },
    { id: 2, name: 'Raj Sharma', role: 'CTO', image: '👨‍💻', bio: 'Former Google engineer specializing in distributed systems' },
    { id: 3, name: 'Rohit Patel', role: 'Head of Security', image: '👩‍🔒', bio: 'Cybersecurity specialist and cryptography expert' },
    { id: 4, name: 'Suraj Patel', role: 'Product Manager', image: '👨‍💼', bio: 'EdTech visionary with focus on innovation' },
    { id: 5, name: 'Aaditya Narayan Pandey', role: 'Blockchain Developer', image: '👩‍💻', bio: 'Smart contract developer and Solidity expert' },
    { id: 6, name: 'Tushar Sharma', role: 'Customer Success', image: '👨‍🤝‍👨', bio: 'Dedicated to ensuring student and institution satisfaction' },
  ];

  const milestones = [
    { year: '2021', title: 'Founded', description: 'DocStoreX was established to revolutionize certificate management' },
    { year: '2022', title: 'First University Partnership', description: 'Partnered with State University for pilot program' },
    { year: '2023', title: 'Blockchain Integration', description: 'Successfully implemented Ethereum-based certificate storage' },
    { year: '2024', title: '10,000+ Certificates', description: 'Milestone of securing over 10,000 academic certificates' },
    { year: '2025', title: 'Global Expansion', description: 'Launched services in 5 new countries' },
  ];

  return (
    <div className="about-page">
      {/* Hero Section */}
      <div className="about-hero">
        <div className="container">
          <h1>About DocStoreX</h1>
          <p className="hero-subtitle">
            Revolutionizing academic certificate management through blockchain technology
          </p>
        </div>
      </div>

      {/* Mission Section */}
      <div className="mission-section">
        <div className="container">
          <div className="mission-content">
            <div className="mission-text">
              <h2>Our Mission</h2>
              <p>
                At DocStoreX, we're on a mission to eliminate certificate fraud and create a 
                transparent, secure ecosystem for academic credentials. We believe that every 
                achievement deserves permanent, tamper-proof recognition.
              </p>
              <div className="mission-stats">
                <div className="stat">
                  <h3>100,000+</h3>
                  <p>Certificates Secured</p>
                </div>
                <div className="stat">
                  <h3>50+</h3>
                  <p>Educational Institutions</p>
                </div>
                <div className="stat">
                  <h3>24/7</h3>
                  <p>Verification Available</p>
                </div>
                <div className="stat">
                  <h3>100%</h3>
                  <p>Fraud Prevention</p>
                </div>
              </div>
            </div>
            <div className="mission-image">
              <div className="blockchain-animation">
                <div className="chain-link">🔗</div>
                <div className="chain-link">🔗</div>
                <div className="chain-link">🔗</div>
                <div className="certificate-icon">📜</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="values-section">
        <div className="container">
          <h2>Our Core Values</h2>
          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon">🔒</div>
              <h3>Security First</h3>
              <p>Military-grade encryption and blockchain technology ensure your certificates are protected from tampering.</p>
            </div>
            <div className="value-card">
              <div className="value-icon">🌐</div>
              <h3>Transparency</h3>
              <p>Every transaction and verification is recorded on the blockchain for complete transparency.</p>
            </div>
            <div className="value-card">
              <div className="value-icon">⚡</div>
              <h3>Innovation</h3>
              <p>Constantly evolving our technology to stay ahead in the blockchain space.</p>
            </div>
            <div className="value-card">
              <div className="value-icon">🤝</div>
              <h3>Trust</h3>
              <p>Building long-term relationships based on reliability and integrity.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="team-section">
        <div className="container">
          <h2>Meet Our Team</h2>
          <p className="section-subtitle">The brilliant minds behind DocStoreX</p>
          <div className="team-grid">
            {teamMembers.map(member => (
              <div key={member.id} className="team-card">
                <div className="team-avatar">{member.image}</div>
                <h3>{member.name}</h3>
                <p className="team-role">{member.role}</p>
                <p className="team-bio">{member.bio}</p>
                <div className="team-social">
                  <span className="social-icon">💼</span>
                  <span className="social-icon">🐦</span>
                  <span className="social-icon">🔗</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="timeline-section">
        <div className="container">
          <h2>Our Journey</h2>
          <div className="timeline">
            {milestones.map((milestone, index) => (
              <div key={index} className="timeline-item">
                <div className="timeline-year">{milestone.year}</div>
                <div className="timeline-content">
                  <h3>{milestone.title}</h3>
                  <p>{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="about-cta">
        <div className="container">
          <h2>Ready to Secure Your Certificates?</h2>
          <p>Join thousands of students and institutions using DocStoreX</p>
          <div className="cta-buttons">
            <a href="/register" className="btn btn-primary">Get Started</a>
            <a href="/contact" className="btn btn-secondary">Contact Sales</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;