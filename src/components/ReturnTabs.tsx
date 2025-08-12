import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { BsCheckCircle } from "react-icons/bs";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../redux/store";
import {
  fetchUserOrders,
  createReturn,
  setSelectedOrder,
  clearErrors
} from "../redux/slices/returnRefundSlice";
import { Order, CreateReturnRequest } from "../types/returnRefund";
import CustomLoader from "./ui/CustomLoader";

// Return Steps Component
const ReturnStepsIndicator = ({ activeStep }: { activeStep: number }) => {
  const steps = [
    "Select Order",
    "Return Reason", 
    "Delivery Method",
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
  const dispatch = useDispatch<AppDispatch>();
  const { userOrders, ordersLoading, orderError } = useSelector(
    (state: RootState) => state.returnRefund
  );

  console.log("OrderSelection rendered - userOrders:", userOrders.length, "loading:", ordersLoading, "error:", orderError);

  const isNextDisabled = !selectedOrder;

  const handleOrderSelect = (orderId: string) => {
    setSelectedOrder(orderId);
    const order = userOrders.find(o => o.id.toString() === orderId);
    if (order) {
      // Handle order selection - you might want to store this in component state instead
    }
  };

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
  console.log("userOrders type:", typeof userOrders, "isArray:", Array.isArray(userOrders), "value:", userOrders);

  const eligibleOrders = ordersArray.filter(order => 
    order.status === 'DELIVERED' || order.status === 'COMPLETED'
  );

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        1. Select the order you want to return
      </h2>
      <div
        className="rounded container text-white py-5"
        style={{ backgroundColor: "var(--darkWhiteColor)" }}
      >
        {eligibleOrders.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--black-color)" }}>
            <p>No orders found that are eligible for return.</p>
            <small>Only delivered orders can be returned.</small>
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
                    onChange={() => handleOrderSelect(order.id.toString())}
                  />
                </div>
                <div className="productReturn">
                  <div className="returnProducts">
                    <div>
                      <img
                        src="https://flowbite.s3.amazonaws.com/blocks/e-commerce/imac-front.svg"
                        alt="Order"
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
                      <strong>Total Amount:</strong> <strong>${order.totalAmount}</strong>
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
              Next : Return reason
            </button>
          </div>
        )}
      </div>
    </>
  );
};

