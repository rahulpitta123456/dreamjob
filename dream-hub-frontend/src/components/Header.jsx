import React, { useEffect, useState } from "react";
import "./Header.css";

const Header = () => {
  const text = "DreamJobs";
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text[i]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="header">
      <div className="overlay"></div>
      <div className="content">
        <h1 className="title">{displayedText}</h1>
        <p className="subtitle">Find your dream career today</p>
      </div>
    </header>
  );
};

export default Header;
