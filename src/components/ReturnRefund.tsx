// ReturnRefund.tsx
import React, { useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { steps } from "./ReturnSteps";

const ReturnRefund = () => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isNextDisabled = !selectedOption;

  const currentIndex = steps.findIndex(
    (step) => step.path === location.pathname
  );

  const handlePrev = () => {
    if (currentIndex > 0) navigate(steps[currentIndex - 1].path);
  };

  const handleNext = () => {
    if (selectedOption && currentIndex < steps.length - 1) {
      navigate(steps[currentIndex + 1].path);
    }
  };

  const refundOptions = [
    {
      label: "I want a Shopping Voucher",
      description:
        "We will transfer the money to your account. This can take up to 5 days.",
      value: "voucher",
    },
    {
      label: "I want a Refund to original method",
      description:
        "Refund will be issued to the payment method used during purchase.",
      value: "original",
    },
    {
      label: "I want a Refund via bank transfer",
      description:
        "We'll contact you for bank account details after submission.",
      value: "bank",
    },
  ];

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        4. Select the money back option:
      </h2>
      <div className="d-flex justify-content-center align-items-center">
        <Container>
          <Row className="returnProDelMethods">
            {refundOptions.map((option, idx) => (
              <Col
                key={idx}
                className="d-flex align-items-center justify-content-between text-white rounded px-3 py-3 mx-2 my-2"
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
                    name="refundOption"
                    id={`refund-${idx}`}
                    checked={selectedOption === option.value}
                    onChange={() => setSelectedOption(option.value)}
                  />
                  <div className="px-3 returnMethodcardText">
                    <h6
                      className="fs-6 m-0"
                      style={{ color: "var(--black-color)" }}
                    >
                      {option.label}
                    </h6>
                    <p
                      className="fs-8 m-0"
                      style={{ color: "var(--black-color)" }}
                    >
                      {option.description}
                    </p>
                  </div>
                </div>
              </Col>
            ))}
          </Row>

          <Row className="d-flex justify-content-between mt-4">
            <Col xs={12} md="auto">
              <button className="return-next-btn w-100" onClick={handlePrev}>
                Prev : {steps[currentIndex - 1]?.label}
              </button>
            </Col>
            <Col xs={12} md="auto">
              <button
                className="return-next-btn w-100"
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

export default ReturnRefund;
