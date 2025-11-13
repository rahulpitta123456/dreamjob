// src/components/OurClientsMarquee.jsx
import React from "react";
import "./OurClientsMarquee.css";

// Add your logo paths here (PNG/SVG recommended)
const clients = [
  { id: 1, name: "Google", logo: "/logos/google.png" },
  { id: 2, name: "Microsoft", logo: "/logos/microsoft.png" },
  { id: 3, name: "Amazon", logo: "/logos/amazon.png" },
  { id: 4, name: "Meta", logo: "/logos/meta.png" },
  { id: 5, name: "Apple", logo: "/logos/apple.png" },
  { id: 6, name: "Netflix", logo: "/logos/netflix.png" },
  { id: 7, name: "Tesla", logo: "/logos/tesla.png" },
  { id: 8, name: "Spotify", logo: "/logos/spotify.png" },
  { id: 9, name: "Adobe", logo: "/logos/adobe.png" },
  { id: 10, name: "IBM", logo: "/logos/ibm.png" },
  { id: 11, name: "Samsung", logo: "/logos/samsung.png" },
  { id: 12, name: "Intel", logo: "/logos/intel.png" },
];

// Duplicate for seamless loop
const marqueeClients = [...clients, ...clients];

const OurClientsMarquee = () => {
  return (
    <section className="clients-marquee-section">
      <div className="clients-marquee-container">
        <h2 className="clients-marquee-title">Trusted by Leading Companies</h2>

        <div className="marquee-wrapper">
          <div className="marquee-track">
            {marqueeClients.map((client, index) => (
              <div key={`${client.id}-${index}`} className="marquee-item">
                <img
                  src={client.logo}
                  alt={client.name}
                  className="client-logo"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurClientsMarquee;