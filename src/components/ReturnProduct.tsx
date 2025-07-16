import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const ReturnProduct: React.FC = () => {
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const isNextDisabled = !selectedProduct;

  const handleNext = () => {
    if (selectedProduct) {
      navigate("reason");
    }
  };

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{
          color: "var(--black-color)",
        }}
      >
        1. Select the product you want to return
      </h2>
      <div
        className="rounded container text-white py-5"
        style={{ backgroundColor: "var(--darkWhiteColor)" }}
      >
        <div className="returnCard">
          <div className="selectionReturn">
            <div className="returnInput">
              <input
                className="form-check-input"
                type="checkbox"
                value="product1"
                checked={selectedProduct === "product1"}
                onChange={() => setSelectedProduct("product1")}
              />
            </div>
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
                  <strong>Order Number:</strong> <strong>#737423642</strong>{" "}
                </div>
                <div>
                  <strong>Return Term:</strong>
                  <strong>21.07.2023</strong>{" "}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="returnCard">
          <div className="selectionReturn">
            <div className="returnInput">
              <input
                className="form-check-input"
                type="checkbox"
                value="product2"
                checked={selectedProduct === "product2"}
                onChange={() => setSelectedProduct("product2")}
              />
            </div>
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
                  <strong>Order Number:</strong> <strong>#737423642</strong>{" "}
                </div>
                <div>
                  <strong>Return Term:</strong>
                  <strong>21.07.2023</strong>{" "}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button
            className="return-next-btn"
            disabled={!selectedProduct}
            onClick={handleNext}
            style={{
              backgroundColor: isNextDisabled
                ? "var(--lightGreenColor)"
                : undefined,
              cursor: isNextDisabled ? "not-allowed" : "pointer",
            }}
          >
            Next : Return reason
          </button>
        </div>
      </div>
    </>
  );
};

export default ReturnProduct;
