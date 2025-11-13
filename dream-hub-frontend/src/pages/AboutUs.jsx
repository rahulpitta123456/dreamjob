// src/components/AboutUs.jsx
import React, { useEffect, useRef } from "react";
import "./AboutUs.css";

const AboutUs = () => {
  const elementsRef = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in");
          }
        });
      },
      { threshold: 0.1 }
    );

    elementsRef.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="about-section">
      {/* Hero Heading */}
      <div className="about-hero" ref={(el) => (elementsRef.current[0] = el)}>
        <h1 className="hero-title">DREAM JOBS</h1>
        <p className="hero-subtitle">A Place of Opportunities</p>
      </div>

      {/* About Content */}
      <div className="about-content" ref={(el) => (elementsRef.current[1] = el)}>
        <div className="about-card">
          <h2 className="section-title">About Dream Jobs</h2>

          <p className="about-text">
            Founded on <strong>February 26, 2023</strong>, by <strong>Isaac Parker</strong>,{" "}
            <span className="highlight">Dream Jobs</span> is dedicated to empowering
            professionals worldwide through innovative offshore solutions.
          </p>

          <p className="about-text">
            Our services span <strong>Software Development</strong>,{" "}
            <strong>Business Process Outsourcing</strong>, <strong>Consultancy</strong>,{" "}
            <strong>Training</strong>, <strong>Call Centre Operations</strong>,{" "}
            <strong>Web Hosting</strong>, <strong>Data Processing</strong>, and more.
          </p>

          <p className="about-text">
            At Dream Jobs, we prioritize <strong>client success</strong> by offering{" "}
            <em>telemarketing</em>, <em>client and project management</em>, and{" "}
            <em>pre- and post-sales support</em> through strategic partnerships.
          </p>

          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">7+</div>
              <div className="stat-label">Time Zones</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">20-40%</div>
              <div className="stat-label">Cost Savings</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">100%</div>
              <div className="stat-label">Client Focus</div>
            </div>
          </div>

          <p className="about-text">
            Our global reach ensures seamless service across{" "}
            <strong>US-Pacific, US-Eastern, UK, Canada, and Australia</strong>.
          </p>

          <p className="about-text">
            Our commitment to <strong>quality</strong>, <strong>responsiveness</strong>,{" "}
            <strong>reliability</strong>, and <strong>honesty</strong> sets us apart.{" "}
            <em>We believe responsiveness is the cornerstone of strong provider relationships.</em>
          </p>

          <p className="about-text">
            By leveraging our expertise, clients can achieve{" "}
            <strong>20%–40% cost savings</strong> while receiving top-tier service tailored
            to their needs.
          </p>

          <p className="about-text closing">
            <strong>Dream Jobs</strong> is client- and service-oriented, consistently
            exceeding the expectations of vendors, retailers, and marketers. With a
            professional approach, high standards, and a vision of{" "}
            <em>limitless solutions</em>, we are your trusted partner for{" "}
            <span className="highlight">services without boundaries</span>.
          </p>
        </div>
      </div>

      {/* Founder Timeline */}
      <div className="timeline" ref={(el) => (elementsRef.current[2] = el)}>
        <div className="timeline-item">
          <div className="timeline-dot"></div>
          <div className="timeline-content">
            <h3>February 26, 2023</h3>
            <p>Dream Jobs founded by Isaac Parker</p>
          </div>
        </div>
        <div className="timeline-item">
          <div className="timeline-dot"></div>
          <div className="timeline-content">
            <h3>Global Expansion</h3>
            <p>Operations across 7+ time zones</p>
          </div>
        </div>
        <div className="timeline-item">
          <div className="timeline-dot"></div>
          <div className="timeline-content">
            <h3>Today</h3>
            <p>Trusted partner for limitless solutions</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;