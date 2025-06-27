import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getDroneById } from "../redux/slices/droneSlice";
import type { RootState, AppDispatch } from "../redux/store";
import Loader from "../components/ui/Loader";
import api from "../api/axiosInstance";

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { drones, loading, error } = useSelector((state: RootState) => state.drones);
  const [drone, setDrone] = useState<any>(null);
  const navigation = useNavigate();
  useEffect(() => {
    const droneId = parseInt(id || "", 10);

    const foundDrone = drones.find((drone: any) => drone.id === droneId);
    if (foundDrone) {
      setDrone(foundDrone);
    } else {
      const fetchDrone = async () => {
        try {
          const response = await api.get(`drone/${droneId}`);
          setDrone(response.data.data); // Assuming response contains { data: {...} }
        } catch (error) {
          console.error("Failed to fetch drone details", error);
        }
      };
      fetchDrone();
    }
  }, [dispatch, id]);

  if (loading) {
    return <Loader />;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!drone) {
    return <div>No drone found.</div>;
  }

  function seeParts(id: string) {
    navigation(`/parts`,{ state: { droneId: id } });
  }

  return (
    <main>
      <section className="">
        <div className="pro-detail-hero-section py-100" style={{zIndex: 0, top: 0}}>
          <video autoPlay muted loop playsInline className="background-video ">
            <source src={drone.video} type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          <div className="detail-hero-section-content">
            <h2>
              {drone.description_short || "-"}
              <br />
              {drone.name || "Vlog Camera Drone"}
            </h2>
            <h1 className="hero-section-heading">{drone.model || "-"}</h1>
            <Link className="btn-custom mt-3" to={`/product-description/drone/${id}`} style={{display:"inline-block"}}>
              Buy Now for Rs.{(drone.price - (drone.discount || 0) || 0).toLocaleString()}
            </Link>
          </div>
        </div>
      </section>
      <section className="container">
        <div className="row py-100">
          <div className="des-content order-lg-1 order-2 col-lg-6 col-12 pe-lg-5">
            <h2>{drone.section1_title || "-"}</h2>
            <p>{drone.section1_description || "-"}</p>
          </div>
          <div className="dec-images order-lg-2 order-1 col-lg-6 col-12 mb-4">
            <div className="row g-3">
              <div className="col-sm-7">
                <img
                  src={drone.section1_image1}
                  alt={drone.name || "Drone image"}
                  className="rounded img-fluid des-img"
                />
              </div>
              <div className="col-sm-5">
                <img
                  src={drone.section1_image2}
                  alt={drone.name || "Drone image"}
                  className="rounded img-fluid des-img"
                />
              </div>
              <div className="col-sm-5">
                <img
                  src={drone.section1_image3}
                  alt={drone.name || "Drone image"}
                  className="rounded img-fluid des-img"
                />
              </div>
              <div className="col-sm-7">
                <img
                  src={drone.section1_image4}
                  alt={drone.name || "Drone image"}
                  className="rounded img-fluid des-img"
                />
              </div>
              <div className="col-sm-6">
                <img
                  src={drone.section1_image5}
                  alt={drone.name || "Drone image"}
                  className="rounded img-fluid des-img"
                />
              </div>
              <div className="col-sm-6">
                <img
                  src={drone.section1_image6}
                  alt={drone.name || "Drone image"}
                  className="rounded img-fluid des-img"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="row pb-100">
          <div className="col-md-12">
            <div className="video-player position-relative">
              <video className="w-100  rounded-16" muted autoPlay loop>
                <source src={drone.section2_video} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              <div className="section02-content">
                <h2>
                  {drone.section2_title}
                </h2>
              </div>
            </div>
          </div>
        </div>
        <div className="row equal-height g-0">
          <div className="col-md-6">
            <img
              src={drone.section3_image1}
              className="feature-img"
              alt="Fast Charging"
            />
          </div>
          <div className="col-md-6 d-flex align-items-center feature-box">
            <div>
              <h5>{drone.section3_title1}</h5>
              <p>{drone.section3_description1}</p>
            </div>
          </div>
        </div>
        <div className="row equal-height g-0">
          <div className="col-md-6 order-md-2">
            <img
              src={drone.section3_image2}
              className="feature-img"
              alt="Fast Charging"
            />
          </div>
          <div className="col-md-6 d-flex align-items-center feature-box">
            <div>
              <h5>{drone.section3_title2}</h5>
              <p>{drone.section3_description2}</p>
            </div>
          </div>
        </div>
        
        <div className="row py-100 pb-5">
          <h2 className="fw-semibold fs-50 text-white">
            {drone.section4_title||"Title"}
          </h2>
          <p>
            {drone.section4_description||"Description"}
          </p>
          <div className="col-md-12">
            <div className="tab-content">
              <div className="tab-pane active" id="drone" role="tabpanel" aria-labelledby="drone-tab" tabIndex={0}>
                <div className="video-player">
                  <video className="w-100 rounded-16" muted autoPlay loop>
                    <source src="/images/vid1.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>                
              </div>
              <div className="tab-pane" id="circle" role="tabpanel" aria-labelledby="circle-tab" tabIndex={0}>
                <div className="video-player">
                  <video className="w-100 rounded-16" muted autoPlay loop>
                    <source src="/images/renderVideo.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
              <div className="tab-pane" id="messages" role="tabpanel" aria-labelledby="messages-tab" tabIndex={0}>
                <div className="video-player">
                  <video className="w-100 rounded-16" muted autoPlay loop>
                    <source src="/images/vid1.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
              <div className="tab-pane" id="settings" role="tabpanel" aria-labelledby="settings-tab" tabIndex={0}>
                <div className="video-player">
                  <video className="w-100 rounded-16" muted autoPlay loop>
                    <source src="/images/vid1.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            </div>
            <ul className="nav nav-tabs customVideoTabsDesign py-3" id="myTab" role="tablist">
              <li className="nav-item" role="presentation">
                <button className="nav-link vedio-nav active " id="drone-tab" data-bs-toggle="tab" data-bs-target="#drone" type="button" role="tab" aria-controls="drone" aria-selected="true">Drone</button>
              </li>
              <li className="nav-item " role="presentation">
                <button className="nav-link vedio-nav " id="circle-tab" data-bs-toggle="tab" data-bs-target="#circle" type="button" role="tab" aria-controls="circle" aria-selected="false">Circle</button>
              </li>
            </ul>
          </div>
        </div>
      
        <div className="py-5">
          <h2 className="text-center fw-semibold fs-50 mb-5 text-white">{drone.section5_main_title}</h2>
          {/* <div className="des-section-3 row g-0"> */}
            <div className="row equal-height g-0">
              <div className="col-md-6 order-md-2">
                <img
                  src={drone.section5_image1}
                  className="feature-img"
                  alt="Fast Charging"
                />
              </div>
              <div className="col-md-6 d-flex align-items-center feature-box">
                <div>
                  <h5>{drone.section5_title1 || "Title"}</h5>
                  <p>{drone.section5_description1 || "Description"}</p>
                </div>

              </div>
            </div>
            <div className="row equal-height g-0">
              <div className="col-md-6">
                <img
                  src={drone.section5_image2}
                  className="feature-img"
                  alt="Fast Charging"
                />
              </div>
              <div className="col-md-6 d-flex align-items-center feature-box">
                <div>
                  <h5>{drone.section5_title2 || "Title"}</h5>
                  <p>{drone.section5_description2 || "Description"}</p>
                </div>
              </div>
            </div>
            <div className="row equal-height g-0">
              <div className="col-md-6 order-md-2">
                <img
                  src={drone.section5_image3}
                  className="feature-img"
                  alt="Fast Charging"
                />
              </div>
              <div className="col-md-6 d-flex align-items-center feature-box">
                <div>
                  <h5>{drone.section5_title3 || "Title"}</h5>
                  <p>{drone.section5_description3 || "Description"}</p>
                </div>
              </div>
            </div>
            <div className="row equal-height g-0">
              <div className="col-md-6">
                <img
                  src={drone.section5_image4}
                  className="feature-img"
                  alt="Fast Charging"
                />
              </div>
              <div className="col-md-6 d-flex align-items-center feature-box order-md-2">
                <div>
                  <h5>{drone.section5_title4 || "Title"}</h5>
                  <p>{drone.section5_description4 || "Description"}</p>
                </div>
              </div>
            </div>
          {/* </div> */}
          <div className="d-flex justify-content-center align-items-center gap-3 py-5 parts-bt-container">
            <button className="btn-custom-outline" onClick={()=>seeParts(id)}>See Parts</button>
            <Link className="btn-custom" to={`/product-description/drone/${id}`}>
              Buy Now for Rs.{(drone.price - (drone.discount || 0) || 0).toLocaleString() || "0"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProductDetail;
