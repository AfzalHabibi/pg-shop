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

interface ShippingFormData {
  firstName: string
  lastName: string
  email: string
  contactNumber: string
  Country: string
  state: string
  city: string
  address: string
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
  const [activeStep, setActiveStep] = useState<"cart" | "shipping" | "payment">("cart")
  const [buttonText, setButtonText] = useState("Add Shipping Address")
  const [shippingData, setShippingData] = useState<ShippingFormData | null>(null)
  const [showPopup, setShowPopup] = useState(false)
  // Shippo shipment integration state
  const [shippingRates, setShippingRates] = useState<any[]>([])
  const [selectedShippingRate, setSelectedShippingRate] = useState<any>(null)
  const [shipmentId, setShipmentId] = useState<string>("")
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "card">("card")
  const [currentOrderId, setCurrentOrderId] = useState<string>("")
  const [selectedCountry, setSelectedCountry] = useState<string>("")
  const [availableStates, setAvailableStates] = useState<string[]>([])

  const cartItems = useSelector((state: RootState) => state.cart.items)
  const { isProcessing: isPaymentProcessing, error: paymentError } = useSelector((state: RootState) => state.payment)
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { userInformation } = useAuth()

  const deliveryCharges = 1000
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
      address: defaultAddress?.addressLine1 || "",
      zipCode: defaultAddress?.postalCode || "",
    },
  })

  const watchedCountry = watch("Country")

  // Redirect to "/" if the cart is empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate("/")
    }
  }, [cartItems, navigate])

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
        address: defaultAddress?.addressLine1 || "",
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
              data.Country && data.state && data.city && data.address && data.zipCode)
  }

  const saveShippingData = (data: ShippingFormData) => {
    setShippingData(data)
  }

  // Fetch shipping rates from backend (Shippo integration)
  const fetchShippingRates = async (address: ShippingFormData) => {
    try {
      const payload = {
        toAddress: {
          name: `${address.firstName} ${address.lastName}`,
          email: address.email,
          phone: address.contactNumber,
          addressLine1: address.address,
          city: address.city,
          state: address.state,
          country: address.Country,
          postalCode: address.zipCode,
        },
        items: cartItems.map((item) => ({
          variantId: item.variantId || item.id,
          quantity: item.quantity,
        })),
      }
      const res = await api.post("/shipping/shipments", payload)
      if (res.data.success && res.data.data) {
        setShippingRates(res.data.data.rates || [])
        setShipmentId(res.data.data.shipmentId || "")
        setSelectedShippingRate(null)
      } else {
        setShippingRates([])
        setShipmentId("")
        setSelectedShippingRate(null)
        alert("No shipping rates found for this address.")
      }
    } catch (err) {
      setShippingRates([])
      setShipmentId("")
      setSelectedShippingRate(null)
      alert("Failed to fetch shipping rates.")
    }
  }

  const onShippingSubmit = async (data: ShippingFormData) => {
    if (validateShippingForm(data)) {
      saveShippingData(data)
      // Fetch shipping rates from backend
      await fetchShippingRates(data)
      setActiveStep("shipping")
      setButtonText("Select Shipping Option")
    }
  }

  const createOrderInDatabase = async (paymentReference?: string) => {
    if (!shippingData) {
      throw new Error("Shipping data is required")
    }
    if (!selectedShippingRate || !shipmentId) {
      throw new Error("Shipping option must be selected")
    }
    const orderData = {
      userId: user?.id,
      items: cartItems.map((item) => ({
        variantId: item.variantId || item.id,
        quantity: item.quantity,
        price: item.price,
        discount: item.discount || 0,
      })),
      shippingAmount: selectedShippingRate.amount,
      discountAmount: 0,
      status: paymentReference ? "PENDING" : "PENDING",
      paymentReference: paymentReference || "",
      shippingInfo: {
        firstName: shippingData.firstName,
        lastName: shippingData.lastName,
        email: shippingData.email,
        phoneNumber: shippingData.contactNumber,
        addressLine1: shippingData.address,
        city: shippingData.city,
        state: shippingData.state,
        country: shippingData.Country,
        postalCode: shippingData.zipCode,
      },
      shipmentId,
      shippingRateId: selectedShippingRate.id,
      shippingCarrier: selectedShippingRate.carrier,
      shippingService: selectedShippingRate.servicelevel,
    }
    const response = await dispatch(createOrder(orderData)).unwrap()
    return response
  }

  const onPlaceOrderBank = async (paymentForm: HTMLFormElement) => {
    if (!shippingData) {
      alert("Please complete the shipping information.")
      setActiveStep("shipping")
      setButtonText("Proceed to Pay")
      return
    }

    if (!currentOrderId) {
      alert("Order not found. Please go back to shipping and try again.")
      setActiveStep("shipping")
      return
    }

    if (!paymentForm.checkValidity()) {
      paymentForm.reportValidity()
      return
    }

    const paymentData = new FormData(paymentForm)

    try {
      // Update the existing order with payment reference instead of creating new one
      const updateData = {
        paymentReference: paymentData.get("referenceNumber") as string,
        status: "PENDING"
      }

      // You might need to create an updateOrder action in your Redux slice
      // For now, we'll use the existing order ID

      // Upload payment image if provided
      const paymentImage = paymentData.get("paymentImage") as File
      if (paymentImage) {
        const imageFormData = new FormData()
        imageFormData.append("file", paymentImage)
        await api.post(`/media/upload?type=order&sub_type=${currentOrderId}`, imageFormData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
      }

      setShowPopup(true)
      setActiveStep("cart")
      setButtonText("Add Shipping Address")
      setShippingData(null)
      setCurrentOrderId("")
    } catch (error) {
      console.error("Order update failed:", error)
      alert(`Failed to update order: ${error}`)
    }
  }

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
                <div className="col-md-8">
                  <label htmlFor="address" className="form-label">
                    Address
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="address"
                    {...register("address", { required: "Address is required" })}
                    placeholder="ADDRESS"
                  />
                  {errors.address && (
                    <div className="text-danger small">{errors.address.message}</div>
                  )}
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
              <div className="text-end">
                <button type="submit" className="btn-primary px-4 py-2 mt-2">
                  Get Shipping Rates
                </button>
              </div>
            </form>
            {/* Shipping Rate Selection */}
            {shippingRates.length > 0 && (
              <div className="mt-4">
                <h5>Select a Shipping Option</h5>
                <div className="list-group">
                  {shippingRates.map((rate) => (
                    <label key={rate.id} className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${selectedShippingRate && selectedShippingRate.id === rate.id ? 'active' : ''}`} style={{ cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="shippingRate"
                        value={rate.id}
                        checked={selectedShippingRate && selectedShippingRate.id === rate.id}
                        onChange={() => setSelectedShippingRate(rate)}
                        className="form-check-input me-2"
                      />
                      <div className="flex-grow-1">
                        <div><strong>{rate.carrier}</strong> - {rate.servicelevel}</div>
                        <div className="small text-muted">Est. {rate.estimated_days ? `${rate.estimated_days} days` : 'N/A'}</div>
                      </div>
                      <div className="ms-3">
                        <span className="badge bg-primary">${rate.amount?.toFixed(2)}</span>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="text-end mt-3">
                  <button
                    className="btn-primary px-4 py-2"
                    disabled={!selectedShippingRate}
                    onClick={async () => {
                      // After selecting shipping, create order and move to payment
                      try {
                        const response = await createOrderInDatabase("")
                        setCurrentOrderId(response.id)
                        setActiveStep("payment")
                        setButtonText("Place Order")
                      } catch (error) {
                        alert(`Failed to create order: ${error}`)
                      }
                    }}
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}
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
                        addressLine1: shippingData.address,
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
            setActiveStep={setActiveStep}
            setButtonText={setButtonText}
            onPlaceOrder={async () => {
              if (activeStep === "shipping") {
                // When "Proceed to Pay" is clicked, validate and save shipping data first
                const formElement = document.getElementById("shipping-address-form") as HTMLFormElement
                if (formElement) {
                  const submitEvent = new Event('submit', { bubbles: true, cancelable: true })
                  formElement.dispatchEvent(submitEvent)
                }
              } else if (activeStep === "payment") {
                if (paymentMethod === "bank") {
                  const paymentForm = document.getElementById("bank-transfer-form") as HTMLFormElement
                  await onPlaceOrderBank(paymentForm)
                } else {
                  // For card payment, order is already created, just prompt to use Square form
                  alert("Please complete payment using the card form above.")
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

