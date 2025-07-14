"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDrones } from "../redux/slices/droneSlice";
import type { RootState, AppDispatch } from "../redux/store";
import ProductCard from "../components/ProductCard";
import Faq from "../components/Faq";
import DroneCategory from "../components/DroneCategory";

const ProductListing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { drones, loading, error } = useSelector(
    (state: RootState) => state.drones
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );

  useEffect(() => {
    if (drones.length === 0) {
      dispatch(fetchDrones());
    }
  }, [dispatch, drones.length]);

  const handleCategorySelect = (categoryId: number) => {
    setSelectedCategoryId(categoryId);
  };

  const handleClearFilter = () => {
    setSelectedCategoryId(null);
  };

  // Filter drones based on selected category
  const filteredDrones = selectedCategoryId
    ? drones.filter((drone) => drone.category_id === selectedCategoryId)
    : drones;

  return (
    <main>
      <section className="hero-section product-page-image pt-5 my-5 text-center">
        <div className="container-fluid">
          <div className="row justify-content-center align-items-center">
            <div className="col-md-12">
              <h1 className="hero-section-heading text-gradient">
                PREMIUM Drones
              </h1>
            </div>
            <div className="col-lg-6">
              <p className="fs-36">
                Capture your moments from above with a mini drone, FPV, or
                professional aerial camera.
              </p>
            </div>
          </div>
        </div>
        <div className="container d-flex flex-column justify-content-center align-items-end mt-5">
          <DroneCategory type="Drone" onCategorySelect={handleCategorySelect} />
        </div>
      </section>

      <section className="container py-100 pt-0">
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
          </div>
        ) : error ? (
          <div className="error-alert">{error}</div>
        ) : filteredDrones.length > 0 ? (
          <div className="row">
            {filteredDrones.map((drone, index) => (
              <div
                className={
                  index === 0 && !selectedCategoryId ? "col-lg-12" : "col-lg-6"
                }
                key={drone.id}
              >
                <ProductCard
                  id={drone.id ?? 0}
                  imageUrl={drone.main_image || "/images/default-drone.png"}
                  title={drone.name || "Unnamed Drone"}
                  description={
                    drone.description_short || "No description available"
                  }
                  sold={drone.units_sold || 0}
                  price={drone.price - (drone.discount || 0) || 0}
                  videoResolution={drone.video_resolution || "N/A"}
                  photoResolution={drone.photo_resolution || "N/A"}
                  distance={`${drone.flight_range || 0} KM`}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-white fs-5 py-3 my-4">
            No drones available in this category
          </div>
        )}
      </section>

      <Faq />
    </main>
  );
};

export default ProductListing;
