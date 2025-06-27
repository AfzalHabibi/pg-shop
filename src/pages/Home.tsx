import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import Faq from "../components/Faq";
import { useDispatch, useSelector } from "react-redux";
import { fetchDrones } from "../redux/slices/droneSlice";
import type { RootState, AppDispatch } from "../redux/store";

const Landing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { drones, loading, error } = useSelector(
    (state: RootState) => state.drones
  );

  useEffect(() => {
    if (drones.length === 0) {
      dispatch(fetchDrones());
    }
  }, [dispatch, drones.length]);

  const videoRef = useRef(null);

  useEffect(() => {
    const videoElement = videoRef.current;

    // Create an Intersection Observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Play video when the div is in view
            videoElement.play().catch((error) => {
              console.error("Error playing video:", error);
            });
          } else {
            // Optional: Pause video when out of view
            videoElement.pause();
          }
        });
      },
      {
        threshold: 0.5, // Trigger when 50% of the div is visible
      }
    );

    // Observe the video's parent div (.image-container)
    if (videoElement.parentElement) {
      observer.observe(videoElement.parentElement);
    }

    // Cleanup observer on component unmount
    return () => {
      if (videoElement.parentElement) {
        observer.unobserve(videoElement.parentElement);
      }
    };
  }, []);
  return (
    <main>
      <section className="hero-section hero-section-image py-5 my-5 text-center">
        <div className="container-fluid">
          <div className="row justify-content-center align-items-center">
            <div className="col-12">
              <h1 className="hero-section-heading text-gradient">
                Aerial Intelligence{" "}
              </h1>
              <h1 className="hero-section-heading text-gradient">Unleashed</h1>
            </div>

            <div className="col-md-10">
              <img
                src="/images/home-img-3.png"
                alt="Hero Image"
                className="img-fluid my-4 hero-image"
              />
            </div>
            <h3 className="hero-section-sub-heading my-3">
              Secure, Scalable, Limitless
            </h3>

            <div className="d-flex flex-column flex-sm-row justify-content-center align-items-center gap-md-4  my-4">
              <div>
                <h6 className="fw-normal">Uptime Reliability</h6>
                <h2 className="hero-section-sub-heading text-secondary">
                  500+
                </h2>
              </div>
              <div>
                <h6 className="fw-normal">Lower Transaction Failure</h6>
                <h2 className="hero-section-sub-heading text-secondary">
                  99.9%
                </h2>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row justify-content-center" style={{ justifySelf: "center" }}>
            <Link to="/playground" className="playground-link fw-bold fs-40 px-0">
              3D Playground for Drone  <i className="ms-1 fas fa-arrow-right fs-24 text-secondary"></i>
            </Link>
          </div>
        </div>
      </section>

      <section
        className="container py-100 wow slideInLeft"
        data-wow-duration="1s"
        data-wow-delay="0.5s"
      >
        <div className="row">
          <div className="col-lg-6 order-lg-1 order-2">
            <h2 className="mb-3 fw-semibold fs-50 text-white">
              <span className="text-secondary">Smart Skies</span> Ahead
            </h2>
            <p className="fw-normal fw-24 pe-md-5 text-black">
              Navigate the skies with advanced AI for effortless and precise
              flying. Our AI-powered drones simplify complex flight maneuvers,
              allowing you to focus on capturing incredible moments. Experience
              seamless navigation and stunning visuals with AI technology. Our
              drones combine AI with advanced sensors to deliver smooth and
              breathtaking aerial footage.
            </p>
            <Link
              className="tn-custom-outline mt-3 w-sm-100 text-secondary"
              to="/about-us"
            >
              View Details
            </Link>
          </div>
          <div className="col-lg-6 order-1 order-lg-2">
            {/* <div className="image-container">
                        <video className="w-100 rounded" muted autoPlay loop>
                            <source src="/images/renderVideo.mp4" type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    </div> */}
            <div className="image-container">
              <video
                className="w-100 rounded"
                ref={videoRef}
                muted
                loop
                // Remove autoPlay to control playback via scroll
              >
                <source src="/images/Render.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      </section>

      <section
        className="container py-100 wow slideInRight"
        data-wow-duration="1s"
        data-wow-delay="0.5s"
      >
        <div className="row justify-content-center">
          <div className="col-md-10">
            <h2 className="text-center fw-semibold fs-50 mb-5 text-white">
              Smart Drones for <br />
              <span className="text-secondary">
                Seamless, Intelligent Flight Exprience
              </span>
            </h2>
            <img
              className="full-image rounded"
              src="/images/home-img-2.png"
              alt=""
            />
          </div>
        </div>
      </section>

      <section
        className="container py-100 wow fadeIn"
        data-wow-duration="3s"
        data-wow-delay="0.5s"
      >
        <div className="row">
          <div className="col-md-12 mb-5">
            <div className="video-player rounded-16">
              <video className="w-100  rounded-16" muted autoPlay loop>
                <source src="/images/vid1.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
          <div className="col-md-12">
            <div className="bg-black d-flex flex-wrap align-items-center justify-content-between rounded-16 px-xl-5 px-3 py-4">
              <div className="col-lg-7 col-12">
                <h5 className="text-white fs-24 fw-bold mb-1 t-center-sm">
                  Smart Drones, Smarter Choices
                </h5>
                <p className="mb-0 fs-16 text-black t-center-sm">
                  Elevate your aerial photography with cutting-edge technology.
                </p>
              </div>
              <div className="col-lg-5 col-12 mt-lg-0 mt-3">
                <div className="d-flex justify-content-around gap-2 gap-sm-0 drone-specs">
                  <div className="">
                    <div className="d-flex align-items-end gap-1">
                      <h1 className="fw-bold fs-50 text-white mb-0 line-height-1">
                        70
                      </h1>
                      <p className="text-black mb-0">km/h</p>
                    </div>
                    <span className="text-secondary fs-16">Speed</span>
                  </div>
                  <div className="big-divider"></div>
                  <div className="">
                    <div className="d-flex align-items-end gap-1">
                      <h1 className="fw-bold fs-50 text-white mb-0 line-height-1">
                        60
                      </h1>
                      <p className="text-black mb-0">min</p>
                    </div>
                    <span className="text-secondary fs-16">Autonomy</span>
                  </div>
                  <div className="big-divider"></div>
                  <div className="">
                    <div className="d-flex align-items-end gap-1">
                      <h1 className="fw-bold fs-50 text-white mb-0 line-height-1">
                        30
                      </h1>
                      <p className="text-black mb-0">km</p>
                    </div>
                    <span className="text-secondary fs-16">Range</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="container py-100 wow fadeIn"
        data-wow-duration="3s"
        data-wow-delay="0.5s"
      >
        <div className="row justify-content-center mb-5">
          <div className="col-xl-9 text-center">
            <h2 className="fs-50 mb-3 text-white">
              Drive Excellence with
              <br />
              <span className="text-secondary">Unparalleled Performance</span>
            </h2>
            <p className="fs-16 text-black">
              Empower your projects with our advanced drive systems, delivering
              exceptional power, control, and durability to keep you moving
              forward with confidence.
            </p>
          </div>
        </div>

        <div className="row">
          {drones.map((drone, index) => (
            <div
              className={index === 0 ? "col-lg-12" : "col-lg-6"}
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
      </section>

      {/* FAQ COMPONENT */}
      <Faq />
    </main>
  );
};

export default Landing;