// Return Reason Step
const ReturnReason = ({ 
  condition, 
  setCondition, 
  mainReasons, 
  setMainReasons,
  onNext,
  onPrev 
}: {
  condition: string;
  setCondition: (condition: string) => void;
  mainReasons: string[];
  setMainReasons: (reasons: string[]) => void;
  onNext: () => void;
  onPrev: () => void;
}) => {
  const [showOtherConditionInput, setShowOtherConditionInput] = useState(false);
  const [showOtherReasonInput, setShowOtherReasonInput] = useState(false);
  const [otherCondition, setOtherCondition] = useState("");
  const [otherReason, setOtherReason] = useState("");
  
  const { selectedOrder } = useSelector((state: RootState) => state.returnRefund);

  const handleMainReasonChange = (reason: string) => {
    setMainReasons(
      mainReasons.includes(reason)
        ? mainReasons.filter((r) => r !== reason)
        : [...mainReasons, reason]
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
      <p style={{ color: "var(--black-color)" }}>
        To help us solve your request as quickly as possible, please answer the
        following questions.
      </p>

      <div className="rounded container text-white p-0 m-0">
        {/* Order Info */}
        {selectedOrder && (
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
                      alt="Order"
                      style={{
                        width: "48px",
                        height: "48px",
                        objectFit: "contain",
                      }}
                    />
                  </div>
                  <div>
                    <strong>Order #{selectedOrder.orderNumber}</strong><br />
                    Total: ${selectedOrder.totalAmount}
                  </div>
                </div>
                <div className="returnDate">
                  <div>
                    <strong>Order Date:</strong> <strong>{new Date(selectedOrder.createdAt).toLocaleDateString()}</strong>
                  </div>
                  <div>
                    <strong>Status:</strong> <strong>{selectedOrder.status}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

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
                "I want to return a mistaken order",
                "I want to return a functional but unsealed product",
                "I want to return a non-functional but unsealed product",
                "The product was not delivered as expected",
              ].map((text, idx) => (
                <div key={idx} className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="condition"
                    value={text}
                    checked={condition === text}
                    onChange={(e) => setCondition(e.target.value)}
                  />
                  <label className="form-check-label">{text}</label>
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
                  className="form-control mt-2"
                  placeholder="Enter other condition"
                  value={otherCondition}
                  onChange={(e) => setOtherCondition(e.target.value)}
                  style={{
                    backgroundColor: "var(--bg-tertiary)",
                    borderColor: "var(--border-primary)",
                    color: "var(--black-color)"
                  }}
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
                <strong>What is the main reason for the return?</strong>
              </p>
              {[
                "Defective or Damaged Product",
                "Incorrect Product Received",
                "Unsatisfactory Quality",
                "Changed Mind/Not as Expected",
                "Misleading Product Information",
              ].map((reason, idx) => (
                <div key={idx} className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    value={reason}
                    checked={mainReasons.includes(reason)}
                    onChange={() => handleMainReasonChange(reason)}
                  />
                  <label className="form-check-label">{reason}</label>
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
                  className="form-control mt-2"
                  placeholder="Enter other reason"
                  value={otherReason}
                  onChange={(e) => setOtherReason(e.target.value)}
                  style={{
                    backgroundColor: "var(--bg-tertiary)",
                    borderColor: "var(--border-primary)",
                    color: "var(--black-color)"
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="d-flex justify-content-between mt-4">
          <button className="return-next-btn" onClick={onPrev}>
            Previous
          </button>
          <button
            className="return-next-btn"
            onClick={onNext}
            disabled={isNextDisabled}
            style={{
              backgroundColor: isNextDisabled ? "var(--lightGreenColor)" : undefined,
              cursor: isNextDisabled ? "not-allowed" : "pointer",
            }}
          >
            Next : Delivery option
          </button>
        </div>
      </div>
    </>
  );
};

// Delivery Method Step
const DeliveryMethod = ({ 
  selectedOption, 
  setSelectedOption, 
  onNext, 
  onPrev 
}: {
  selectedOption: string | null;
  setSelectedOption: (option: string | null) => void;
  onNext: () => void;
  onPrev: () => void;
}) => {
  const isNextDisabled = !selectedOption;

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
      title: "Drop-off at Store",
      desc: "Drop anytime during business hours",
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
                className="d-flex align-items-center justify-content-between text-white rounded px-3 py-3 mx-2 my-2"
                onClick={() => setSelectedOption(option.value)}
                style={{
                  cursor: "pointer",
                  backgroundColor: "var(--darkWhiteColor)",
                  border: selectedOption === option.value ? "2px solid var(--greenColor)" : "2px solid transparent",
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
                className="px-2 py-3 rounded"
              >
                If you choose to send the product through courier service, 
                make sure the package is properly secured and labeled.
              </p>
            </Col>
          </Row>

          <Row className="d-flex justify-content-between mt-4">
            <Col xs={12} md="auto">
              <button type="button" className="return-next-btn" onClick={onPrev}>
                Previous
              </button>
            </Col>
            <Col xs={12} md="auto">
              <button
                type="button"
                className="return-next-btn"
                onClick={onNext}
                disabled={!selectedOption}
                style={{
                  backgroundColor: isNextDisabled ? "var(--lightGreenColor)" : undefined,
                  cursor: isNextDisabled ? "not-allowed" : "pointer",
                }}
              >
                Complete Return
              </button>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

// Return Confirmation Step
const ReturnConfirmation = ({ onBackToStart }: { onBackToStart: () => void }) => {
  const navigate = useNavigate();

  const handleViewStatus = () => {
    navigate("/orders/track");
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
              Your return request has been successfully registered
            </h3>
            <p
              className="mb-4"
              style={{ color: "var(--black-color)", fontSize: "0.95rem" }}
            >
              We have successfully received your request to return this order.
              You can track the status of your return request in your account.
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
                <span className="me-2">&#9679;</span> View status
              </button>
              <button
                onClick={onBackToStart}
                className="return-next-btn"
                style={{
                  borderColor: "var(--black-color)",
                  color: "var(--primaryColor)",
                }}
              >
                New Return
              </button>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

// Main Return Component
const ReturnTabs = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [condition, setCondition] = useState("");
  const [mainReasons, setMainReasons] = useState<string[]>([]);
  const [deliveryOption, setDeliveryOption] = useState<string | null>(null);
  
  const { selectedOrder: selectedOrderFromState, submitting, returnError } = useSelector(
    (state: RootState) => state.returnRefund
  );
  const { userOrders, ordersLoading, orderError } = useSelector(
    (state: RootState) => state.returnRefund
  );
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  console.log("ReturnTabs Redux state:", {
    userOrders,
    ordersLoading,
    orderError,
    selectedOrderFromState,
    submitting,
    returnError,
    isAuthenticated
  });

  // Mock user data - replace with actual user data from your auth system
  const mockUser = { id: 1 };

  // Fetch orders when component mounts
  useEffect(() => {
    console.log("ReturnTabs mounted - isAuthenticated:", isAuthenticated, "mockUser:", mockUser);
    if (mockUser?.id) { // Remove isAuthenticated check temporarily for testing
      console.log("Dispatching fetchUserOrders with userId:", mockUser.id);
      dispatch(fetchUserOrders(mockUser.id));
    }
  }, [dispatch, isAuthenticated]);

  const nextStep = () => {
    if (activeStep < 3) {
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
    setCondition("");
    setMainReasons([]);
    setDeliveryOption(null);
    dispatch(clearErrors());
  };

  const handleSubmitReturn = async () => {
    if (!selectedOrderFromState || !mockUser?.id) {
      return;
    }

    // Create the return request data
    const returnData: CreateReturnRequest = {
      orderId: selectedOrderFromState.id,
      reason: mainReasons.join(", "),
      customerReason: condition,
      returnType: "REFUND",
      returnShippingMethod: deliveryOption || "standard",
      condition: condition,
      items: selectedOrderFromState.items?.map(item => ({
        orderItemId: item.id,
        variantId: item.variant?.id,
        quantity: item.quantity,
        reason: mainReasons.join(", "),
        condition: condition,
        requestedAction: "REFUND" as const
      })) || []
    };

    try {
      await dispatch(createReturn(returnData)).unwrap();
      nextStep(); // Move to confirmation step
    } catch (error) {
      console.error("Failed to create return request:", error);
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
          <ReturnReason
            condition={condition}
            setCondition={setCondition}
            mainReasons={mainReasons}
            setMainReasons={setMainReasons}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 2:
        return (
          <DeliveryMethod
            selectedOption={deliveryOption}
            setSelectedOption={setDeliveryOption}
            onNext={handleSubmitReturn}
            onPrev={prevStep}
          />
        );
      case 3:
        return <ReturnConfirmation onBackToStart={resetForm} />;
      default:
        return null;
    }
  };

  return (
    <div className="container py-5">
      <h2 className="heading-return mb-4 text-start fw-bold mx-5">
        Product Return Form
      </h2>
      <div className="mx-5">
        <ReturnStepsIndicator activeStep={activeStep} />
        {returnError && (
          <div className="alert alert-danger mb-4">
            {returnError}
          </div>
        )}
        {submitting && <CustomLoader />}
        {renderStep()}
      </div>
    </div>
  );
};

export default ReturnTabs;
