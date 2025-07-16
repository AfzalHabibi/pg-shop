import React, { useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import { steps } from "./ReturnSteps";

const ReturnDelivery = () => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const currentIndex = steps.findIndex(
    (step) => step.path === location.pathname
  );
  const isNextDisabled = !selectedOption;

  const handlePrev = () => {
    if (currentIndex > 0) {
      navigate(steps[currentIndex - 1].path);
    }
  };

  const handleNext = () => {
    if (selectedOption && currentIndex < steps.length - 1) {
      navigate(steps[currentIndex + 1].path);
    }
  };

  const deliveryOptions = [
    {
      title: "Express courier - $19",
      desc: "Send it by Tomorrow",
      logos: [
        "https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/fedex.svg",
        "https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/ups.svg",
      ],
      value: "express",
    },
    {
      title: "Standard courier - $9",
      desc: "Send it in 3-5 days",
      logos: [
        "https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/fedex.svg",
      ],
      value: "standard",
    },
    {
      title: "Drop-off at Flowbox",
      desc: "Drop anytime",
      logos: [
        "https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/ups.svg",
      ],
      value: "dropoff",
    },
  ];

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        3. Select the method of delivery of the product:
      </h2>
      <div className="d-flex justify-content-center align-items-center">
        <Container>
          <Row className="returnProDelMethods">
            {deliveryOptions.map((option, idx) => (
              <Col
                key={idx}
                className="d-flex align-items-center justify-content-between  text-white rounded px-3 py-3 mx-2 my-2"
                onClick={() => setSelectedOption(option.value)}
                style={{
                  cursor: "pointer",
                  backgroundColor: "var(--darkWhiteColor)",
                }}
              >
                <div className="d-flex">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="delivery"
                    checked={selectedOption === option.value}
                    onChange={() => setSelectedOption(option.value)}
                  />
                  <div className="px-3 returnMethodcardText">
                    <h6
                      className="fs-6 m-0"
                      style={{ color: "var(--black-color)" }}
                    >
                      {option.title}
                    </h6>
                    <p
                      className="fs-6 m-0"
                      style={{ color: "var(--black-color)" }}
                    >
                      {option.desc}
                    </p>
                  </div>
                </div>
                <div className="d-flex">
                  {option.logos.map((logo, logoIdx) => (
                    <img
                      key={logoIdx}
                      style={{
                        width: logoIdx === 0 ? "50px" : "20px",
                        marginLeft: logoIdx === 0 ? 0 : "20px",
                      }}
                      src={logo}
                      alt="logo"
                    />
                  ))}
                </div>
              </Col>
            ))}
          </Row>

          <Row className="d-flex justify-content-center">
            <Col className="px-2">
              <p
                style={{
                  backgroundColor: "var(--darkWhiteColor)",
                  color: "var(--black-color)",
                }}
                className=" px-2 py-3 rounded"
              >
                If you choose to send the product through the Flowbox automatic
                pick-up service, make sure that the package fits in the drawer.
              </p>
            </Col>
          </Row>

          <Row className="d-flex justify-content-between mt-4">
            <Col xs={12} md="auto">
              <button
                type="button"
                className="return-next-btn"
                onClick={handlePrev}
              >
                Prev : {steps[currentIndex - 1]?.label}
              </button>
            </Col>
            <Col xs={12} md="auto">
              <button
                type="button"
                className="return-next-btn"
                onClick={handleNext}
                disabled={!selectedOption}
                style={{
                  backgroundColor: isNextDisabled
                    ? "var(--lightGreenColor)"
                    : undefined,
                  cursor: isNextDisabled ? "not-allowed" : "pointer",
                }}
              >
                Next : {steps[currentIndex + 1]?.label}
              </button>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

export default ReturnDelivery;
