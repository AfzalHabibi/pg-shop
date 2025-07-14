import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import bannerImage from "../../public/images/p1-img1.jpg"; // adjust path based on your project

import ReturnSteps from "./ReturnSteps"; // new component for step nav

const ReturnLayout = () => {
  const location = useLocation();

  return (
    <>
      <Header />
      <div className="banner-section position-relative">
        <img
          src={bannerImage}
          alt="Banner"
          className="w-100 banner-img"
          style={{ maxHeight: "100%", objectFit: "cover" }}
        />
        <div className="mainSection position-absolute top-50 start-50 translate-middle text-white">
          <h1>RETURN</h1>
        </div>
      </div>
      <div className="container py-5">
        <h2 className="heading-return mb-4 text-start fw-bold mx-5">
          Product Return Form
        </h2>
        <div className="mx-5">
          <ReturnSteps />
          <Outlet /> {/* step content renders here */}
        </div>
      </div>
    </>
  );
};

export default ReturnLayout;
