"use client"
import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../redux/store"
import { clearPaymentError, resetPaymentState } from "../redux/slices/paymentSlice"
import { removeCoupon } from "../redux/slices/couponSlice"
import { 
  setCurrentStep, 
  setShippingData, 
  setSelectedDeliveryOption,
  fetchShippingRates,
  createOrder,
  createShipment,
  createShippingAddress,
  resetCheckout,
  initializeFromStorage,
  setError,
  clearError,
  setPaymentMethod,
  setIsSubmitting,
  setEmailSent,
  type CheckoutStep,
  type ShippingFormData
} from "../redux/slices/checkoutSlice"
import CheckoutNav from "../components/CheckoutNav"
import OrderSummary from "../components/OrderSummary"
import Cart from "../components/Cart"
import SquarePaymentForm from "../components/SquarePaymentForm"
import CouponComponent from "../components/CouponComponent"
import CheckoutFlowManager from "../components/CheckoutFlowManager"
import CheckoutSuccessPopup from "../components/CheckoutSuccessPopup"
import { clearCart } from "../redux/slices/cartSlice"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useForm } from "react-hook-form"
import api from "../api/axiosInstance"
import "../styles/check-out.css"
import CustomLoader from "../components/ui/CustomLoader"
import { Col, Row } from "react-bootstrap"
import { toast } from "react-toastify"

// Country and State data
const COUNTRIES_DATA = {
  USA: {
    name: "United States",
    states: [
      "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", 
      "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", 
      "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", 
      "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", 
      "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", 
      "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", 
      "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
    ],
  },
  PAK: {
    name: "Pakistan",
    states: [
      "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Gilgit-Baltistan", 
      "Azad Jammu and Kashmir", "Islamabad Capital Territory",
    ],
  },
  CAN: {
    name: "Canada",
    states: [
      "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", 
      "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", 
      "Quebec", "Saskatchewan", "Yukon",
    ],
  },
  GBR: {
    name: "United Kingdom",
    states: ["England", "Scotland", "Wales", "Northern Ireland"],
  },
  AUS: {
    name: "Australia",
    states: [
      "New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", 
      "Tasmania", "Australian Capital Territory", "Northern Territory",
    ],
  },
}

