import { useState, useEffect, useMemo } from "react";
import { Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { BsCheckCircle } from "react-icons/bs";
import { useSelector, useDispatch } from "react-redux";
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from "../redux/store";
import {
  fetchUserOrders,
  createReturn,
  clearErrors,
  setSquareRefundError
} from "../redux/slices/returnRefundSlice";
import { Order, CreateReturnRequest } from "../types/returnRefund";
import CustomLoader from "./ui/CustomLoader";
import { useAuth } from "../context/AuthContext";
import "../styles/check-out.css"; // Import for success popup styles
import api from "../api/axiosInstance";

// Return Steps Component
const ReturnStepsIndicator = ({ activeStep }: { activeStep: number }) => {
  const steps = [
    "My products",
    "Return reason",
    "Delivery option",
    "Refund choice",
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
              backgroundColor: `var(${i <= activeStep ? "--greenColor" : "--lightGreenColor"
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


  const isNextDisabled = !selectedOrder;

  const handleOrderSelect = (orderId: string) => {
    setSelectedOrder(orderId);
    // Note: We'll find the order in handleSubmitReturn instead of storing it in Redux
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
        className="rounded custom-container text-white py-5"
        style={{ backgroundColor: "var(--darkWhiteColor)" }}
      >
        {eligibleOrders.length === 0 ? (
          <div className="text-center py-5" style={{ color: "var(--black-color)" }}>
            <p>No orders found that are eligible for return.</p>
            <small>Only delivered orders can be returned.</small>
          </div>
        ) : (
          eligibleOrders.map((order) => (
            <div key={order.id} className="returnCard">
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
                    {/* <div>
                      <img
                        src="https://flowbite.s3.amazonaws.com/blocks/e-commerce/imac-front.svg"
                        alt="Order"
                        style={{
                          width: "48px",
                          height: "48px",
                          objectFit: "contain",
                        }}
                      />
                    </div> */}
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

      <div className="rounded custom-container text-white p-0 m-0">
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
  selectedOrderId,
  onNext,
  onPrev
}: {
  selectedOption: string | null;
  setSelectedOption: (option: string | null) => void;
  selectedOrderId: string | null;
  onNext: () => void;
  onPrev: () => void;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { 
    submitting, 
    returnError, 
    userOrders
  } = useSelector((state: RootState) => state.returnRefund);
  
  // Local state for shipping options
  const [shippingOptions, setShippingOptions] = useState<any[]>([]);
  const [loadingShippingOptions, setLoadingShippingOptions] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  
  const isNextDisabled = !selectedOption;

  // Fetch shipping options using direct API call
  const fetchShippingOptions = async (orderObject: any) => {
    setLoadingShippingOptions(true);
    setShippingError(null);
    
    console.log("Order object for shipping:", orderObject);
    
    try {
      // Try to use the order's shipping address if available, otherwise use a valid default
      let customerAddress = {
        name: "Customer",
        street1: "1092 Indian Summer Ct",
        city: "San Jose",
        state: "CA", 
        zip: "95122",
        country: "US"
      };

      // Check if order has shipping address
      if (orderObject.shippingAddress) {
        customerAddress = {
          name: orderObject.shippingAddress.name || "Customer",
          street1: orderObject.shippingAddress.street1 || customerAddress.street1,
          city: orderObject.shippingAddress.city || customerAddress.city,
          state: orderObject.shippingAddress.state || customerAddress.state,
          zip: orderObject.shippingAddress.zip || customerAddress.zip,
          country: orderObject.shippingAddress.country || customerAddress.country
        };
        console.log("Using order shipping address:", customerAddress);
      } else {
        console.log("Using default address for shipping calculation:", customerAddress);
      }

      const requestData = {
        orderId: orderObject.id,
        items: orderObject.items.map((item: any) => ({
          variantId: item.variant?.id || item.id,
          quantity: item.quantity
        })),
        customerAddress
      };

      console.log("Fetching shipping options for order:", orderObject.id, "with data:", requestData);
      
      const response = await api.post('return/shipping-options', requestData);
      
      if (response.data.success && response.data.data.options) {
        setShippingOptions(response.data.data.options);
        console.log("Shipping options received:", response.data.data.options);
      } else {
        throw new Error(response.data.message || 'No shipping options available');
      }
    } catch (error: any) {
      console.error("Error fetching shipping options:", error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch shipping options';
      setShippingError(errorMessage);
      setShippingOptions([]);
    } finally {
      setLoadingShippingOptions(false);
    }
  };

  // Fetch shipping options when component mounts or when selected order changes
  useEffect(() => {
    if (selectedOrderId && userOrders && userOrders.length > 0) {
      const orderObject = userOrders.find(order => order.id.toString() === selectedOrderId.toString());
      
      if (orderObject && orderObject.items && orderObject.items.length > 0) {
        fetchShippingOptions(orderObject);
      }
    }
  }, [selectedOrderId, userOrders]);

  // Format shipping options for display
  const formatShippingOptions = (options: any[]) => {
    if (!options || options.length === 0) return [];

    return options.map(option => {
      let title = option.description || `${option.carrier} ${option.service}`;
      let desc = "";
      let logos: string[] = [];

      if (option.cost > 0) {
        title = `${option.service} - $${option.cost.toFixed(2)}`;
        desc = option.estimatedDays 
          ? `Delivered in ${option.estimatedDays} business day${option.estimatedDays > 1 ? 's' : ''}`
          : "Standard delivery time";
      } else {
        desc = option.service === "Drop-off at Store" 
          ? "Drop anytime during business hours"
          : "Free shipping option";
      }

      // Add carrier logos based on carrier name
      switch (option.carrier?.toLowerCase()) {
        case 'fedex':
          logos = ["https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/fedex.svg"];
          break;
        case 'ups':
          logos = ["https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/ups.svg"];
          break;
        case 'usps':
          logos = ["https://upload.wikimedia.org/wikipedia/commons/d/d9/United_States_Postal_Service_Logo.svg"];
          break;
        case 'customer':
        case 'drop_off':
          logos = ["https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/ups.svg"];
          break;
        default:
          logos = ["https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/fedex.svg"];
      }

      return {
        title,
        desc,
        logos,
        value: option.id || option.serviceCode,
        cost: option.cost,
        estimatedDays: option.estimatedDays,
        carrier: option.carrier
      };
    });
  };

  const deliveryOptions = shippingOptions ? formatShippingOptions(shippingOptions) : [];
  
  // Fallback options if API fails or no options available
  const fallbackOptions = [
    {
      title: "Standard Return Shipping - $15",
      desc: "Return your item within 5-7 business days",
      logos: ["https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/fedex.svg"],
      value: "standard_fallback",
      cost: 15,
      estimatedDays: 5,
      carrier: "standard"
    },
    {
      title: "Drop-off at Store",
      desc: "Drop anytime during business hours",
      logos: ["https://flowbite.s3.amazonaws.com/blocks/e-commerce/brand-logos/ups.svg"],
      value: "dropoff_fallback",
      cost: 0,
      estimatedDays: 1,
      carrier: "store"
    }
  ];

  const displayOptions = deliveryOptions.length > 0 ? deliveryOptions : 
                        (shippingError ? fallbackOptions : []);

  return (
    <>
      <h2
        className="heading-return text-start mb-4 fw-bold"
        style={{ color: "var(--black-color)" }}
      >
        3. Select the method of delivery of the product:
      </h2>
      <div className="d-flex justify-content-center align-items-center">
        <div className="custom-container">
          {loadingShippingOptions ? (
            <Row className="text-center py-5">
              <Col>
                <CustomLoader />
                <p style={{ color: "var(--black-color)", marginTop: "1rem" }}>
                  Loading shipping options...
                </p>
              </Col>
            </Row>
          ) : shippingError ? (
            <Row className="text-center py-5">
              <Col>
                <div
                  className="alert alert-warning"
                  style={{
                    backgroundColor: "#fff3cd",
                    borderColor: "#ffeaa7",
                    color: "#856404",
                    padding: "1rem",
                    borderRadius: "0.25rem"
                  }}
                >
                  <strong>Unable to load shipping options:</strong><br />
                  {shippingError}<br />
                  <small>Using default shipping options instead.</small>
                </div>
              </Col>
            </Row>
          ) : displayOptions.length === 0 ? (
            <Row className="text-center py-5">
              <Col>
                <p style={{ color: "var(--black-color)" }}>
                  No shipping options available. Please contact support.
                </p>
              </Col>
            </Row>
          ) : (
            <>
              <div className="delivery-options-container">
                {displayOptions.map((option, idx) => (
                  <div
                    key={idx}
                    className="d-flex align-items-center justify-content-between text-white rounded px-3 py-3"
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
                  </div>
                ))}
              </div>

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
            </>
          )}

          <Row className="d-flex justify-content-between mt-4">
            <Col xs={6} md="auto">
              <button type="button" className="return-next-btn" onClick={onPrev}>
                Previous
              </button>
            </Col>
            <Col xs={6} md="auto">
              <button
                type="button"
                className="return-next-btn"
                onClick={onNext}
                disabled={!selectedOption || submitting || loadingShippingOptions}
                style={{
                  backgroundColor: (isNextDisabled || submitting || loadingShippingOptions) ? "var(--lightGreenColor)" : undefined,
                  cursor: (isNextDisabled || submitting || loadingShippingOptions) ? "not-allowed" : "pointer",
                }}
              >
                {submitting ? "Processing..." : loadingShippingOptions ? "Loading..." : "Complete Return"}
              </button>
            </Col>
          </Row>
          {returnError && (
            <Row className="mt-3">
              <Col>
                <div
                  className="alert alert-danger"
                  style={{
                    backgroundColor: "#f8d7da",
                    borderColor: "#f5c6cb",
                    color: "#721c24",
                    padding: "0.75rem 1.25rem",
                    marginBottom: "1rem",
                    border: "1px solid transparent",
                    borderRadius: "0.25rem"
                  }}
                >
                  Error creating return request: {returnError}
                </div>
              </Col>
            </Row>
          )}
        </div>
      </div>
    </>
  );
};

// Refund Choice Step
const RefundChoice = ({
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
  const { submitting, returnError } = useSelector((state: RootState) => state.returnRefund);
  const isNextDisabled = !selectedOption;

  const refundOptions = [
    {
      title: "Original Payment Method",
      desc: "Refund to your original payment method (3-5 business days)",
      value: "original_payment",
    },
    {
      title: "Store Credit",
      desc: "Get store credit for faster processing (instant)",
      value: "store_credit",
    },
    {
      title: "Bank Transfer",
      desc: "Direct bank transfer (1-3 business days)",
      value: "bank_transfer",
    },
  ];

  return (
    <>
      <div className="return-form-banner text-center py-4 mb-4">
        <h3 className="mb-0">Choose Refund Method</h3>
        <p className="mb-0">Select how you'd like to receive your refund</p>
      </div>
      <div className="return-form-content">
        <div className="custom-container">
          <Row>
            <Col>
              {refundOptions.map((option, index) => (
                <div key={index} className="mb-3">
                  <label className="d-flex align-items-center p-3 border rounded cursor-pointer">
                    <input
                      type="radio"
                      name="refundOption"
                      value={option.value}
                      checked={selectedOption === option.value}
                      onChange={() => setSelectedOption(option.value)}
                      className="me-3"
                    />
                    <div>
                      <div className="fw-bold">{option.title}</div>
                      <div className="text-muted small">{option.desc}</div>
                    </div>
                  </label>
                </div>
              ))}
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
                disabled={isNextDisabled || submitting}
                style={{
                  backgroundColor: (isNextDisabled || submitting) ? "var(--lightGreenColor)" : undefined,
                  cursor: (isNextDisabled || submitting) ? "not-allowed" : "pointer",
                }}
              >
                {submitting ? "Processing..." : "Complete Return"}
              </button>
            </Col>
          </Row>
          {returnError && (
            <Row className="mt-3">
              <Col>
                <div
                  className="alert alert-danger"
                  style={{
                    backgroundColor: "#f8d7da",
                    borderColor: "#f5c6cb",
                    color: "#721c24",
                    padding: "0.75rem 1.25rem",
                    marginBottom: "1rem",
                    border: "1px solid transparent",
                    borderRadius: "0.25rem"
                  }}
                >
                  Error creating return request: {returnError}
                </div>
              </Col>
            </Row>
          )}
        </div>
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
      <div className="custom-container text-center py-5">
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
      </div>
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
  const [refundChoice, setRefundChoice] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Wrapper to log what's being set as selectedOrder
  const safeSetSelectedOrder = (order: string | null) => {
    if (typeof order === 'object' && order !== null) {
      console.error("WARNING: selectedOrder is being set to an object instead of string!");
      console.trace();
      // Extract the ID if it's an object
      setSelectedOrder((order as any).id?.toString() || null);
    } else {
      setSelectedOrder(order);
    }
  };

  // Handle success modal close
  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  const { selectedOrder: selectedOrderFromState, submitting, returnError, squareRefundError } = useSelector(
    (state: RootState) => state.returnRefund
  );
  const { userOrders, ordersLoading, orderError } = useSelector(
    (state: RootState) => state.returnRefund
  );
  const { userInformation } = useAuth();
  const user = useMemo(() => {
    return userInformation() as any;
  }, [userInformation]);
  // Safety check: ensure userOrders is an array
  const ordersArray = Array.isArray(userOrders) ? userOrders : [];


  // Fetch orders when component mounts
  useEffect(() => {
    if (user) {
      dispatch(fetchUserOrders(user.id));
    }
  }, [dispatch]);

  const nextStep = () => {
    if (activeStep < 4) {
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
    safeSetSelectedOrder(null);
    setCondition("");
    setMainReasons([]);
    setDeliveryOption(null);
    setRefundChoice(null);
    dispatch(clearErrors());
    dispatch(setSquareRefundError(null));
  };

  const handleSubmitReturn = async () => {


    let orderToReturn;
    if (selectedOrderFromState) {
      orderToReturn = selectedOrderFromState;
    } else if (selectedOrder) {
      // selectedOrder should be a string (order ID), find the order in userOrders
      orderToReturn = userOrders.find(o => o.id.toString() === selectedOrder.toString());
    }

    if (!orderToReturn || !user?.id || !condition || mainReasons.length === 0 || !deliveryOption || !refundChoice) {
      console.error("Missing required data for return request:", {
        orderToReturn: !!orderToReturn,
        userId: !!user?.id,
        condition: !!condition,
        mainReasons: mainReasons.length,
        deliveryOption: !!deliveryOption,
        refundChoice: !!refundChoice
      });
      return;
    }

    // Check if the order has items
    if (!orderToReturn.items || orderToReturn.items.length === 0) {
      console.error("Order has no items to return:", orderToReturn);
      return;
    }

    // Map refund choice to return type
    const getReturnType = (refundChoice: string): 'REFUND' | 'EXCHANGE' | 'STORE_CREDIT' => {
      switch (refundChoice) {
        case 'store_credit':
          return 'STORE_CREDIT';
        case 'bank_transfer':
        case 'original_payment':
        default:
          return 'REFUND';
      }
    };

    // Create the return request data according to the API schema
    const returnData: CreateReturnRequest = {
      orderId: orderToReturn.id,
      reason: mainReasons.join(", "),
      customerReason: condition,
      returnType: getReturnType(refundChoice),
      returnShippingMethod: deliveryOption,
      condition: condition,
      items: orderToReturn.items.map(item => {
        return {
          orderItemId: item.id,
          variantId: item.variant?.id || undefined,
          quantity: item.quantity,
          reason: mainReasons.join(", "),
          condition: condition,
          requestedAction: getReturnType(refundChoice),
          defectDescription: condition
        };
      })
    };

    try {
      const result = await dispatch(createReturn(returnData)).unwrap();

      // Show success message for return creation
      if (refundChoice !== 'original_payment') {
        toast.success("Return request created successfully!");
      }

      // Check if user selected original payment refund and process Square refund
      if (refundChoice === 'original_payment' && result) {
        try {

          // Import Square refund API
          const { returnApi } = await import("../api/returnRefundApi");

          // Check if eligible for Square refund
          const eligibilityResult = await returnApi.checkSquareRefundEligibility(result.id);

          if (eligibilityResult.success && eligibilityResult.data.eligible) {
            // Use the available amount instead of order total to avoid exceeding limit
            const availableAmount = eligibilityResult.data.amount || eligibilityResult.data.details?.availableForRefund;
            const requestedAmount = orderToReturn.totalAmount || 0;



            // Process Square refund with the available amount (don't pass specific amount)
            const squareRefundResult = await returnApi.processSquareRefund(
              result.id,
              undefined, // Let the backend use the available amount
              `Return request #${result.id}: ${mainReasons.join(", ")}`
            );

            if (squareRefundResult.success) {
              toast.success("Return created and refund processed successfully!");
              // Success modal will show with refund confirmation
            } else {
              console.warn("Square refund failed:", squareRefundResult.message || 'Unknown error');
              toast.warning(`Return created successfully, but refund processing failed: ${squareRefundResult.message || 'Unknown error'}`);
              // Return was created but refund failed - this will be handled by admin
              throw new Error(squareRefundResult.message || 'Square refund processing failed');
            }
          } else {
            console.warn("Order not eligible for Square refund:", eligibilityResult.data?.reason);
            toast.info("Return created successfully. Refund will be processed manually by our team.");
            // Return was created but automatic refund is not possible
            throw new Error(eligibilityResult.data?.reason || 'Order not eligible for Square refund');
          }
        } catch (refundError: any) {
          console.error("Error processing Square refund:", refundError);

          // Extract meaningful error message
          let errorMessage = 'Square refund processing failed';

          if (refundError.squareError) {
            errorMessage = refundError.message;
            if (refundError.isAmountError && refundError.availableAmount) {
              errorMessage += ` Available for refund: $${refundError.availableAmount}`;
            }
          } else if (refundError.response?.data?.msg) {
            errorMessage = refundError.response.data.msg;
          } else if (refundError.message) {
            errorMessage = refundError.message;
          }

          // Set the error in Redux state so it can be displayed in UI
          dispatch(setSquareRefundError(errorMessage));

          // Show toast notification instead of alert for better UX
          toast.warning(`Return request created successfully!\n\nHowever, automatic refund failed: ${errorMessage}\n\nYour return request has been submitted and will be processed by our team.`, {
            autoClose: 8000, // Show longer for important message
            hideProgressBar: false,
          });
        }
      }

      setShowSuccessModal(true); // Show success modal regardless of refund processing
    } catch (error) {
      console.error("Failed to create return request:", error);
      // The error will be shown in the UI via returnError state
    }
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <OrderSelection
            selectedOrder={selectedOrder}
            setSelectedOrder={safeSetSelectedOrder}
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
            selectedOrderId={selectedOrder}
            onNext={nextStep}
            onPrev={prevStep}
          />
        );
      case 3:
        return (
          <RefundChoice
            selectedOption={refundChoice}
            setSelectedOption={setRefundChoice}
            onNext={handleSubmitReturn}
            onPrev={prevStep}
          />
        );
      case 4:
        return <ReturnConfirmation onBackToStart={resetForm} />;
      default:
        return null;
    }
  };

  return (
    <div className="custom-container py-5">
      <h2 className="heading-return mb-4 text-start fw-bold mx-5">
        Product Return Form
      </h2>
      <div>
        <ReturnStepsIndicator activeStep={activeStep} />
        {returnError && (
          <div className="alert alert-danger mb-4">
            {returnError}
          </div>
        )}
        {squareRefundError && (
          <div className="alert alert-warning mb-4">
            <div className="d-flex justify-content-between align-items-start">
              <div style={{ color: '#000' }}>
                <strong>Refund Processing Note:</strong> {squareRefundError}
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => dispatch(setSquareRefundError(null))}
              ></button>
            </div>
          </div>
        )}
        {submitting && <CustomLoader />}
        {renderStep()}
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="success-popup-overlay" onClick={handleCloseSuccessModal}>
          <div className="success-popup-modal" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="success-icon-container">
              <div className="success-icon">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="30" cy="30" r="30" fill="var(--color-accent)" fillOpacity="0.1" />
                  <circle cx="30" cy="30" r="20" fill="var(--color-accent)" />
                  <path d="M22 30l6 6 10-12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <h2 className="success-title">Return Request Submitted!</h2>
            <p className="success-subtitle">Your return request has been successfully registered</p>

            {/* Content */}
            <div className="modal-content-custom">
              <div className="text-center">
                <div className="mb-4">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="24" cy="24" r="24" fill="var(--color-accent)" fillOpacity="0.1" />
                    <path d="M12 22h24v18H12V22z" stroke="var(--color-accent)" strokeWidth="2" strokeLinejoin="round" />
                    <path d="M16 22V16a8 8 0 1 1 16 0v6" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="section-title">What happens next?</h3>
                <div className="text-start mb-4">
                  <ul className="list-unstyled">
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      We'll review your return request within 24 hours
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      You'll receive an email with return instructions
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Track your return status in your profile
                    </li>
                  </ul>
                </div>
                <div className="d-flex gap-3 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={() => {
                      setShowSuccessModal(false);
                      resetForm();
                    }}
                  >
                    New Return
                  </button>
                  <button
                    type="button"
                    className="continue-shopping-btn"
                    onClick={() => {
                      setShowSuccessModal(false);
                      window.location.href = '/profile';
                    }}
                  >
                    <i className="bi bi-person me-2"></i>
                    View Profile
                  </button>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button
              type="button"
              className="btn-close position-absolute top-0 end-0 m-3"
              onClick={handleCloseSuccessModal}
              aria-label="Close"
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.5rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReturnTabs;
