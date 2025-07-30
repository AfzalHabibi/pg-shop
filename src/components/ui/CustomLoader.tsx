"use client";

import React, { useEffect, useState } from "react";
import "../../styles/loader.css";

const Loader: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress((prev) => (prev < 100 ? prev + 10 : prev));
    }, 100); // Increased timeout to 1000ms for testing

    return () => clearTimeout(timer);
  }, [progress]);

  return (
    <div className="loader-overlay">
      <div className="loader-container">
        <div className="logo-container">
          <img src="/images/Website-Login.png" alt="Logo" className="logo" />
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar bg-secondary" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default Loader;
