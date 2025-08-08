"use client";

import React, { useEffect, useState } from "react";
import { Loader as LoaderIcon } from "lucide-react";
import "../../styles/loader.css";

const Loader: React.FC = () => {

  return (
    <div className="loader-overlay">
      <div className="loader-container">
        <div className="loading-container">
          <LoaderIcon size={48} className="animate-spin mb-3" />
        </div>
      </div>
    </div>
  );
};

export default Loader;
