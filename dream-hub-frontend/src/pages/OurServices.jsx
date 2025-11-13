// src/components/OurServices.jsx
import React, { useEffect, useRef } from "react";
import "./OurServices.css";

const services = [
  {
    id: 1,
    title: "UI/UX Design",
    desc: "Crafting intuitive, beautiful interfaces that users love.",
    img: "https://images.unsplash.com/photo-1596638787647-904d822d751e?w=500&h=300&fit=crop",
    direction: "left",
  },
  {
    id: 2,
    title: "Web Development",
    desc: "Building fast, secure, and scalable web applications.",
    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&h=300&fit=crop",
    direction: "right",
  },
  {
    id: 3,
    title: "Mobile Apps",
    desc: "Native & cross-platform apps for iOS and Android.",
    img: "https://images.unsplash.com/photo-1512941937669-90a6b5b23667?w=500&h=300&fit=crop",
    direction: "left",
  },
  {
    id: 4,
    title: "Backend & APIs",
    desc: "Robust, scalable backend systems and REST/GraphQL APIs.",
    img: "https://images.unsplash.com/photo-1558494949-ef946fe87a1b?w=500&h=300&fit=crop",
    direction: "right",
  },
  {
    id: 5,
    title: "SEO & Analytics",
    desc: "Drive traffic and growth with data-driven strategies.",
    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&h=300&fit=crop",
    direction: "left",
  },
  {
    id: 6,
    title: "24/7 Support",
    desc: "Dedicated team to ensure your product runs smoothly.",
    img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop",
    direction: "right",
  },
  // Add more if needed...
];

const OurServices = () => {
  const cardsRef = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -80px 0px" }
    );

    cardsRef.current.forEach((card) => card && observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="services-section">
      <div className="services-container">
        <header className="services-header">
          <h2 className="services-title">Our Services</h2>
          <p className="services-subtitle">
            End-to-end digital solutions for modern businesses.
          </p>
        </header>

        <div className="services-grid">
          {services.map((service, index) => (
            <div
              key={service.id}
              className={`service-card from-${service.direction}`}
              ref={(el) => (cardsRef.current[index] = el)}
            >
              <div className="card-image-wrapper">
                <img
                  src={service.img}
                  alt={service.title}
                  className="card-image"
                  loading="lazy"
                />
                <div className="image-overlay"></div>
              </div>

              <div className="card-content">
                <h3 className="card-title">{service.title}</h3>
                <p className="card-desc">{service.desc}</p>
                <span className="card-chip">Premium</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurServices;