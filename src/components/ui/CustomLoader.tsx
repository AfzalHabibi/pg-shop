"use client";

import type React from "react";
import { useEffect, useState } from "react";
import "../../styles/loader.css";
interface CircularLoaderProps {
  size?: number;
  strokeWidth?: number;
  duration?: number;
  className?: string;
}

const CircularLoader: React.FC<CircularLoaderProps> = ({
  size = 110,
  strokeWidth = 3,
  duration = 1000,
  className = "",
}) => {
  const [progress, setProgress] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100; // Stay at 100% when complete
        }
        return prev + 1;
      });
    }, duration / 100);

    return () => clearInterval(timer);
  }, [duration]);

  return (
    <div className={`loader-overlay ${className}`}>
      <div className="loader-container">
        <div className="position-relative d-flex align-items-center justify-content-center">
          <svg
            width={size}
            height={size}
            style={{ transform: "rotate(-90deg)" }}
          >
            {/* Track circle (background) */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="rgba(255,255,255,0.15)"
              strokeWidth={strokeWidth}
              fill="transparent"
            />

            {/* Spinner arc (rotating segment) */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#ffffff"
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * 0.75} // 25% arc
              strokeLinecap="round"
              className="loader-spinner"
            />
          </svg>

          {/* Percentage text */}
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center">
            <span
              className="text-white fw-normal"
              style={{ fontSize: "16px", letterSpacing: "0.05em" }}
            >
              {Math.round(progress)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CircularLoader;
