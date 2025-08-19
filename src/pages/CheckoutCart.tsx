"use client"
import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../redux/store"
import { createOrder } from "../redux/slices/orderSlice"
import { clearPaymentError, resetPaymentState } from "../redux/slices/paymentSlice"
import CheckoutNav from "../components/CheckoutNav"
import OrderSummary from "../components/OrderSummary"
import Cart from "../components/Cart"
import SquarePaymentForm from "../components/SquarePaymentForm"
import { clearCart } from "../redux/slices/cartSlice"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useForm } from "react-hook-form"
import api from "../api/axiosInstance"
import "../styles/check-out.css"
import CustomLoader from "../components/ui/CustomLoader"
import { Col, Row } from "react-bootstrap"

interface ShippingFormData {
  firstName: string
  lastName: string
  email: string
  contactNumber: string
  Country: string
  state: string
  city: string
  addressLine1: string
  addressLine2?: string
  zipCode: string
}

// Country and State data
const COUNTRIES_DATA = {
  "USA": {
    name: "United States",
    states: [
      "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", 
      "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", 
      "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", 
      "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", 
      "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", 
      "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", 
      "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", 
      "Wisconsin", "Wyoming"
    ]
  },
  "PAK": {
    name: "Pakistan",
    states: [
      "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Gilgit-Baltistan", 
      "Azad Jammu and Kashmir", "Islamabad Capital Territory"
    ]
  },
  "CAN": {
    name: "Canada",
    states: [
      "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", 
      "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", 
      "Quebec", "Saskatchewan", "Yukon"
    ]
  },
  "GBR": {
    name: "United Kingdom",
    states: [
      "England", "Scotland", "Wales", "Northern Ireland"
    ]
  },
  "AUS": {
    name: "Australia",
    states: [
      "New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", 
      "Tasmania", "Australian Capital Territory", "Northern Territory"
    ]
  }
};

