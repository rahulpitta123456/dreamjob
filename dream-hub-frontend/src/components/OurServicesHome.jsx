// src/components/OurServicesHome.jsx
import React, { useEffect, useRef } from "react";
import "./OurServicesHome.css";

const services = [
  {
    id: 1,
    icon: "Search",
    title: "Job Search",
    desc: "Find your dream job with AI-powered matching and personalized recommendations.",
    cta: "Browse Jobs",
    link: "/jobs",
  },
  {
    id: 2,
    icon: "Document",
    title: "Resume Builder",
    desc: "Create professional resumes with expert templates and real-time AI feedback.",
    cta: "Build Resume",
    link: "/resume",
  },
  {
    id: 3,
    icon: "Brain",
    title: "AI Career Coach",
    desc: "Get instant insights on your applications with AI-powered strengths & gaps.",
    cta: "Get Insights",
    link: "/my-applications",
  },
  {
    id: 4,
    icon: "Network",
    title: "Company Reviews",
    desc: "Read authentic reviews and salary insights from employees worldwide.",
    cta: "Explore Companies",
    link: "/companies",
  },
];

const OurServicesHome = () => {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);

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

    if (sectionRef.current) observer.observe(sectionRef.current);
    cardsRef.current.forEach((card) => card && observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="services-section" ref={sectionRef}>
      <div className="services-container">
        {/* Header */}
        <div className="services-header">
          <h2 className="services-title">Our Services</h2>
          <p className="services-subtitle">
            Everything you need to land your dream job — in one place.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="services-grid">
          {services.map((service, index) => (
            <div
              key={service.id}
              className="service-card"
              ref={(el) => (cardsRef.current[index] = el)}
            >
              <div className="card-icon-wrapper">
                <span className="card-icon">{service.icon}</span>
              </div>

              <h3 className="card-title">{service.title}</h3>
              <p className="card-desc">{service.desc}</p>

              {/* <a href={service.link} className="card-cta">
                {service.cta} <span className="arrow">Right Arrow</span>
              </a> */}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurServicesHome;