import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { BsCheckCircle } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../redux/store";
import {
  fetchUserOrders,
  createRefund,
  clearErrors
} from "../redux/slices/returnRefundSlice";
import { Order, CreateRefundRequest } from "../types/returnRefund";
import CustomLoader from "./ui/CustomLoader";

// Refund Steps Component
const RefundStepsIndicator = ({ activeStep }: { activeStep: number }) => {
  const steps = [
    "Select Order",
    "Refund Method", 
    "Bank Details",
    "Confirmation"
  ];

  return (
    <div
      style={{ backgroundColor: "var(--darkWhiteColor)" }}
      className="rounded d-flex flex-column flex-md-row justify-content-between align-items-center gap-4 px-4 py-5 mb-4"
    >
      {steps.map((step, i) => (
        <div key={i} className="text-center">
          <div
            className="rounded-circle mx-auto mb-2 text-white d-flex align-items-center justify-content-center"
            style={{
              width: 40,
              height: 40,
              backgroundColor: `var(${
                i <= activeStep ? "--greenColor" : "--lightGreenColor"
              })`,
            }}
          >
            {i + 1}
          </div>
          <div
            style={{
              fontSize: 12,
              color: "var(--black-color)",
              maxWidth: 100,
              wordBreak: "break-word",
            }}
          >
            {step}
          </div>
        </div>
      ))}
    </div>
  );
};

