import React, { useState, useEffect } from 'react';
import './Tesimonials.css';

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  const testimonials = [
    {
      id: 1,
      name: 'Suraj Patel',
      role: 'Computer Science Graduate',
      institution: 'Kashi institute of Technology',
      content: "DocStoreX transformed how I share my certificates with employers. No more PDF scans that can be forged - just a secure blockchain link!",
      rating: 5,
      image: '👨‍🎓',
      color: '#2563eb'
    },
    {
      id: 2,
      name: 'Shreya',
      role: 'University of Allhabad',
      institution: 'prayag',
      content: "We've reduced certificate verification time from days to seconds. The blockchain integration has been seamless for our institution.",
      rating: 5,
      image: '👩‍🏫',
      color: '#10b981'
    },
    {
      id: 3,
      name: 'Raj Sharma',
      role: 'Engeneer',
      institution: 'KIT',
      content: "Verifying candidate credentials used to take weeks. Now with DocStoreX, we can instantly verify certificates, saving us time and resources.",
      rating: 4,
      image: '👨‍💼',
      color: '#8b5cf6'
    },
    {
      id: 4,
      name: 'Priya Singh',
      role: 'MBA Graduate',
      institution: 'Kahsi institute of Technology',
      content: "As an international student, sharing certificates across borders was challenging. DocStoreX made it effortless and globally accessible.",
      rating: 5,
      image: '👩‍💼',
      color: '#f59e0b'
    },
    {
      id: 5,
      name: 'Adi',
      role: 'Software Engineer',
      institution: 'TCS',
      content: "The security and transparency of blockchain certificates give me peace of mind that my achievements are permanently recorded.",
      rating: 5,
      image: '👨‍💻',
      color: '#ec4899'
    }
  ];

  const stats = [
    { value: '98%', label: 'User Satisfaction' },
    { value: '10,000+', label: 'Certificates Stored' },
    { value: '50+', label: 'Partner Institutions' },
    { value: '99.9%', label: 'Uptime' }
  ];

  useEffect(() => {
    let interval;
    if (autoplay) {
      interval = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % testimonials.length);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [autoplay, testimonials.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
    setAutoplay(false);
    setTimeout(() => setAutoplay(true), 10000);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
    setAutoplay(false);
    setTimeout(() => setAutoplay(true), 10000);
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <span key={i} className={i < rating ? 'star filled' : 'star'}>★</span>
    ));
  };

  return (
    <div className="testimonials-page">
      {/* Hero Section */}
      <div className="testimonials-hero">
        <div className="container">
          <h1>What Our Users Say</h1>
          <p className="hero-subtitle">
            Real stories from students, institutions, and employers who trust DocStoreX
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <h3>{stat.value}</h3>
                <p>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials Carousel */}
      <div className="testimonials-carousel">
        <div className="container">
          <div className="carousel-container">
            <button className="carousel-btn prev" onClick={handlePrev} aria-label="Previous testimonial">
              ‹
            </button>
            
            <div className="testimonial-active">
              <div 
                className="testimonial-card"
                style={{ borderTopColor: testimonials[activeIndex].color }}
              >
                <div className="testimonial-header">
                  <div className="avatar" style={{ backgroundColor: testimonials[activeIndex].color + '20' }}>
                    {testimonials[activeIndex].image}
                  </div>
                  <div className="testimonial-info">
                    <h3>{testimonials[activeIndex].name}</h3>
                    <p className="role">{testimonials[activeIndex].role}</p>
                    <p className="institution">{testimonials[activeIndex].institution}</p>
                  </div>
                </div>
                <div className="testimonial-rating">
                  {renderStars(testimonials[activeIndex].rating)}
                </div>
                <blockquote className="testimonial-content">
                  "{testimonials[activeIndex].content}"
                </blockquote>
              </div>
            </div>

            <button className="carousel-btn next" onClick={handleNext} aria-label="Next testimonial">
              ›
            </button>
          </div>

          {/* Carousel Indicators */}
          <div className="carousel-indicators">
            {testimonials.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === activeIndex ? 'active' : ''}`}
                onClick={() => {
                  setActiveIndex(index);
                  setAutoplay(false);
                  setTimeout(() => setAutoplay(true), 10000);
                }}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* All Testimonials Grid */}
      <div className="all-testimonials">
        <div className="container">
          <h2>More Success Stories</h2>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div 
                key={testimonial.id} 
                className="testimonial-grid-card"
                style={{ borderTopColor: testimonial.color }}
              >
                <div className="testimonial-grid-header">
                  <div className="avatar-small" style={{ backgroundColor: testimonial.color + '20' }}>
                    {testimonial.image}
                  </div>
                  <div>
                    <h4>{testimonial.name}</h4>
                    <p className="role-small">{testimonial.role}</p>
                  </div>
                </div>
                <div className="testimonial-grid-rating">
                  {renderStars(testimonial.rating)}
                </div>
                <p className="testimonial-grid-content">
                  "{testimonial.content}"
                </p>
                <div className="testimonial-grid-footer">
                  <span className="institution-badge">{testimonial.institution}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Partner Logos */}
      <div className="partners-section">
        <div className="container">
          <h2>Trusted By Leading Institutions</h2>
          <div className="partners-grid">
            {['🏫 Stanford', '🎓 MIT', '📚 Harvard', '🔬 Caltech', '💼 Google', '🖥️ Microsoft'].map((logo, index) => (
              <div key={index} className="partner-logo">
                {logo}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="testimonials-cta">
        <div className="container">
          <h2>Ready to Share Your Success Story?</h2>
          <p>Join thousands of satisfied users who trust DocStoreX with their academic credentials</p>
          <div className="cta-buttons">
            <a href="/register" className="btn btn-primary">Start Free Trial</a>
            <a href="/contact" className="btn btn-secondary">Schedule Demo</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Testimonials;