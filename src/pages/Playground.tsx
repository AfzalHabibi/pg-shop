import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import Faq from "../components/Faq";
import { useDispatch, useSelector } from "react-redux";
import { fetchDrones } from "../redux/slices/droneSlice";
import type { RootState, AppDispatch } from "../redux/store";
import DroneModel from "../components/DroneModel";

const Playground: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { drones, loading, error } = useSelector(
    (state: RootState) => state.drones
  );
  const [selectedModelPath, setSelectedModelPath] = useState("/3.glb");

  useEffect(() => {
    if (drones.length === 0) {
      dispatch(fetchDrones());
    }
  }, [dispatch, drones.length]);

  return (
    <main>
      <section className="hero-section hero-section-image text-center">
        <div className="container-fluid py-5">
          <div className="row justify-content-center align-items-center">
            <div>
              <h1 className="hero-title fw-bold fs-40 text-secondary playground-title opacity-75 d-inline-block border-bottom border-1 border-secondary" 
                style={{ 
                  color: "#fff", 
                  fontSize: "3rem",
                  position: "absolute",
                  zIndex: 1,
                  top: "10%",
                  left: "50%",
                  transform: "translate(-50%, -50%)"
                }}
              >3D Playground for Drone</h1>
              <DroneModel modelPath={selectedModelPath}/>
            </div>
          </div>
        </div>
      </section>
      <Faq />
    </main>
  );
};

export default Playground;
