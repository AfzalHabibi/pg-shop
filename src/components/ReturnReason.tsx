import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { steps } from "./ReturnSteps"; // Ensure this is exported as 'steps'

const ReturnReason = () => {
  const [condition, setCondition] = useState("");
  const [mainReasons, setMainReasons] = useState<string[]>([]);
  const [showOtherConditionInput, setShowOtherConditionInput] = useState(false);
  const [showOtherReasonInput, setShowOtherReasonInput] = useState(false);
  const [otherCondition, setOtherCondition] = useState("");
  const [otherReason, setOtherReason] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const currentIndex = steps.findIndex(
    (step) => step.path === location.pathname
  );

  const handlePrev = () => {
    if (currentIndex > 0) {
      navigate(steps[currentIndex - 1].path);
    }
  };

  const handleNext = () => {
    if (!isNextDisabled && currentIndex < steps.length - 1) {
      navigate(steps[currentIndex + 1].path);
    }
  };

  const handleMainReasonChange = (reason: string) => {
    setMainReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  };

  const isNextDisabled = !condition || mainReasons.length === 0;

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        2. Select the reason for returning:
      </h2>
      <p>
        To help us solve your request as quickly as possible, please answer the
        following questions.
      </p>

      <div className="rounded container text-white p-0 m-0">
        {/* Product Info */}
        <div
          className="rounded returnCard mb-4"
          style={{ backgroundColor: "var(--darkWhiteColor)" }}
        >
          <div className="selectionReturn">
            <div className="productReturn">
              <div className="returnProducts">
                <div>
                  <img
                    src="https://flowbite.s3.amazonaws.com/blocks/e-commerce/imac-front.svg"
                    alt="iMac"
                    style={{
                      width: "48px",
                      height: "48px",
                      objectFit: "contain",
                    }}
                  />
                </div>
                <div>
                  <strong>PC system All in One APPLE iMac (2023)</strong>{" "}
                  mqrq3ro/a, Apple M3, 24" Retina 4.5K, 8GB, SSD 256GB, 10-core
                  GPU
                </div>
              </div>
              <div className="returnDate">
                <div>
                  <strong>Order Number:</strong> <strong>#737423642</strong>
                </div>
                <div>
                  <strong>Return Term:</strong> <strong>21.07.2023</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reason Selection */}
        <div className="row">
          <div className="col-md-6 mb-4">
            <div
              className="p-3 rounded"
              style={{
                backgroundColor: "var(--darkWhiteColor)",
                color: "var(--black-color)",
              }}
            >
              <p>
                <strong>What is the condition of the product?</strong>
              </p>
              {[
                "I want to return a sealed product",
                "I want to return an mistaken order",
                "I want to return a functional but unsealed product",
                "I want to return a non-functional but unsealed product",
                "The product was not delivered",
              ].map((text, idx) => (
                <div className="form-check" key={idx}>
                  <input
                    type="radio"
                    name="condition"
                    className="form-check-input"
                    id={`condition-${idx}`}
                    checked={condition === text}
                    onChange={() => setCondition(text)}
                  />
                  <label
                    className="form-check-label"
                    htmlFor={`condition-${idx}`}
                  >
                    {text}
                  </label>
                </div>
              ))}
              <button
                className="return-next-btn mt-3"
                type="button"
                onClick={() => setShowOtherConditionInput((prev) => !prev)}
              >
                Other condition
              </button>

              {showOtherConditionInput && (
                <input
                  type="text"
                  className="custom-form-control mt-2"
                  placeholder="Enter other condition"
                  value={otherCondition}
                  onChange={(e) => setOtherCondition(e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="col-md-6 mb-4">
            <div
              className="p-3 rounded"
              style={{
                backgroundColor: "var(--darkWhiteColor)",
                color: "var(--black-color)",
              }}
            >
              <p>
                <strong>
                  What is the main reason for returning the product?
                </strong>
              </p>
              {[
                "Defective or Damaged Product",
                "Incorrect Product Received",
                "Unsatisfactory Quality",
                "Changed Mind/Not as Expected",
                "Misleading Product Information",
              ].map((reason, idx) => (
                <div className="form-check" key={idx}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id={`reason-${idx}`}
                    checked={mainReasons.includes(reason)}
                    onChange={() => handleMainReasonChange(reason)}
                  />
                  <label className="form-check-label" htmlFor={`reason-${idx}`}>
                    {reason}
                  </label>
                </div>
              ))}
              <button
                className="return-next-btn mt-3"
                type="button"
                onClick={() => setShowOtherReasonInput((prev) => !prev)}
              >
                I have another reason
              </button>

              {showOtherReasonInput && (
                <input
                  type="text"
                  className="custom-form-control mt-2"
                  placeholder="Enter other reason"
                  value={otherReason}
                  onChange={(e) => setOtherReason(e.target.value)}
                />
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="d-flex justify-content-between mt-4">
          <button className="return-next-btn" onClick={handlePrev}>
            Prev : {steps[currentIndex - 1]?.label}
          </button>
          <button
            className="return-next-btn"
            onClick={handleNext}
            disabled={isNextDisabled}
            style={{
              backgroundColor: isNextDisabled
                ? "var(--lightGreenColor)"
                : undefined,
              cursor: isNextDisabled ? "not-allowed" : "pointer",
            }}
          >
            Next : {steps[currentIndex + 1]?.label}
          </button>
        </div>
      </div>
    </>
  );
};

export default ReturnReason;
