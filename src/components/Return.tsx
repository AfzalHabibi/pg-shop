import React, { useState } from "react";
import { Nav, Tab } from "react-bootstrap";
import Header from "./Header";
import bannerImage from "../../public/images/p1-img1.jpg"; // adjust path based on your project
import ReturnTabs from "./ReturnTabs";
import RefundTabs from "./RefundTabs";

const ReturnLayout = () => {
  const [activeTab, setActiveTab] = useState("return");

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
          <h1>RETURN & REFUND</h1>
        </div>
      </div>
      
      <div className="container py-5">
        <div className="mx-5">
          {/* Tab Navigation */}
          <Nav variant="tabs" className="mb-4" activeKey={activeTab} onSelect={(k) => setActiveTab(k || "return")}>
            <Nav.Item>
              <Nav.Link 
                eventKey="return"
                style={{
                  color: activeTab === "return" ? "var(--primaryColor)" : "var(--black-color)",
                  borderColor: activeTab === "return" ? "var(--primaryColor)" : "transparent",
                  backgroundColor: activeTab === "return" ? "var(--darkWhiteColor)" : "transparent",
                }}
              >
                <strong>Return Product</strong>
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link 
                eventKey="refund"
                style={{
                  color: activeTab === "refund" ? "var(--primaryColor)" : "var(--black-color)",
                  borderColor: activeTab === "refund" ? "var(--primaryColor)" : "transparent",
                  backgroundColor: activeTab === "refund" ? "var(--darkWhiteColor)" : "transparent",
                }}
              >
                <strong>Request Refund</strong>
              </Nav.Link>
            </Nav.Item>
          </Nav>

          {/* Tab Content */}
          <Tab.Content>
            <Tab.Pane active={activeTab === "return"}>
              {activeTab === "return" && <ReturnTabs />}
            </Tab.Pane>
            <Tab.Pane active={activeTab === "refund"}>
              {activeTab === "refund" && <RefundTabs />}
            </Tab.Pane>
          </Tab.Content>
        </div>
      </div>
    </>
  );
};

export default ReturnLayout;
