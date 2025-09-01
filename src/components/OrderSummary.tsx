"use client"
import type React from "react"
import "../styles/CheckoutNav.css" // Assuming this path is correct
import { CheckoutStep } from "./CheckoutNav"

interface OrderSummaryProps {
  subTotal: number
  deliveryCharges: number
  buttonText: string
  activeStep: CheckoutStep
  cartItems: any[]
  setActiveStep: (step: CheckoutStep) => void
  setButtonText: (text: string) => void
  onPlaceOrder: () => Promise<void>
  isProcessing?: boolean
  discountAmount?: number
  freeShipping?: boolean
  couponCode?: string
  couponType?: string
  couponValue?: number
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  subTotal,
  deliveryCharges,
  buttonText,
  activeStep,
  cartItems,
  setActiveStep,
  setButtonText,
  onPlaceOrder,
  isProcessing = false,
  discountAmount = 0,
  freeShipping = false,
  couponCode,
  couponType,
  couponValue,
}) => {
  // Calculate discount based on coupon type - use the discount amount calculated by backend
  const finalDiscountAmount = discountAmount || 0; // Use the discount amount from backend validation
  
  // Calculate tax on the discounted subtotal (after coupon discount)
  const discountedSubTotal = Math.max(0, subTotal - finalDiscountAmount);
  const taxAmount = discountedSubTotal * 0.15; // Calculate 15% tax on discounted amount
  const actualDeliveryCharges = freeShipping ? 0 : deliveryCharges;
  const total = discountedSubTotal + taxAmount + actualDeliveryCharges;

  // Calculate savings for display
  const shippingSavings = freeShipping ? deliveryCharges : 0;
  const totalSavings = finalDiscountAmount + shippingSavings;

  const handleButtonClick = async () => {
    // Always use the onPlaceOrder function which contains the proper validation and flow logic
    await onPlaceOrder()
  }

  const isButtonDisabled = subTotal === 0 || isProcessing

  return (
    <div className=" px-3 ordersummery-container">
      <h6 className="checkout-title p-2">ORDER SUMMARY</h6>
      <div className="d-flex justify-content-between mb-1 py-2 border-top border-secondary pt-3">
        <span>Sub Total</span>
        <span>USD {subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
      </div>
      {finalDiscountAmount > 0 && (
        <div className="d-flex justify-content-between mb-1 py-2 text-success">
          <span>
            Coupon Discount
            {couponCode && (
              <small className="text-muted"> 
                ({couponCode} - {couponType === "PERCENTAGE" ? `${couponValue}%` : 
                  couponType === "FIXED_AMOUNT" ? `$${couponValue}` : "Free Shipping"})
              </small>
            )}
          </span>
          <span>-USD {finalDiscountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      )}
      <div className="d-flex justify-content-between mb-1 py-2">
        <span>Tax (15%)</span>
        <span>USD {taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
      </div>
      <div className="d-flex justify-content-between mb-1 py-2">
        <span>
          Delivery Charges
          {freeShipping && <small className="text-success"> (Free shipping applied!)</small>}
        </span>
        <span>
          {freeShipping ? (
            <span className="text-success">FREE</span>
          ) : (
            `USD ${actualDeliveryCharges.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
          )}
        </span>
      </div>
      {totalSavings > 0 && (
        <div className="d-flex justify-content-between mb-1 py-2 text-success fw-bold">
          <span>Total Savings</span>
          <span>USD {totalSavings.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      )}
      <div className="d-flex justify-content-between border-top border-secondary border-bottom mb-1 py-3">
        <span>TOTAL</span>
        <span>USD {total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
      </div>
      <button
        className="login-button cart w-100 py-2 my-2"
        onClick={handleButtonClick}
        disabled={isButtonDisabled}
        style={{
          opacity: isButtonDisabled ? 0.6 : 1,
          cursor: isButtonDisabled ? "not-allowed" : "pointer",
        }}
      >
        {isProcessing ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Processing...
          </>
        ) : (
          buttonText
        )}
      </button>
      {buttonText === "Use Card Above" && (
        <small className="custom-text-primary d-block text-center mt-2">
          Complete your payment using the card form above
        </small>
      )}
    </div>
  )
}

export default OrderSummary
