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
import api from "../api/axiosInstance"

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

const CheckoutCart: React.FC = () => {
  const [activeStep, setActiveStep] = useState<"cart" | "shipping" | "payment">("cart")
  const [buttonText, setButtonText] = useState("Add Shipping Address")
  const [shippingData, setShippingData] = useState<ShippingFormData | null>(null)
  const [showPopup, setShowPopup] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "card">("bank")
  const [currentOrderId, setCurrentOrderId] = useState<string>("")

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

  const validateShippingForm = (form: HTMLFormElement): boolean => {
    return form.checkValidity()
  }

  const saveShippingData = (form: HTMLFormElement) => {
    const formData = new FormData(form)
    setShippingData({
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      email: formData.get("email") as string,
      contactNumber: formData.get("contactNumber") as string,
      Country: formData.get("Country") as string,
      state: formData.get("state") as string,
      city: formData.get("city") as string,
      address: formData.get("address") as string,
      zipCode: formData.get("zipCode") as string,
    })
  }

  const createOrderInDatabase = async (paymentReference?: string) => {
    if (!shippingData) {
      throw new Error("Shipping data is required")
    }

    const orderData = {
      userId: user?.id,
      items: cartItems.map((item) => ({
        variantId: item.variantId || item.id,
        quantity: item.quantity,
        price: item.price,
        discount: item.discount || 0,
      })),
      shippingAmount: deliveryCharges,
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

    if (!paymentForm.checkValidity()) {
      paymentForm.reportValidity()
      return
    }

    const paymentData = new FormData(paymentForm)

    try {
      const response = await createOrderInDatabase(paymentData.get("referenceNumber") as string)
      setCurrentOrderId(response.id)

      console.log("Order response:", response.id)

      // Upload payment image if provided
      const paymentImage = paymentData.get("paymentImage") as File
      if (paymentImage) {
        const imageFormData = new FormData()
        imageFormData.append("file", paymentImage)

        await api.post(`/media/upload?type=order&sub_type=${response.id}`, imageFormData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })

        console.log("Payment image uploaded successfully.")
      }

      setShowPopup(true)
      setActiveStep("cart")
      setButtonText("Add Shipping Address")
      setShippingData(null)
    } catch (error) {
      console.error("Order creation failed:", error)
      alert(`Failed to place order: ${error}`)
    }
  }

  const onSquarePaymentSuccess = async (paymentResult: any) => {
    try {
      console.log("✅ Square payment successful:", paymentResult)

      // Create order in database with Square payment reference
      const response = await createOrderInDatabase(paymentResult.payment.squarePaymentId)
      setCurrentOrderId(response.id)

      console.log("Order created with Square payment:", response.id)

      setShowPopup(true)
      setActiveStep("cart")
      setButtonText("Add Shipping Address")
      setShippingData(null)
    } catch (error) {
      console.error("Order creation after payment failed:", error)
      alert(`Payment successful but order creation failed: ${error}`)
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
    navigate("/")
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
          <form
            id="shipping-address-form"
            className="col-lg-8"
            onSubmit={(e) => {
              e.preventDefault()
              const form = e.currentTarget
              if (validateShippingForm(form)) {
                saveShippingData(form)
                setActiveStep("payment")
                setButtonText("Place Order")
              } else {
                form.reportValidity()
              }
            }}
          >
            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="firstName" className="form-label">
                  First Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="firstName"
                  name="firstName"
                  defaultValue={user?.firstName || ""}
                  placeholder="FIRST NAME"
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="lastName" className="form-label">
                  Last Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="lastName"
                  name="lastName"
                  defaultValue={user?.lastName || ""}
                  placeholder="LAST NAME"
                  required
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  defaultValue={user?.email || ""}
                  placeholder="EMAIL ADDRESS"
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="contactNumber" className="form-label">
                  Contact Number
                </label>
                <input
                  type="tel"
                  className="form-control"
                  id="contactNumber"
                  name="contactNumber"
                  defaultValue={user?.phoneNumber || ""}
                  placeholder="CONTACT NUMBER"
                  required
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-md-4">
                <label htmlFor="Country" className="form-label">
                  Country/Region
                </label>
                <select
                  className="form-select"
                  id="Country"
                  name="Country"
                  defaultValue={defaultAddress?.country || "US"}
                  required
                >
                  <option value="US">United States</option>
                  <option value="PK">Pakistan</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="AU">Australia</option>
                  <option value="IN">India</option>
                  <option value="AE">United Arab Emirates</option>
                  <option value="SA">Saudi Arabia</option>
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="state" className="form-label">
                  State/Province
                </label>
                <select
                  className="form-select"
                  id="state"
                  name="state"
                  defaultValue={defaultAddress?.state || ""}
                  required
                >
                  <option value="" disabled>
                    STATE/PROVINCE
                  </option>
                  {/* Pakistan States */}
                  <option value="PB">Punjab</option>
                  <option value="SD">Sindh</option>
                  <option value="KP">Khyber Pakhtunkhwa</option>
                  <option value="BA">Balochistan</option>
                  <option value="GB">Gilgit-Baltistan</option>
                  <option value="AK">Azad Kashmir</option>
                  <option value="IS">Islamabad</option>
                  {/* US States */}
                  <option value="CA">California</option>
                  <option value="NY">New York</option>
                  <option value="TX">Texas</option>
                  <option value="FL">Florida</option>
                  {/* Other common states */}
                  <option value="ON">Ontario</option>
                  <option value="BC">British Columbia</option>
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="city" className="form-label">
                  City
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="city"
                  name="city"
                  defaultValue={defaultAddress?.city || ""}
                  placeholder="CITY"
                  required
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-md-8">
                <label htmlFor="address" className="form-label">
                  Address
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="address"
                  name="address"
                  defaultValue={defaultAddress?.addressLine1 || ""}
                  placeholder="ADDRESS"
                  required
                />
              </div>
              <div className="col-md-4">
                <label htmlFor="zipCode" className="form-label">
                  Zip/Postal Code
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="zipCode"
                  name="zipCode"
                  defaultValue={defaultAddress?.postalCode || ""}
                  placeholder="ZIP/POSTAL CODE"
                  required
                />
              </div>
            </div>
          </form>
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
                          className="form-control"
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
                          className="form-control"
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
                    <button
                      className="btn btn-success"
                      type="button"
                      onClick={async () => {
                        // Create order first, then set currentOrderId
                        if (!shippingData) return;
                        const orderData = {
                          userId: user?.id,
                          items: cartItems.map((item) => ({
                            variantId: item.variantId || item.id,
                            quantity: item.quantity,
                            price: item.price,
                            discount: item.discount || 0,
                          })),
                          shippingAmount: deliveryCharges,
                          discountAmount: 0,
                          status: "PENDING",
                          paymentReference: "",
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
                        };
                        try {
                          const response = await dispatch(createOrder(orderData)).unwrap();
                          setCurrentOrderId(response.id);
                        } catch (err) {
                          alert("Failed to create order. Please try again.");
                        }
                      }}
                    >
                      Create Order & Continue to Card Payment
                    </button>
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
              if (activeStep === "payment") {
                if (paymentMethod === "bank") {
                  const paymentForm = document.getElementById("bank-transfer-form") as HTMLFormElement
                  await onPlaceOrderBank(paymentForm)
                } else {
                  // For card payment, the SquarePaymentForm handles the payment
                  alert("Please use the card payment form above to complete your payment.")
                }
              }
            }}
            isProcessing={isPaymentProcessing}
          />
        </div>
      </div>

      {/* Popup for Order Success */}
      {showPopup && (
        <div className="popup-overlay" onClick={closePopup}>
          <div className="popup-content popup-transition" onClick={(e) => e.stopPropagation()}>
            <div className="checkmark">
              <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" fill="none">
                <g filter="url(#filter0_d_69_1051)">
                  <path
                    d="M63.9999 0C30.914 0 4 26.9138 4 60.0001C4 93.086 30.9142 120 63.9999 120C69.536 120 74.907 119.246 79.9953 117.833C104.177 111.143 122.28 89.6466 123.87 63.7575C123.965 62.5207 124 61.2605 124 60.0001C124 26.9138 97.086 0 63.9999 0ZM112.221 59.9999C112.221 84.5463 93.788 104.876 70.0186 107.845C68.0399 108.092 66.0377 108.221 63.9998 108.221C37.4155 108.221 15.7783 86.5842 15.7783 59.9999C15.7783 33.4038 37.4155 11.7784 63.9998 11.7784C87.6394 11.7784 107.345 28.8574 111.444 51.3308C111.951 54.1459 112.221 57.0435 112.221 59.9999Z"
                    fill="#4FB800"
                  />
                  <path
                    d="M98.1412 38.0298C94.6916 34.5802 89.0979 34.5802 85.6483 38.0298L55.4152 68.263L42.6607 55.5085C39.2111 52.0583 33.6174 52.0583 30.1678 55.5085C26.7175 58.9581 26.7175 64.5512 30.1678 68.0014L49.1689 87.003C50.8252 88.6599 53.0721 89.5904 55.4153 89.5904C57.7583 89.5904 60.0054 88.6599 61.6618 87.003L98.1415 50.5228C101.591 47.0732 101.591 41.4795 98.1412 38.0298Z"
                    fill="#4FB800"
                  />
                </g>
              </svg>
            </div>
            <h3>YOUR ORDER HAS BEEN FULFILLED</h3>
            <p>
              {paymentMethod === "card"
                ? "Your payment has been processed successfully. Order ID: " + currentOrderId
                : "We will get back to you after reviewing your order details."}
            </p>
            <button className="add-button" onClick={closePopup}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default CheckoutCart
