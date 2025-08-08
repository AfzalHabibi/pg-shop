"use client"

import type React from "react"
import { useEffect, useState, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../redux/store"
import {
  createSquarePayment,
  setSquareInitialized,
  clearPaymentError,
  type BillingAddress,
  type PaymentItem,
} from "../redux/slices/paymentSlice"
import "../styles/SquarePaymentForm.css"

interface SquarePaymentFormProps {
  amount: number
  orderId: string
  userId?: string
  billingAddress: BillingAddress
  items?: PaymentItem[]
  onPaymentSuccess: (result: any) => void
  onPaymentError: (error: string) => void
}

declare global {
  interface Window {
    Square: any
  }
}

const SquarePaymentForm: React.FC<SquarePaymentFormProps> = ({
  amount,
  orderId,
  userId,
  billingAddress,
  items,
  onPaymentSuccess,
  onPaymentError,
}) => {
  const dispatch = useDispatch<AppDispatch>()
  const { isProcessing, error, squareInitialized } = useSelector((state: RootState) => state.payment)

  const cardContainerRef = useRef<HTMLDivElement>(null)
  const cardInstanceRef = useRef<any>(null) // Store card instance locally
  const [localError, setLocalError] = useState<string>("")
  const [isSquareLoaded, setIsSquareLoaded] = useState(false)

  // Square configuration - these should match your backend
  const SQUARE_APPLICATION_ID = import.meta.env.VITE_SQUARE_APPLICATION_ID || "sandbox-sq0idb--DA54tpzbSpkYteL63Gefw"
  const SQUARE_LOCATION_ID = import.meta.env.VITE_SQUARE_LOCATION_ID || "LS36MB83R40V4"

  useEffect(() => {
    loadSquareJS()
  }, [])

  useEffect(() => {
    if (isSquareLoaded && !squareInitialized) {
      initializeSquarePaymentForm()
    }
  }, [isSquareLoaded, squareInitialized])

  useEffect(() => {
    if (error) {
      onPaymentError(error)
    }
  }, [error, onPaymentError])

  const loadSquareJS = () => {
    if (window.Square) {
      setIsSquareLoaded(true)
      return
    }

    const script = document.createElement("script")
    // Use production URL if environment is production
    const isProduction = import.meta.env.VITE_SQUARE_ENVIRONMENT === "production"
    script.src = isProduction
      ? "https://web.squarecdn.com/v1/square.js"
      : "https://sandbox.web.squarecdn.com/v1/square.js"
    script.async = true
    script.onload = () => {
      console.log("✅ Square.js loaded successfully")
      setIsSquareLoaded(true)
    }
    script.onerror = () => {
      const errorMsg = "Failed to load Square.js"
      console.error("❌", errorMsg)
      setLocalError(errorMsg)
      onPaymentError(errorMsg)
    }
    document.head.appendChild(script)
  }

  const initializeSquarePaymentForm = async () => {
    if (!window.Square) {
      setLocalError("Square.js not loaded")
      return
    }

    try {
      console.log("🔧 Initializing Square Payment Form...")
      console.log("Application ID:", SQUARE_APPLICATION_ID)
      console.log("Location ID:", SQUARE_LOCATION_ID)

      const payments = window.Square.payments(SQUARE_APPLICATION_ID, SQUARE_LOCATION_ID)
      const card = await payments.card()

      if (cardContainerRef.current) {
        await card.attach(cardContainerRef.current)
        cardInstanceRef.current = card // Store locally instead of Redux
        dispatch(setSquareInitialized(true))
        console.log("✅ Square Payment Form initialized successfully")
      }
    } catch (e) {
      console.error("❌ Failed to initialize Square Payment Form:", e)
      const errorMsg = "Failed to initialize payment form. Please refresh the page."
      setLocalError(errorMsg)
      onPaymentError(errorMsg)
    }
  }

  const handlePaymentSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!cardInstanceRef.current) {
      // Use local ref instead of Redux
      const errorMsg = "Payment form not initialized"
      setLocalError(errorMsg)
      onPaymentError(errorMsg)
      return
    }

    dispatch(clearPaymentError())
    setLocalError("")

    try {
      console.log("💳 Starting payment tokenization...")

      // Tokenize the card using local ref
      const result = await cardInstanceRef.current.tokenize()

      // Rest of the payment logic remains the same
      if (result.status === "OK") {
        console.log("✅ Card tokenized successfully")
        console.log("Token:", result.token)

        // Create payment with backend
        const paymentData = {
          sourceId: result.token,
          amount: amount,
          currency: "USD",
          orderId: orderId,
          userId: userId,
          billingAddress: billingAddress,
          items: items || [
            {
              name: "Online Purchase",
              quantity: "1",
              basePriceMoney: {
                amount: Math.round(amount * 100),
                currency: "USD",
              },
            },
          ],
        }

        console.log("📤 Sending payment request:", paymentData)

        const paymentResult = await dispatch(createSquarePayment(paymentData)).unwrap()

        if (paymentResult.success) {
          console.log("✅ Payment successful:", paymentResult)
          onPaymentSuccess(paymentResult)
        } else {
          const errorMsg = paymentResult.error || "Payment failed. Please try again."
          setLocalError(errorMsg)
          onPaymentError(errorMsg)
        }
      } else {
        let errorMessage = "Payment failed. "
        if (result.errors) {
          errorMessage += result.errors.map((error: any) => error.message).join(", ")
        }
        console.error("❌ Card tokenization failed:", result.errors)
        setLocalError(errorMessage)
        onPaymentError(errorMessage)
      }
    } catch (error: any) {
      console.error("❌ Payment processing failed:", error)
      const errorMsg = error.message || "Payment processing failed. Please try again."
      setLocalError(errorMsg)
      onPaymentError(errorMsg)
    }
  }

  return (
    <div className="square-payment-form">
      <div className="payment-form-header">
        <h4>Card Payment</h4>
        <p className="custom-text-primary">Enter your card details below</p>
      </div>

      <form onSubmit={handlePaymentSubmit}>
        {/* Card Information */}
        <div className="form-group mb-4">
          <label className="form-label">Card Information</label>
          <div
            ref={cardContainerRef}
            className="square-card-container"
            style={{
              minHeight: "56px",
              border: "1px solid var(--border-color)",
              borderRadius: "4px",
              padding: "12px",
              backgroundColor: "var(--primaryColor)",
            }}
          />
          {!squareInitialized && isSquareLoaded && (
            <div className="loading-indicator">
              <small className="custom-text-primary">Loading payment form...</small>
            </div>
          )}
        </div>

        {/* Payment Summary */}
        <div className="payment-summary mb-4">
          <div className="d-flex justify-content-between mb-2">
            <span>Amount:</span>
            <span className="fw-bold">USD {amount.toLocaleString()}</span>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span>Order ID:</span>
            <span className="custom-text-primary">{orderId}</span>
          </div>
        </div>

        {/* Error Display */}
        {(localError || error) && (
          <div className="alert alert-danger mb-3" role="alert">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {localError || error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="btn btn-success w-100 py-3"
          disabled={isProcessing || !squareInitialized}
          style={{
            backgroundColor: "var(--greenColor)",
            borderColor: "var(--greenColor)",
            fontSize: "16px",
            fontWeight: "600",
          }}
        >
          {isProcessing ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Processing Payment...
            </>
          ) : (
            <>
              <i className="fas fa-credit-card me-2"></i>
              Pay USD {amount.toLocaleString()}
            </>
          )}
        </button>

        {/* Security Notice */}
        <div className="security-notice mt-3">
          <small className="custom-text-primary d-flex align-items-center">
            <i className="fas fa-lock me-2"></i>
            Your payment information is secure and encrypted
          </small>
        </div>
      </form>
    </div>
  )
}

export default SquarePaymentForm
