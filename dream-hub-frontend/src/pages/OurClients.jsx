// src/components/OurClients.jsx
import React, { useEffect, useRef } from "react";
import "./OurClients.css";

// Sample Client Data – Replace with real logos
const clients = [
  {
    id: 1,
    name: "TechNova Solutions",
    logo: "https://images.unsplash.com/photo-1549923746-c502d488b29b?w=200&h=200&fit=crop&crop=center",
  },
  {
    id: 2,
    name: "GlobalMart Inc.",
    logo: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200&h=200&fit=crop&crop=center",
  },
  {
    id: 3,
    name: "DataPeak Analytics",
    logo: "https://images.unsplash.com/photo-1518770660439-24edd4c878c2?w=200&h=200&fit=crop&crop=center",
  },
  {
    id: 4,
    name: "CloudWave Systems",
    logo: "https://images.unsplash.com/photo-1558655146-9f0cf39e6f6b?w=200&h=200&fit=crop&crop=center",
  },
  {
    id: 5,
    name: "SecureNet Solutions",
    logo: "https://images.unsplash.com/photo-1519389950472-27eda2a4e3c0?w=200&h=200&fit=crop&crop=center",
  },
  {
    id: 6,
    name: "InnovateX Labs",
    logo: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=200&h=200&fit=crop&crop=center",
  },
];

const OurClients = () => {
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
      { threshold: 0.2 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    cardsRef.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="clients-section" ref={sectionRef}>
      <div className="clients-container">
        {/* Heading */}
        <div className="clients-header">
          <h2 className="clients-title">Our Clients</h2>
          <p className="clients-subtitle">
            Trusted by leading companies worldwide
          </p>
        </div>

        {/* Clients Grid */}
        <div className="clients-grid">
          {clients.map((client, index) => (
            <div
              key={client.id}
              className="client-card"
              ref={(el) => (cardsRef.current[index] = el)}
            >
              <div className="client-logo-wrapper">
                <img
                  src={client.logo}
                  alt={`${client.name} logo`}
                  className="client-logo"
                />
              </div>
              <p className="client-name">{client.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurClients;