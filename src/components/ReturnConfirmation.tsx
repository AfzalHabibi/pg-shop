import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { BsCheckCircle } from "react-icons/bs";

const ReturnConfirmation = () => {
  const navigate = useNavigate();

  const handleViewStatus = () => {
    navigate("/orders/track"); // change this route as needed
  };

  return (
    <div className="d-flex justify-content-center align-items-center">
      <Container className="text-center py-5">
        <Row className="justify-content-center mb-4">
          <Col xs={12}>
            <BsCheckCircle
              size={48}
              style={{ color: "var(--greenColor)" }}
              className="mb-3"
            />
            <h3
              className="fw-bold mb-2"
              style={{ color: "var(--black-color)" }}
            >
              Your request has been successfully registered
            </h3>
            <p
              className="mb-4"
              style={{ color: "var(--black-color)", fontSize: "0.95rem" }}
            >
              I have successfully received your request to return this product,
              until we resolve this case you can track the status of your order.
            </p>
            <button
              onClick={handleViewStatus}
              className="return-next-btn"
              style={{
                borderColor: "var(--black-color)",
                color: "var(--primaryColor)",
              }}
            >
              <span className="me-2">&#9679;</span> View status
            </button>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ReturnConfirmation;