// Order Selection Step
const OrderSelection = ({ 
  selectedOrder, 
  setSelectedOrder, 
  onNext 
}: {
  selectedOrder: string | null;
  setSelectedOrder: (order: string | null) => void;
  onNext: () => void;
}) => {
  const { userOrders, ordersLoading, orderError } = useSelector(
    (state: RootState) => state.returnRefund
  );

  console.log("RefundTabs OrderSelection - userOrders:", userOrders.length, "loading:", ordersLoading, "error:", orderError);

  const isNextDisabled = !selectedOrder;

  if (ordersLoading) {
    return <CustomLoader />;
  }

  if (orderError) {
    return (
      <div className="alert alert-danger">
        Error loading orders: {orderError}
      </div>
    );
  }

  // Safety check: ensure userOrders is an array
  const ordersArray = Array.isArray(userOrders) ? userOrders : [];
  console.log("RefundTabs userOrders type:", typeof userOrders, "isArray:", Array.isArray(userOrders), "value:", userOrders);

  // Filter orders that are eligible for refund (delivered and not already refunded)
  const eligibleOrders = ordersArray.filter(order => 
    (order.status === 'DELIVERED' || order.status === 'COMPLETED') &&
    !order.items?.some(item => item.variant?.sku?.includes('REFUNDED')) // Simple check
  );

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        1. Select the order you want to refund
      </h2>
      <div
        className="rounded container text-white py-5"
        style={{ backgroundColor: "var(--darkWhiteColor)" }}
      >
        {eligibleOrders.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--black-color)" }}>
            <p>No orders found that are eligible for refund.</p>
            <small>Only delivered orders can be refunded.</small>
          </div>
        ) : (
          eligibleOrders.map((order) => (
            <div key={order.id} className="returnCard mb-3">
              <div className="selectionReturn">
                <div className="returnInput">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="selectedOrder"
                    value={order.id.toString()}
                    checked={selectedOrder === order.id.toString()}
                    onChange={() => setSelectedOrder(order.id.toString())}
                  />
                </div>
                <div className="productReturn">
                  <div className="returnProducts">
                    <div>
                      <img
                        src="https://flowbite.s3.amazonaws.com/blocks/e-commerce/imac-front.svg"
                        alt="Product"
                        style={{
                          width: "48px",
                          height: "48px",
                          objectFit: "contain",
                        }}
                      />
                    </div>
                    <div>
                      <strong>Order #{order.orderNumber}</strong><br />
                      {order.items && order.items.length > 0 ? (
                        <span>{order.items.length} item(s)</span>
                      ) : (
                        <span>Multiple items</span>
                      )}
                    </div>
                  </div>
                  <div className="returnDate">
                    <div>
                      <strong>Order Number:</strong> <strong>#{order.orderNumber}</strong>
                    </div>
                    <div>
                      <strong>Order Date:</strong> <strong>{new Date(order.createdAt).toLocaleDateString()}</strong>
                    </div>
                    <div>
                      <strong>Amount:</strong> <strong>${order.totalAmount}</strong>
                    </div>
                    <div>
                      <strong>Status:</strong> <strong style={{ color: "var(--greenColor)" }}>{order.status}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {eligibleOrders.length > 0 && (
          <div className="d-flex justify-content-end">
            <button
              className="return-next-btn"
              disabled={isNextDisabled}
              onClick={onNext}
              style={{
                backgroundColor: isNextDisabled ? "var(--lightGreenColor)" : undefined,
                cursor: isNextDisabled ? "not-allowed" : "pointer",
              }}
            >
              Next : Refund method
            </button>
          </div>
        )}
      </div>
    </>
  );
};

// Refund Method Step
const RefundMethod = ({ 
  selectedMethod, 
  setSelectedMethod, 
  onNext, 
  onPrev 
}: {
  selectedMethod: string | null;
  setSelectedMethod: (method: string | null) => void;
  onNext: () => void;
  onPrev: () => void;
}) => {
  const isNextDisabled = !selectedMethod;

  const refundOptions = [
    {
      label: "I want a Shopping Voucher",
      description: "We will issue a voucher for future purchases. This is instant and can be used immediately.",
      value: "STORE_CREDIT",
    },
    {
      label: "I want a Refund to original method",
      description: "Refund will be issued to the payment method used during purchase. This can take 3-5 business days.",
      value: "ORIGINAL_PAYMENT",
    },
    {
      label: "I want a Refund via bank transfer",
      description: "We'll transfer the money directly to your bank account. Bank details required.",
      value: "BANK_TRANSFER",
    },
  ];

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        2. Select your preferred refund method:
      </h2>
      <div className="d-flex justify-content-center align-items-center">
        <Container>
          <Row className="returnProDelMethods">
            {refundOptions.map((option, idx) => (
              <Col
                key={idx}
                className="d-flex align-items-center justify-content-between text-white rounded px-3 py-3 mx-2 my-2"
                onClick={() => setSelectedMethod(option.value)}
                style={{
                  cursor: "pointer",
                  backgroundColor: "var(--darkWhiteColor)",
                  border: selectedMethod === option.value ? "2px solid var(--greenColor)" : "2px solid transparent",
                }}
              >
                <div className="d-flex">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="refundMethod"
                    id={`refund-${idx}`}
                    checked={selectedMethod === option.value}
                    onChange={() => setSelectedMethod(option.value)}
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
              <button className="return-next-btn w-100" onClick={onPrev}>
                Previous
              </button>
            </Col>
            <Col xs={12} md="auto">
              <button
                className="return-next-btn w-100"
                onClick={onNext}
                disabled={!selectedMethod}
                style={{
                  backgroundColor: isNextDisabled ? "var(--lightGreenColor)" : undefined,
                  cursor: isNextDisabled ? "not-allowed" : "pointer",
                }}
              >
                {selectedMethod === "BANK_TRANSFER" ? "Next : Bank details" : "Complete Refund"}
              </button>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

// Bank Details Step (only shown for bank transfer)
const BankDetails = ({ 
  bankDetails, 
  setBankDetails, 
  onNext, 
  onPrev 
}: {
  bankDetails: any;
  setBankDetails: (details: any) => void;
  onNext: () => void;
  onPrev: () => void;
}) => {
  const isNextDisabled = !bankDetails.accountName || !bankDetails.accountNumber || !bankDetails.bankName;

  const handleInputChange = (field: string, value: string) => {
    setBankDetails({ ...bankDetails, [field]: value });
  };

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        3. Enter your bank details:
      </h2>
      <div
        className="rounded container py-5"
        style={{ backgroundColor: "var(--darkWhiteColor)" }}
      >
        <Row>
          <Col md={8} className="mx-auto">
            <div className="mb-3">
              <label className="form-label" style={{ color: "var(--black-color)" }}>
                <strong>Account Holder Name *</strong>
              </label>
              <input
                type="text"
                className="form-control"
                value={bankDetails.accountName || ""}
                onChange={(e) => handleInputChange("accountName", e.target.value)}
                placeholder="Enter full name as per bank account"
                style={{
                  backgroundColor: "var(--bg-tertiary)",
                  borderColor: "var(--border-primary)",
                  color: "var(--black-color)"
                }}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" style={{ color: "var(--black-color)" }}>
                <strong>Account Number *</strong>
              </label>
              <input
                type="text"
                className="form-control"
                value={bankDetails.accountNumber || ""}
                onChange={(e) => handleInputChange("accountNumber", e.target.value)}
                placeholder="Enter account number"
                style={{
                  backgroundColor: "var(--bg-tertiary)",
                  borderColor: "var(--border-primary)",
                  color: "var(--black-color)"
                }}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" style={{ color: "var(--black-color)" }}>
                <strong>Bank Name *</strong>
              </label>
              <input
                type="text"
                className="form-control"
                value={bankDetails.bankName || ""}
                onChange={(e) => handleInputChange("bankName", e.target.value)}
                placeholder="Enter bank name"
                style={{
                  backgroundColor: "var(--bg-tertiary)",
                  borderColor: "var(--border-primary)",
                  color: "var(--black-color)"
                }}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" style={{ color: "var(--black-color)" }}>
                <strong>IBAN/Swift Code</strong>
              </label>
              <input
                type="text"
                className="form-control"
                value={bankDetails.iban || ""}
                onChange={(e) => handleInputChange("iban", e.target.value)}
                placeholder="Enter IBAN or Swift code (optional)"
                style={{
                  backgroundColor: "var(--bg-tertiary)",
                  borderColor: "var(--border-primary)",
                  color: "var(--black-color)"
                }}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" style={{ color: "var(--black-color)" }}>
                <strong>Branch Address</strong>
              </label>
              <input
                type="text"
                className="form-control"
                value={bankDetails.branchAddress || ""}
                onChange={(e) => handleInputChange("branchAddress", e.target.value)}
                placeholder="Enter branch address (optional)"
                style={{
                  backgroundColor: "var(--bg-tertiary)",
                  borderColor: "var(--border-primary)",
                  color: "var(--black-color)"
                }}
              />
            </div>
          </Col>
        </Row>

        <Row className="d-flex justify-content-between mt-4">
          <Col xs={12} md="auto">
            <button className="return-next-btn w-100" onClick={onPrev}>
              Previous
            </button>
          </Col>
          <Col xs={12} md="auto">
            <button
              className="return-next-btn w-100"
              onClick={onNext}
              disabled={isNextDisabled}
              style={{
                backgroundColor: isNextDisabled ? "var(--lightGreenColor)" : undefined,
                cursor: isNextDisabled ? "not-allowed" : "pointer",
              }}
            >
              Complete Refund
            </button>
          </Col>
        </Row>
      </div>
    </>
  );
};

// Refund Confirmation Step
const RefundConfirmation = ({ 
  refundMethod, 
  onBackToStart 
}: { 
  refundMethod: string | null;
  onBackToStart: () => void;
}) => {
  const navigate = useNavigate();

  const handleViewStatus = () => {
    navigate("/orders/track");
  };

  const getRefundMessage = () => {
    switch (refundMethod) {
      case "STORE_CREDIT":
        return "Your shopping voucher will be available in your account within 24 hours.";
      case "ORIGINAL_PAYMENT":
        return "Your refund will be processed to the original payment method within 3-5 business days.";
      case "BANK_TRANSFER":
        return "Your refund will be transferred to your bank account within 5-7 business days.";
      default:
        return "Your refund request has been processed successfully.";
    }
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
              Your refund request has been successfully processed
            </h3>
            <p
              className="mb-4"
              style={{ color: "var(--black-color)", fontSize: "0.95rem" }}
            >
              {getRefundMessage()}
            </p>
            <div className="d-flex gap-3 justify-content-center">
              <button
                onClick={handleViewStatus}
                className="return-next-btn"
                style={{
                  borderColor: "var(--black-color)",
                  color: "var(--primaryColor)",
                }}
              >
                <span className="me-2">&#9679;</span> Track refund status
              </button>
              <button
                onClick={onBackToStart}
                className="return-next-btn"
                style={{
                  borderColor: "var(--black-color)",
                  color: "var(--primaryColor)",
                }}
              >
                New Refund Request
              </button>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

// Main Refund Component
const RefundTabs = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [refundMethod, setRefundMethod] = useState<string | null>(null);
  const [bankDetails, setBankDetails] = useState({
    accountName: "",
    accountNumber: "",
    bankName: "",
    iban: "",
    branchAddress: "",
  });

  const { userOrders, submitting, refundError } = useSelector(
    (state: RootState) => state.returnRefund
  );
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  // Mock user data - replace with actual user data from your auth system
  const mockUser = { id: 1 };

  // Fetch orders when component mounts
  useEffect(() => {
    console.log("RefundTabs mounted - isAuthenticated:", isAuthenticated, "mockUser:", mockUser);
    if (mockUser?.id) { // Remove isAuthenticated check temporarily for testing
      console.log("Dispatching fetchUserOrders with userId:", mockUser.id);
      dispatch(fetchUserOrders(mockUser.id));
    }
  }, [dispatch, isAuthenticated]);

  const nextStep = () => {
    if (refundMethod === "BANK_TRANSFER" && activeStep === 1) {
      setActiveStep(2); // Go to bank details step
    } else if (refundMethod !== "BANK_TRANSFER" && activeStep === 1) {
      handleSubmitRefund(); // Skip bank details, go directly to submit
    } else if (activeStep < 3) {
      setActiveStep(activeStep + 1);
    }
  };

  const prevStep = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const resetForm = () => {
    setActiveStep(0);
    setSelectedOrder(null);
    setRefundMethod(null);
    setBankDetails({
      accountName: "",
      accountNumber: "",
      bankName: "",
      iban: "",
      branchAddress: "",
    });
    dispatch(clearErrors());
  };

  const handleSubmitRefund = async () => {
    if (!selectedOrder || !refundMethod || !mockUser?.id) {
      return;
    }

    const order = userOrders.find(o => o.id.toString() === selectedOrder);
    if (!order) {
      return;
    }

    // For refund, we need to create a return first, then process the refund
    // This is a simplified flow - in reality, you might want to handle this differently
    const refundData: CreateRefundRequest = {
      returnId: 0, // This should be the return ID from a previous return request
      amount: order.totalAmount,
      method: refundMethod as any,
      notes: `Refund request for order #${order.orderNumber}`,
      currency: "USD",
    };

    try {
      await dispatch(createRefund(refundData)).unwrap();
      setActiveStep(3); // Move to confirmation step
    } catch (error) {
      console.error("Failed to create refund request:", error);
    }
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <OrderSelection
            selectedOrder={selectedOrder}
            setSelectedOrder={setSelectedOrder}
            onNext={nextStep}
          />
        );
      case 1:
        return (
          <RefundMethod
            selectedMethod={refundMethod}
            setSelectedMethod={setRefundMethod}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 2:
        return (
          <BankDetails
            bankDetails={bankDetails}
            setBankDetails={setBankDetails}
            onNext={handleSubmitRefund}
            onPrev={prevStep}
          />
        );
      case 3:
        return (
          <RefundConfirmation 
            refundMethod={refundMethod}
            onBackToStart={resetForm} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="container py-5">
      <h2 className="heading-return mb-4 text-start fw-bold mx-5">
        Refund Request Form
      </h2>
      <div className="mx-5">
        <RefundStepsIndicator activeStep={activeStep} />
        {refundError && (
          <div className="alert alert-danger mb-4">
            {refundError}
          </div>
        )}
        {submitting && <CustomLoader />}
        {renderStep()}
      </div>
    </div>
  );
};

export default RefundTabs;
