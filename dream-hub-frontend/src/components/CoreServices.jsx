// src/components/CoreServices.jsx
import React from "react";
import "./CoreServices.css";

// 6 Main Services – Simple & Clean
const services = [
  {
    id: "web",
    title: "Web Development",
    description: "Blazing-fast, responsive websites with modern frameworks.",
    icon: "Laptop",
    bgColor: "#4a90e2",
  },
  {
    id: "mobile",
    title: "Mobile Apps",
    description: "Native & hybrid apps for iOS and Android platforms.",
    icon: "Phone",
    bgColor: "#e94e77",
  },
  {
    id: "design",
    title: "UI/UX Design",
    description: "Beautiful, user-friendly interfaces that convert.",
    icon: "Palette",
    bgColor: "#9b59b6",
  },
  {
    id: "cloud",
    title: "Cloud Solutions",
    description: "Scalable AWS, GCP, and Azure infrastructure.",
    icon: "Cloud",
    bgColor: "#1abc9c",
  },
  
];

const CoreServices = () => {
  return (
    <div className="core-services-wrapper">
      <div className="core-services-inner">
        <div className="core-header">
          <h1 className="core-title">Our Core Services</h1>
          <p className="core-subtitle">Powering digital transformation</p>
        </div>

        <div className="core-grid">
          {services.map((service) => (
            <div key={service.id} className="core-card">
              <div
                className="core-icon"
                style={{ backgroundColor: service.bgColor }}
              >
                {service.icon}
              </div>
              <h3 className="core-card-title">{service.title}</h3>
              <p className="core-card-desc">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CoreServices;