const CheckoutCart: React.FC = () => {
  // State persistence helpers
  const getInitialStep = () => localStorage.getItem("checkoutActiveStep") || "cart";
  const getInitialShipping = () => {
    try {
      const data = localStorage.getItem("checkoutShippingData");
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  };
  const [activeStep, setActiveStep] = useState<"cart" | "shipping" | "delivery" | "payment">(getInitialStep() as any)
  const [buttonText, setButtonText] = useState("Add Shipping Address")
  const [shippingData, setShippingData] = useState<ShippingFormData | null>(getInitialShipping())
  const [showPopup, setShowPopup] = useState(false)
  // Shippo shipment integration state
  const [shippingRates, setShippingRates] = useState<any[]>([])
  const [selectedShippingRate, setSelectedShippingRate] = useState<any>(null)
  const [shipmentId, setShipmentId] = useState<string>("")
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "card">("card")
  const [currentOrderId, setCurrentOrderId] = useState<string>("")
  const [selectedCountry, setSelectedCountry] = useState<string>("")
  const [availableStates, setAvailableStates] = useState<string[]>([])
  const [deliveryCharges, setDeliveryCharges] = useState<number>(0);
  // Delivery options UI (static for now, can be dynamic)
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
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const cartItems = useSelector((state: RootState) => state.cart.items)
  const { isProcessing: isPaymentProcessing, error: paymentError } = useSelector((state: RootState) => state.payment)
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { userInformation } = useAuth()

  const subTotal = cartItems.reduce((total, item) => total + (item.price - (item.discount || 0)) * item.quantity, 0)
  const taxAmount = subTotal * 0.15
  const total = subTotal + taxAmount + deliveryCharges

  // Memoize user object to prevent infinite loops
  const user = useMemo(() => {
    return userInformation() as any
  }, [userInformation])

  // Get default address from user's addresses
  const defaultAddress = useMemo(() => {
    if (user?.addresses && Array.isArray(user.addresses)) {
      return user.addresses.find((addr: any) => addr.isDefault) || user.addresses[0] || {}
    }
    return {}
  }, [user?.addresses])

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ShippingFormData>({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      contactNumber: user?.phoneNumber || "",
      Country: defaultAddress?.country || "USA",
      state: defaultAddress?.state || "",
      city: defaultAddress?.city || "",
      addressLine1: defaultAddress?.addressLine1 || "",
      addressLine2: defaultAddress?.addressLine2 || "",
      zipCode: defaultAddress?.postalCode || "",
    },
  })

  const watchedCountry = watch("Country")

  // If cart is empty, stay on page and show message
  useEffect(() => {
    if (cartItems.length === 0) {
      // Optionally show a message instead of redirect
      // setActiveStep("cart");
    }
  }, [cartItems])

  // Clear payment errors when component mounts
  useEffect(() => {
    dispatch(clearPaymentError())
    return () => {
      dispatch(resetPaymentState())
    }
  }, [dispatch])

  // Handle country change and update available states
  useEffect(() => {
    if (watchedCountry && COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA]) {
      const countryData = COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA]
      setAvailableStates(countryData.states)
      setSelectedCountry(watchedCountry)
      // Reset state when country changes
      setValue("state", "")
    } else {
      setAvailableStates([])
      setSelectedCountry("")
    }
  }, [watchedCountry, setValue])

  // Reset form when user data changes
  useEffect(() => {
    if (user) {
      const userCountry = defaultAddress?.country || "USA"
      const userState = defaultAddress?.state || ""
      
      reset({
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        email: user?.email || "",
        contactNumber: user?.phoneNumber || "",
        Country: userCountry,
        state: userState,
        city: defaultAddress?.city || "",
        addressLine1: defaultAddress?.addressLine1 || "",
        addressLine2: defaultAddress?.addressLine2 || "",
        zipCode: defaultAddress?.postalCode || "",
      })

      // Set initial country and states
      if (userCountry && COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA]) {
        const countryData = COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA]
        setAvailableStates(countryData.states)
        setSelectedCountry(userCountry)
      }
    }
  }, [user?.id, defaultAddress, reset])

  const validateShippingForm = (data: ShippingFormData): boolean => {
    return !!(data.firstName && data.lastName && data.email && data.contactNumber && 
              data.Country && data.state && data.city && data.addressLine1 && data.zipCode)
  }

  const saveShippingData = (data: ShippingFormData) => {
    setShippingData(data);
    localStorage.setItem("checkoutShippingData", JSON.stringify(data));
  }

  // Fetch shipping rates for delivery step
  const fetchShippingRates = async (optionValue: string) => {
    if (!shippingData) return;
    try {
      const payload = {
        fromAddressId: 11,
        toAddress: {
          name: `${shippingData.firstName} ${shippingData.lastName}`,
          street1: shippingData.addressLine1,
          street2: shippingData.addressLine2 || "",
          city: shippingData.city,
          state: shippingData.state,
          zip: shippingData.zipCode,
          country: shippingData.Country,
          phone: shippingData.contactNumber,
          email: shippingData.email,
          company: "",
          isDefault: true
        },
        items: cartItems.map((item) => ({
          variantId: item.variantId || item.id,
          quantity: item.quantity,
        })),
      };
      const res = await api.post("/shipping/rates/checkout", payload);
      if (res.data && Array.isArray(res.data.rates)) {
        setShippingRates(res.data.rates);
        // Pick the rate matching the option, fallback to first
        const found = res.data.rates.find((r: any) => r.serviceLevel === optionValue) || res.data.rates[0];
        setSelectedShippingRate(found);
        setDeliveryCharges(found ? Number(found.amount) : 0);
      } else {
        setShippingRates([]);
        setSelectedShippingRate(null);
        setDeliveryCharges(0);
        alert("No shipping rates found for this address.");
      }
    } catch (err: any) {
      setShippingRates([]);
      setSelectedShippingRate(null);
      setDeliveryCharges(0);
      alert(err?.response?.data?.message || "Failed to fetch shipping rates.");
    }
  };

  const onShippingSubmit = async (data: ShippingFormData) => {
    if (validateShippingForm(data)) {
      saveShippingData(data);
      setActiveStep("delivery");
      localStorage.setItem("checkoutActiveStep", "delivery");
    }
  };

  const onSquarePaymentSuccess = async (paymentResult: any) => {
    try {
      if (!currentOrderId) {
        throw new Error("Order ID not found")
      }

      // Update the existing order with Square payment reference instead of creating new one
      const updateData = {
        paymentReference: paymentResult.payment.squarePaymentId,
        status: "PAID"
      }

      setShowPopup(true)
      setActiveStep("cart")
      setButtonText("Add Shipping Address")
      setShippingData(null)
      // Keep currentOrderId for the popup display
    } catch (error) {
      console.error("Order update after payment failed:", error)
      alert(`Payment successful but order update failed: ${error}`)
    }
  }

  const onSquarePaymentError = (error: string) => {
    console.error("❌ Square payment failed:", error)
    alert(`Payment failed: ${error}`)
  }

  const closePopup = () => {
    setShowPopup(false)
    dispatch(clearCart())
    dispatch(resetPaymentState())
    setCurrentOrderId("")
    navigate("/")
  }

  const getCurrentDate = () => {
    const now = new Date()
    return now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const renderActiveTabContent = () => {
    switch (activeStep) {
      case "cart":
        return (
          <div id="cart-detail" className="col-lg-8">
            <Cart showGoToShopping={false} />
          </div>
        )
      case "shipping":
        return (
          <div className="col-lg-8">
            {/* Shipping Address Form */}
            <form
              id="shipping-address-form"
              onSubmit={handleSubmit(onShippingSubmit)}
            >
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="firstName" className="form-label">
                    First Name
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="firstName"
                    {...register("firstName", { required: "First name is required" })}
                    placeholder="FIRST NAME"
                  />
                  {errors.firstName && (
                    <div className="text-danger small">{errors.firstName.message}</div>
                  )}
                </div>
                <div className="col-md-6">
                  <label htmlFor="lastName" className="form-label">
                    Last Name
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="lastName"
                    {...register("lastName", { required: "Last name is required" })}
                    placeholder="LAST NAME"
                  />
                  {errors.lastName && (
                    <div className="text-danger small">{errors.lastName.message}</div>
                  )}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="email" className="form-label">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="custom-form-control"
                    id="email"
                    {...register("email", { 
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email address"
                      }
                    })}
                    placeholder="EMAIL ADDRESS"
                  />
                  {errors.email && (
                    <div className="text-danger small">{errors.email.message}</div>
                  )}
                </div>
                <div className="col-md-6">
                  <label htmlFor="contactNumber" className="form-label">
                    Contact Number
                  </label>
                  <input
                    type="tel"
                    className="custom-form-control"
                    id="contactNumber"
                    {...register("contactNumber", { required: "Contact number is required" })}
                    placeholder="CONTACT NUMBER"
                  />
                  {errors.contactNumber && (
                    <div className="text-danger small">{errors.contactNumber.message}</div>
                  )}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label htmlFor="Country" className="form-label">
                    Country/Region
                  </label>
                  <select
                    className="custom-form-select"
                    id="Country"
                    {...register("Country", { required: "Country is required" })}
                  >
                    <option value="">Select Country</option>
                    {Object.entries(COUNTRIES_DATA).map(([code, country]) => (
                      <option key={code} value={code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  {errors.Country && (
                    <div className="text-danger small">{errors.Country.message}</div>
                  )}
                </div>
                <div className="col-md-4">
                  <label htmlFor="state" className="form-label">
                    State/Province
                  </label>
                  <select
                    className="custom-form-select"
                    id="state"
                    {...register("state", { required: "State is required" })}
                    disabled={!selectedCountry}
                  >
                    <option value="">Select State/Province</option>
                    {availableStates.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <div className="text-danger small">{errors.state.message}</div>
                  )}
                </div>
                <div className="col-md-4">
                  <label htmlFor="city" className="form-label">
                    City
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="city"
                    {...register("city", { required: "City is required" })}
                    placeholder="CITY"
                  />
                  {errors.city && (
                    <div className="text-danger small">{errors.city.message}</div>
                  )}
                </div>
              </div>
                <div className="row mb-3">
                  <div className="col-md-4">
                  <label htmlFor="addressLine1" className="form-label">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="addressLine1"
                    {...register("addressLine1", { required: "Address Line 1 is required" })}
                    placeholder="ADDRESS LINE 1"
                  />
                  {errors.addressLine1 && (
                    <div className="text-danger small">{errors.addressLine1.message}</div>
                  )}
                </div>
                <div className="col-md-4">
                  <label htmlFor="addressLine2" className="form-label">
                    Address Line 2 (Optional)
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="addressLine2"
                    {...register("addressLine2")}
                    placeholder="ADDRESS LINE 2 (APT, SUITE, ETC.)"
                  />
                </div>
                <div className="col-md-4">
                  <label htmlFor="zipCode" className="form-label">
                    Zip/Postal Code
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="zipCode"
                    {...register("zipCode", { required: "Postal code is required" })}
                    placeholder="ZIP/POSTAL CODE"
                  />
                  {errors.zipCode && (
                    <div className="text-danger small">{errors.zipCode.message}</div>
                  )}
                </div>
                </div>
                
            </form>
          </div>
        )
      case "delivery":
        return (
          <div className="col-lg-8">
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
          </div>
        )
      case "payment":
        return (
          <div className="col-lg-8">
            <ul className="nav nav-tabs mb-4" id="paymentTabs" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link tab-link ${paymentMethod === "bank" ? "active" : ""}`}
                  id="bank-tab"
                  type="button"
                  role="tab"
                  aria-controls="bank-transfer"
                  aria-selected={paymentMethod === "bank"}
                  onClick={() => setPaymentMethod("bank")}
                >
                  Bank Transfer
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link tab-link ${paymentMethod === "card" ? "active" : ""}`}
                  id="card-tab"
                  type="button"
                  role="tab"
                  aria-controls="card-payment"
                  aria-selected={paymentMethod === "card"}
                  onClick={() => setPaymentMethod("card")}
                >
                  Card Payment
                </button>
              </li>
            </ul>
            <div className="tab-content" id="paymentTabsContent">
              {paymentMethod === "bank" && (
                <div
                  className="tab-pane fade show active"
                  id="bank-transfer"
                  role="tabpanel"
                  aria-labelledby="bank-tab"
                >
                  <form id="bank-transfer-form">
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label htmlFor="referenceNumber" className="form-label">
                          Reference Number
                        </label>
                        <input
                          type="text"
                          className="custom-form-control"
                          id="referenceNumber"
                          name="referenceNumber"
                          placeholder="Reference Number"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="paymentImage" className="form-label">
                          Upload Payment Image
                        </label>
                        <input
                          type="file"
                          className="custom-form-control"
                          id="paymentImage"
                          name="paymentImage"
                          accept="image/*"
                        />
                      </div>
                    </div>
                  </form>
                </div>
              )}
              {paymentMethod === "card" && shippingData && (
                <div className="tab-pane fade show active" id="card-payment" role="tabpanel" aria-labelledby="card-tab">
                  {/* Create order first, then render SquarePaymentForm with correct orderId */}
                  {currentOrderId ? (
                    <SquarePaymentForm
                      amount={total}
                      orderId={currentOrderId}
                      userId={user?.id?.toString()}
                      billingAddress={{
                        email: shippingData.email,
                        firstName: shippingData.firstName,
                        lastName: shippingData.lastName,
                        addressLine1: shippingData.addressLine1,
                        addressLine2: shippingData.addressLine2 || "",
                        city: shippingData.city,
                        state: shippingData.state,
                        postalCode: shippingData.zipCode,
                        country: shippingData.Country,
                      }}
                      items={cartItems.map((item) => ({
                        name: item.name || "Product",
                        quantity: item.quantity.toString(),
                        basePriceMoney: {
                          amount: Math.round((item.price - (item.discount || 0)) * 100),
                          currency: "USD",
                        },
                      }))}
                      onPaymentSuccess={onSquarePaymentSuccess}
                      onPaymentError={onSquarePaymentError}
                    />
                  ) : (
                    <div className="text-center p-4">
                      <p>Order is being prepared for payment...</p>
                      <CustomLoader />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      default:
        return null
    }
  }

  // Place order for bank transfer (must be inside component for state access)
  const onPlaceOrderBank = async (paymentForm: HTMLFormElement) => {
    if (!shippingData) {
      alert("Please complete the shipping information.");
      setActiveStep("shipping");
      setButtonText("Proceed to Pay");
      return;
    }
    if (!currentOrderId) {
      alert("Order not found. Please go back to shipping and try again.");
      setActiveStep("shipping");
      return;
    }
    if (!paymentForm.checkValidity()) {
      paymentForm.reportValidity();
      return;
    }
    const paymentData = new FormData(paymentForm);
    try {
      // Update the existing order with payment reference instead of creating new one
      const updateData = {
        paymentReference: paymentData.get("referenceNumber") as string,
        status: "PENDING"
      };
      // You might need to create an updateOrder action in your Redux slice
      // For now, we'll use the existing order ID
      // Upload payment image if provided
      const paymentImage = paymentData.get("paymentImage") as File;
      if (paymentImage) {
        const imageFormData = new FormData();
        imageFormData.append("file", paymentImage);
        await api.post(`/media/upload?type=order&sub_type=${currentOrderId}`, imageFormData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }
      setShowPopup(true);
      setActiveStep("cart");
      setButtonText("Add Shipping Address");
      setShippingData(null);
      setCurrentOrderId("");
    } catch (error) {
      console.error("Order update failed:", error);
      alert(`Failed to update order: ${error}`);
    }
  };

  return (
    <div className="container py-100">
      <CheckoutNav
        activeStep={activeStep}
        onTabClick={(step) => {
          if (step === "cart") {
            setActiveStep(step)
            setButtonText("Add Shipping Address")
          } else if (step === "shipping" && cartItems.length > 0) {
            setActiveStep(step)
            setButtonText("Proceed to Pay")
          } else if (step === "payment" && shippingData) {
            setActiveStep(step)
            setButtonText("Place Order")
          } else {
            alert("Please complete the previous steps before proceeding.")
          }
        }}
      />

      <div className="row mt-4">
        {renderActiveTabContent()}
        <div className="col-lg-4">
          <OrderSummary
            subTotal={subTotal}
            deliveryCharges={deliveryCharges}
            buttonText={paymentMethod === "card" && activeStep === "payment" ? "Use Card Above" : buttonText}
            activeStep={activeStep}
            cartItems={cartItems}
            setActiveStep={(step) => {
              setActiveStep(step);
              localStorage.setItem("checkoutActiveStep", step);
            }}
            setButtonText={setButtonText}
            onPlaceOrder={async () => {
              if (activeStep === "shipping") {
                // When "Proceed to Pay" is clicked, validate and save shipping data first
                const formElement = document.getElementById("shipping-address-form") as HTMLFormElement;
                if (formElement) {
                  const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                  formElement.dispatchEvent(submitEvent);
                }
              } else if (activeStep === "delivery") {
                if (!selectedShippingRate) {
                  alert("Please select a delivery option.");
                  return;
                }
                setActiveStep("payment");
                localStorage.setItem("checkoutActiveStep", "payment");
              } else if (activeStep === "payment") {
                if (paymentMethod === "bank") {
                  const paymentForm = document.getElementById("bank-transfer-form") as HTMLFormElement;
                  await onPlaceOrderBank(paymentForm);
                } else {
                  alert("Please complete payment using the card form above.");
                }
              }
            }}
            isProcessing={isPaymentProcessing}
          />
        </div>
      </div>

      {/* Professional Success Popup */}
      {showPopup && (
        <div className="success-popup-overlay" onClick={closePopup}>
          <div className="success-popup-modal" onClick={(e) => e.stopPropagation()}>
            {/* Success Icon */}
            <div className="success-icon-container">
              <div className="success-checkmark">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="30" cy="30" r="30" fill="var(--lightGreenColor)" fillOpacity="0.2"/>
                  <circle cx="30" cy="30" r="20" fill="var(--greenColor)"/>
                  <path d="M22 30L27 35L38 24" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            {/* Success Title */}
            <h2 className="success-title">Payment Successful!</h2>
            <p className="success-subtitle">Thank you for your purchase. Your order has been confirmed.</p>

            {/* Content Grid */}
            <div className="success-content-grid">
              {/* Order Details */}
              <div className="order-details-section">
                <h3 className="section-title">Order Details</h3>
                <div className="order-info">
                  <div className="order-info-item">
                    <span className="info-label">Order ID:</span>
                    <span className="info-value">{currentOrderId || 'N/A'}</span>
                  </div>
                  <div className="order-info-item">
                    <span className="info-label">Date:</span>
                    <span className="info-value">{getCurrentDate()}</span>
                  </div>
                  <div className="order-info-item">
                    <span className="info-label">Total Amount:</span>
                    <span className="info-value">USD {total.toFixed(2)}</span>
                  </div>
                  <div className="order-info-item">
                    <span className="info-label">Items:</span>
                    <span className="info-value">{cartItems.length}</span>
                  </div>
                </div>

                {/* Order Status */}
                <div className="order-status-section">
                  <h4 className="status-title">Order Status</h4>
                  <div className="status-badge">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="8" cy="8" r="8" fill="var(--greenColor)"/>
                      <path d="M5 8L7 10L11 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>PROCESSING</span>
                  </div>
                </div>
              </div>

              {/* What's Next */}
              <div className="whats-next-section">
                <h3 className="section-title">What's Next?</h3>
                <div className="next-steps">
                  <div className="next-step-item">
                    <div className="step-icon email-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3.33333 3.33334H16.6667C17.5833 3.33334 18.3333 4.08334 18.3333 5.00001V15C18.3333 15.9167 17.5833 16.6667 16.6667 16.6667H3.33333C2.41667 16.6667 1.66667 15.9167 1.66667 15V5.00001C1.66667 4.08334 2.41667 3.33334 3.33333 3.33334Z" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M18.3333 5L10 10.8333L1.66667 5" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="step-content">
                      <p>You will receive an email confirmation shortly.</p>
                    </div>
                  </div>

                  <div className="next-step-item">
                    <div className="step-icon shipping-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1.66667 10H13.3333L10.8333 7.5" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M1.66667 10L4.16667 12.5" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M15 3.33334V16.6667" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M18.3333 13.3333V6.66668" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="step-content">
                      <p>Your order will be processed and shipped soon.</p>
                    </div>
                  </div>

                  <div className="next-step-item">
                    <div className="step-icon tracking-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 18.3333C14.6024 18.3333 18.3333 14.6024 18.3333 10C18.3333 5.39763 14.6024 1.66667 10 1.66667C5.39763 1.66667 1.66667 5.39763 1.66667 10C1.66667 14.6024 5.39763 18.3333 10 18.3333Z" stroke="var(--greenColor)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12.5 7.5L8.33333 11.6667L6.66667 10" stroke="var(--greenColor)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="step-content">
                      <p>You can track your order status in your account.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Continue Shopping Button */}
            <button className="continue-shopping-btn" onClick={closePopup}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default CheckoutCart