const CheckoutCart: React.FC = () => {
  // Set page title
  useEffect(() => {
    document.title = "Checkout | Parisian Gypsy";
  }, []);

  // Redux state
  const cartItems = useSelector((state: RootState) => state.cart.items)
  const { isProcessing: isPaymentProcessing } = useSelector((state: RootState) => state.payment)
  const { validatedCoupon, discountAmount, freeShipping, couponCode } = useSelector((state: RootState) => state.coupon)
  const checkout = useSelector((state: RootState) => state.checkout)
  
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { userInformation, updateUser } = useAuth()

  // Local UI state
  const [showPopup, setShowPopup] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState<string>("")
  const [availableStates, setAvailableStates] = useState<string[]>([])

  // Helper functions
  const getButtonText = (step: CheckoutStep): string => {
    switch (step) {
      case "cart": return "Continue to Shipping"
      case "shipping": return "Continue to Delivery"
      case "delivery": return "Continue to Payment"
      case "payment": return checkout.paymentMethod === "card" ? "Use Card Above" : "Place Order"
      default: return "Continue"
    }
  }

  // Calculate totals
  const subTotal = cartItems.reduce((total, item) => total + (item.price - (item.discount || 0)) * item.quantity, 0)
  const taxAmount = subTotal * 0.15
  
  // Use Redux state for discount/shipping
  const actualDeliveryCharges = freeShipping ? 0 : checkout.deliveryCharges
  const discountedSubTotal = subTotal - discountAmount
  const total = Math.max(0, discountedSubTotal + taxAmount + actualDeliveryCharges)

  const user = useMemo(() => userInformation() as any, [userInformation])

  const defaultAddress = useMemo(() => {
    if (user?.addresses && Array.isArray(user.addresses)) {
      return user.addresses.find((addr: any) => addr.isDefault) || user.addresses[0] || {}
    }
    return {}
  }, [user?.addresses])

  // Form setup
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
      dateOfBirth: user?.dateOfBirth || "",
      timezone: user?.timezone || "",
      language: user?.language || "en",
    },
  })

  const watchedCountry = watch("Country")

  // Initialize checkout state from localStorage
  useEffect(() => {
    dispatch(initializeFromStorage())
  }, [dispatch])

  // Clear payment errors on mount
  useEffect(() => {
    dispatch(clearPaymentError())
    return () => {
      dispatch(resetPaymentState())
    }
  }, [dispatch])

  // Handle country selection
  useEffect(() => {
    if (watchedCountry && COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA]) {
      const countryData = COUNTRIES_DATA[watchedCountry as keyof typeof COUNTRIES_DATA]
      setAvailableStates(countryData.states)
      setSelectedCountry(watchedCountry)
      setValue("state", "")
    } else {
      setAvailableStates([])
      setSelectedCountry("")
    }
  }, [watchedCountry, setValue])

  // Initialize form with user data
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
        dateOfBirth: user?.dateOfBirth || "",
        timezone: user?.timezone || "",
        language: user?.language || "en",
      })
      if (userCountry && COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA]) {
        setAvailableStates(COUNTRIES_DATA[userCountry as keyof typeof COUNTRIES_DATA].states)
        setSelectedCountry(userCountry)
      }
    }
  }, [user, defaultAddress, reset])

  // Auto-fetch shipping rates when needed
  useEffect(() => {
    console.log("🚚 Checking if need to fetch shipping rates:", {
      currentStep: checkout.currentStep,
      ratesLength: checkout.shippingRates.length,
      deliveryOptionsLength: checkout.deliveryOptions.length,
      hasShippingData: !!checkout.shippingData,
      isLoadingRates: checkout.isLoadingRates
    })
    
    if (
      checkout.currentStep === "delivery" &&
      checkout.deliveryOptions.length === 0 &&
      checkout.shippingData &&
      !checkout.isLoadingRates
    ) {
      console.log("🚚 Fetching shipping rates...")
      dispatch(fetchShippingRates({ 
        shippingData: checkout.shippingData, 
        cartItems 
      })).unwrap().catch((error) => {
        // Error is already formatted by Redux slice, just set it
        dispatch(setError(error || "Failed to load shipping options"))
      })
    }
  }, [checkout.currentStep, checkout.deliveryOptions.length, checkout.shippingData, checkout.isLoadingRates, cartItems, dispatch])

  // Handle shipping form submission
  const onShippingSubmit = async (data: ShippingFormData) => {
    try {
      dispatch(clearError())
      dispatch(setShippingData(data))
      
      // Update user profile with shipping data
      try {
        const addressPayload = {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phoneNumber: data.contactNumber,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2 || "",
          city: data.city,
          state: data.state,
          postalCode: data.zipCode,
          country: data.Country,
          dateOfBirth: data.dateOfBirth || null,
          timezone: data.timezone || "",
          language: data.language || "en",
          type: "SHIPPING"
        }
        const response = await api.put("auth/update_profile", addressPayload)
        if (response.status === 200) {
          const updatedUser = { ...user, ...response.data.data }
          updateUser(updatedUser)
          localStorage.setItem("userInfo", JSON.stringify(updatedUser))
        }
      } catch (error: any) {
        toast.error(error.response?.data.msg || "Failed to update profile")
      }

      // Fetch shipping rates - Redux slice now handles error formatting
      await dispatch(fetchShippingRates({ shippingData: data, cartItems })).unwrap()
      
      // Advance to delivery step
      dispatch(setCurrentStep("delivery"))
      
    } catch (error: any) {
      // The error message is now properly formatted by the Redux slice
      dispatch(setError(error.message || error || "Failed to process shipping information"))
    }
  }

  // Handle delivery option selection
  const handleDeliveryOptionSelect = (optionValue: string) => {
    dispatch(setSelectedDeliveryOption(optionValue))
  }

  // Handle proceed to next step
  const handleProceedToNext = async () => {
    try {
      dispatch(clearError())
      dispatch(setIsSubmitting(true))
      
      switch (checkout.currentStep) {
        case "cart":
          if (cartItems.length === 0) {
            toast.error("Your cart is empty. Please add items to proceed.")
            return
          }
          dispatch(setCurrentStep("shipping"))
          break

        case "shipping":
          // Trigger shipping form submission
          const formElement = document.getElementById("shipping-form") as HTMLFormElement
          if (formElement) {
            const submitEvent = new Event("submit", { bubbles: true, cancelable: true })
            formElement.dispatchEvent(submitEvent)
          }
          break

        case "delivery":
          console.log("Processing delivery step...")
          if (!checkout.selectedDeliveryOption) {
            toast.error("Please select a delivery option.")
            dispatch(setIsSubmitting(false))
            return
          }
          
          console.log("Navigating to payment step...")
          dispatch(setCurrentStep("payment"))
          toast.success("Proceeding to payment...")
          
          // Create order asynchronously in background (don't wait for it)
          if (!checkout.orderId) {
            console.log("Creating order in background...")
            dispatch(createOrder({
              cartItems,
              shippingData: checkout.shippingData!,
              subtotal: subTotal,
              taxAmount,
              shippingAmount: checkout.deliveryCharges,
              totalAmount: total
            })).then((result) => {
              console.log("Background order creation completed:", result)
            }).catch((error) => {
              console.error("Background order creation failed:", error)
              // Don't show error to user since step transition already happened
            })
          }
          break

        case "payment":
          if (checkout.paymentMethod === "card") {
            toast.info("Please complete payment using the card form above")
          } else {
            // Handle bank transfer payment
            const bankForm = document.getElementById("bank-transfer-form") as HTMLFormElement
            if (bankForm) {
              await onPlaceOrderBank(bankForm)
            }
          }
          break
      }
    } catch (error: any) {
      dispatch(setError(error.message || "Failed to proceed to next step"))
    } finally {
      dispatch(setIsSubmitting(false))
    }
  }

  // Handle bank transfer payment
  const onPlaceOrderBank = async (paymentForm: HTMLFormElement) => {
    if (!checkout.shippingData) {
      toast.error("Please complete the shipping information.")
      dispatch(setCurrentStep("shipping"))
      return
    }
    
    if (!checkout.orderId) {
      toast.error("Order not found. Please go back to shipping and try again.")
      dispatch(setCurrentStep("shipping"))
      return
    }
    
    if (!paymentForm.checkValidity()) {
      paymentForm.reportValidity()
      return
    }
    
    const paymentData = new FormData(paymentForm)
    try {
      const updateData = {
        paymentReference: paymentData.get("referenceNumber") as string,
        status: "PENDING",
      }
      await api.patch(`/order/${checkout.orderId}`, updateData)
      
      const paymentImage = paymentData.get("paymentImage") as File
      if (paymentImage) {
        const imageFormData = new FormData()
        imageFormData.append("file", paymentImage)
        await api.post(`/order/${checkout.orderId}/payment-proof`, imageFormData)
      }
      
      await onSquarePaymentSuccess()
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to process bank transfer payment")
    }
  }

  // Handle coupon events - now handled by Redux
  const handleCouponValidated = (discountAmount: number, freeShipping: boolean) => {
    // Coupon validation is now handled by Redux through the validateCoupon thunk
    // This callback is kept for backward compatibility but can be removed
  }

  const handleCouponRemoved = () => {
    dispatch(removeCoupon())
  }

  // Handle payment success
  const onSquarePaymentSuccess = async () => {
    try {
      dispatch(setIsSubmitting(true))
      
      // Clear all checkout-related data
      dispatch(clearCart())
      dispatch(resetCheckout())
      dispatch(removeCoupon()) // Clear coupon data
      
      // Clear any localStorage data related to checkout
      localStorage.removeItem("CartState")
      localStorage.removeItem("checkoutActiveStep")
      localStorage.removeItem("checkoutShippingData")
      
      // Send order confirmation email
      if (checkout.orderId) {
        try {
          await api.post('/auth/send-order-confirmation', {
            orderId: checkout.orderId
          })
          console.log('Order confirmation email sent successfully')
          dispatch(setEmailSent(true))
          toast.success('Order confirmation email sent!')
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError)
          // Don't block the success flow if email fails
          toast.warn('Order completed successfully, but email confirmation may be delayed')
        }
      } else {
        console.warn('No order ID available for email confirmation')
      }
      
      setShowPopup(true)
    } catch (error: unknown) {
      const err = error as Error
      console.error("Error in payment success flow:", error)
      dispatch(setError(err.message || "Payment processing failed"))
    } finally {
      dispatch(setIsSubmitting(false))
    }
  }

  // Handle payment error
  const onSquarePaymentError = (error: string) => {
    console.error("❌ Square payment failed:", error)
    dispatch(setError(`Payment failed: ${error}`))
  }

  // Success popup close
  const closePopup = () => {
    setShowPopup(false)
    
    // Final cleanup to ensure everything is reset
    dispatch(clearCart())
    dispatch(resetCheckout())
    dispatch(removeCoupon())
    
    // Clear localStorage
    localStorage.removeItem("CartState")
    localStorage.removeItem("checkoutActiveStep")
    localStorage.removeItem("checkoutShippingData")
    
    navigate("/")
  }

  // Get delivery options from Redux state (now dynamic from Shippo)
  const deliveryOptions = useMemo(() => {
    console.log("📦 Delivery options memo update:", {
      checkoutDeliveryOptions: checkout.deliveryOptions,
      length: checkout.deliveryOptions?.length || 0
    })
    return checkout.deliveryOptions || []
  }, [checkout.deliveryOptions])

  // Render step content
  const renderStepContent = () => {
    switch (checkout.currentStep) {
      case "cart":
        return (
          <div className="col-lg-8">
            <Cart isVisible={false} />
          </div>
        )

      case "shipping":
        return (
          <div className="col-lg-8">
            {checkout.error && (
              <div className="alert alert-danger" role="alert">
                {checkout.error}
              </div>
            )}
            
            <form id="shipping-form" onSubmit={handleSubmit(onShippingSubmit)}>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="firstName" className="form-label">
                    First Name *
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="firstName"
                    {...register("firstName", { required: "First name is required" })}
                    placeholder="FIRST NAME"
                  />
                  {errors.firstName && <div className="text-danger small">{errors.firstName.message}</div>}
                </div>
                <div className="col-md-6">
                  <label htmlFor="lastName" className="form-label">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="lastName"
                    {...register("lastName", { required: "Last name is required" })}
                    placeholder="LAST NAME"
                  />
                  {errors.lastName && <div className="text-danger small">{errors.lastName.message}</div>}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="email" className="form-label">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    className="custom-form-control"
                    id="email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email address",
                      },
                    })}
                    placeholder="EMAIL ADDRESS"
                  />
                  {errors.email && <div className="text-danger small">{errors.email.message}</div>}
                </div>
                <div className="col-md-6">
                  <label htmlFor="contactNumber" className="form-label">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    className="custom-form-control"
                    id="contactNumber"
                    {...register("contactNumber", { required: "Contact number is required" })}
                    placeholder="CONTACT NUMBER"
                  />
                  {errors.contactNumber && <div className="text-danger small">{errors.contactNumber.message}</div>}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label htmlFor="Country" className="form-label">
                    Country/Region *
                  </label>
                  <select
                    className="custom-form-select"
                    id="Country"
                    {...register("Country", { required: "Country is required" })}
                  >
                    <option value="">Select Country*</option>
                    {Object.entries(COUNTRIES_DATA).map(([code, country]) => (
                      <option key={code} value={code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  {errors.Country && <div className="text-danger small">{errors.Country.message}</div>}
                </div>
                <div className="col-md-4">
                  <label htmlFor="state" className="form-label">
                    State/Province *
                  </label>
                  <select
                    className="custom-form-select"
                    id="state"
                    {...register("state", { required: "State is required" })}
                    disabled={!selectedCountry || availableStates.length === 0}
                  >
                    <option value="">Select State/Province</option>
                    {availableStates.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  {errors.state && <div className="text-danger small">{errors.state.message}</div>}
                </div>
                <div className="col-md-4">
                  <label htmlFor="city" className="form-label">
                    City *
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="city"
                    {...register("city", { required: "City is required" })}
                    placeholder="CITY"
                  />
                  {errors.city && <div className="text-danger small">{errors.city.message}</div>}
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label htmlFor="addressLine1" className="form-label">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="addressLine1"
                    {...register("addressLine1", { required: "Address Line 1 is required" })}
                    placeholder="ADDRESS LINE 1"
                  />
                  {errors.addressLine1 && <div className="text-danger small">{errors.addressLine1.message}</div>}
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
                    Zip/Postal Code *
                  </label>
                  <input
                    type="text"
                    className="custom-form-control"
                    id="zipCode"
                    {...register("zipCode", { required: "Postal code is required" })}
                    placeholder="ZIP/POSTAL CODE"
                  />
                  {errors.zipCode && <div className="text-danger small">{errors.zipCode.message}</div>}
                </div>
              </div>
            </form>
          </div>
        )

      case "delivery":
        return (
          <div className="col-lg-8">
            {checkout.error && (
              <div className="alert alert-danger" role="alert">
                {checkout.error}
              </div>
            )}
            
            <div className="delivery-options">
              <h4 className="mb-4">Choose Delivery Option</h4>
              
              {checkout.isLoadingRates && (
                <div className="text-center py-4">
                  <CustomLoader />
                  <p className="mt-2">Loading shipping rates...</p>
                </div>
              )}
              
              <Row className="delivery-options-grid">
                {(() => {
                  console.log("🎯 Rendering delivery options:", deliveryOptions)
                  return null
                })()}
                {deliveryOptions.length === 0 && !checkout.isLoadingRates && (
                  <Col xs={12} className="text-center py-4">
                    <div className={`alert ${checkout.error ? 'alert-danger' : 'alert-warning'}`}>
                      <h6>
                        {checkout.error ? 'Shipping Error' : 'No shipping options available'}
                      </h6>
                      <p className="mb-3">
                        {checkout.error ? 
                          checkout.error : 
                          'Unable to find shipping rates for your address. Please try a different address or contact support.'
                        }
                      </p>
                      <div className="d-flex gap-2 justify-content-center">
                        <button 
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => dispatch(setCurrentStep("shipping"))}
                        >
                          Update Address
                        </button>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => window.open('mailto:support@parisiangypsy.com', '_blank')}
                        >
                          Contact Support
                        </button>
                      </div>
                    </div>
                  </Col>
                )}
                {deliveryOptions.map((option) => (
                  <Col key={option.value} xs={4} className="mb-3">
                    <div 
                      className={`delivery-option-card p-3 border rounded cursor-pointer ${checkout.selectedDeliveryOption === option.value ? 'border-primary selected' : ''}`}
                      onClick={() => handleDeliveryOptionSelect(option.value)}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="deliveryOption"
                              value={option.value}
                              checked={checkout.selectedDeliveryOption === option.value}
                              onChange={() => handleDeliveryOptionSelect(option.value)}
                            />
                            <label className="form-check-label">
                              <strong>{option.title}</strong>
                              <br />
                              <small className="text-muted">{option.desc}</small>
                              {option.carrier && (
                                <div>
                                  <small className="text-info">
                                    {option.carrier.toUpperCase()} - {option.service}
                                  </small>
                                  <br />
                                  <small className="text-muted">Est. {option.estimatedDays} days</small>
                                </div>
                              )}
                            </label>
                          </div>
                        </div>
                        <div className="text-end">
                          <div>
                            <strong className="text-success">
                              ${option.price.toFixed(2)}
                            </strong>
                            <br />
                            <small className="text-muted">USD</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
              
              {/* Coupon Section */}
              <div className="coupon-section mt-5 pt-4 border-top">
                <h5 className="mb-3">Apply Coupon Code (Optional)</h5>
                <p className="text-muted mb-3">
                  Have a coupon? Apply it now to get a discount on your order.
                </p>
                
                <CouponComponent
                  orderAmount={subTotal}
                  categoryIds={[]}
                  productIds={cartItems.map(item => item.id)}
                  userId={user?.id}
                  onCouponValidated={handleCouponValidated}
                  onCouponRemoved={handleCouponRemoved}
                />
              </div>
            </div>
          </div>
        )

      case "payment":
        return (
          <div className="col-lg-8">
            {checkout.error && (
              <div className="alert alert-danger" role="alert">
                {checkout.error}
              </div>
            )}
            
            <div className="payment-section">
              <h4 className="mb-4">Payment Information</h4>
              
              <ul className="nav nav-tabs mb-4" id="paymentTabs" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link tab-link ${checkout.paymentMethod === "bank" ? "active" : ""}`}
                    id="bank-tab"
                    type="button"
                    role="tab"
                    aria-controls="bank-transfer"
                    aria-selected={checkout.paymentMethod === "bank"}
                    onClick={() => dispatch(setPaymentMethod("bank"))}
                  >
                    Bank Transfer
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link tab-link ${checkout.paymentMethod === "card" ? "active" : ""}`}
                    id="card-tab"
                    type="button"
                    role="tab"
                    aria-controls="card-payment"
                    aria-selected={checkout.paymentMethod === "card"}
                    onClick={() => dispatch(setPaymentMethod("card"))}
                  >
                    Card Payment
                  </button>
                </li>
              </ul>
              <div className="tab-content" id="paymentTabsContent">
                {checkout.paymentMethod === "bank" && (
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
                {checkout.paymentMethod === "card" && checkout.shippingData && checkout.orderId && (
                  <div
                    className="tab-pane fade show active"
                    id="card-payment"
                    role="tabpanel"
                    aria-labelledby="card-tab"
                  >
                    <SquarePaymentForm
                      amount={total}
                      orderId={checkout.orderId}
                      userId={user?.id}
                      billingAddress={{
                        email: checkout.shippingData.email,
                        firstName: checkout.shippingData.firstName,
                        lastName: checkout.shippingData.lastName,
                        addressLine1: checkout.shippingData.addressLine1,
                        addressLine2: checkout.shippingData.addressLine2 || "",
                        city: checkout.shippingData.city,
                        state: checkout.shippingData.state,
                        postalCode: checkout.shippingData.zipCode,
                        country: checkout.shippingData.Country || "US",
                      }}
                      items={cartItems.map(item => ({
                        name: item.name || "Product",
                        quantity: item.quantity.toString(),
                        basePriceMoney: {
                          amount: Math.round(item.price * 100),
                          currency: "USD",
                        },
                      }))}
                      onPaymentSuccess={onSquarePaymentSuccess}
                      onPaymentError={onSquarePaymentError}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <CheckoutFlowManager>
      <div className="custom-container py-100">
        <CheckoutNav
          activeStep={checkout.currentStep}
          onTabClick={(step) => {
            if (step === "cart") {
              dispatch(setCurrentStep(step))
            } else if (step === "shipping" && cartItems.length > 0) {
              dispatch(setCurrentStep(step))
            } else if (step === "delivery" && checkout.shippingData) {
              dispatch(setCurrentStep(step))
            } else if (step === "payment" && checkout.shippingData && checkout.selectedDeliveryOption) {
              dispatch(setCurrentStep(step))
            } else {
              toast.error("Please complete the previous steps before proceeding.")
            }
          }}
        />
        <div className="row mt-4">
          {renderStepContent()}
          
          <div className="col-lg-4">
            <OrderSummary
              subTotal={subTotal}
              deliveryCharges={actualDeliveryCharges}
              buttonText={getButtonText(checkout.currentStep)}
              activeStep={checkout.currentStep}
              cartItems={cartItems}
              setActiveStep={(step) => dispatch(setCurrentStep(step))}
              setButtonText={() => {}} // Not needed with new state management
              onPlaceOrder={handleProceedToNext}
              isProcessing={checkout.isProcessing || checkout.isCreatingOrder || checkout.isSubmitting || isPaymentProcessing}
              discountAmount={discountAmount}
              freeShipping={freeShipping}
              couponCode={validatedCoupon?.coupon?.code}
              couponType={validatedCoupon?.coupon?.type}
              couponValue={validatedCoupon?.coupon?.value}
            />
          </div>
        </div>

        {/* Success Popup */}
        <CheckoutSuccessPopup
          isVisible={showPopup}
          onClose={closePopup}
          orderId={checkout.orderId || ""}
          total={total}
          cartItemsCount={cartItems.length}
          emailSent={checkout.emailSent}
        />
      </div>
    </CheckoutFlowManager>
  )
}

export default CheckoutCart
