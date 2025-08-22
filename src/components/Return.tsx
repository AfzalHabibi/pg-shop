import React from "react";
import Header from "./Header";
import bannerImage from "../../public/images/p1-img1.jpg"; // adjust path based on your project
import ReturnTabs from "./ReturnTabs";

const ReturnLayout = () => {
  return (
    <>
      <Header />
      <div className="banner-section position-relative">
        <img
          src={bannerImage}
          alt="Banner"
          className="w-100 banner-img"
          style={{ maxHeight: "70vh", minHeight: "500px", objectFit: "cover", objectPosition: "top" }}
        />
        <div className="mainSection position-absolute top-50 start-50 translate-middle" >
            <h1 className="pure-white-text">PRODUCT RETURN</h1>
        </div>
      </div>
      
      <div className="custom-container py-5">
        <div className="mx-5">
          {/* Direct Return Workflow - No Tabs */}
          <ReturnTabs />
        </div>
      </div>
    </>
  );
};

export default ReturnLayout;
