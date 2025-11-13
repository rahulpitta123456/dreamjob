// src/components/OurTeam.jsx
import React from "react";
import "./OurTeam.css";

const team = [
  {
    id: 1,
    name: "Alex Johnson",
    role: "CEO & Founder",
    image: "/team/ceo.jpg",
    desc: "Visionary leader with 15+ years in tech innovation.",
  },
  {
    id: 2,
    name: "Sarah Chen",
    role: "Finance Manager",
    image: "/team/finance.jpg",
    desc: "Expert in financial strategy and sustainable growth.",
  },
  {
    id: 3,
    name: "Michael Torres",
    role: "Head of Operations",
    image: "/team/operations.jpg",
    desc: "Drives efficiency and seamless user experiences.",
  },
];

const OurTeam = () => {
  return (
    <section className="team-section">
      <div className="team-container">
        <header className="team-header">
          <h2 className="team-title">Meet Our Leadership</h2>
          <p className="team-subtitle">
            Passionate experts building the future of hiring.
          </p>
        </header>

        <div className="team-grid">
          {team.map((member, index) => (
            <div
              key={member.id}
              className="team-card"
              style={{ "--delay": `${index * 0.15}s` }}
            >
              <div className="card-image-wrapper">
                <img
                  src={member.image}
                  alt={member.name}
                  className="team-image"
                  loading="lazy"
                />
                <div className="image-overlay"></div>
              </div>

              <div className="card-content">
                <h3 className="member-name">{member.name}</h3>
                <p className="member-role">{member.role}</p>
                <p className="member-desc">{member.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurTeam;