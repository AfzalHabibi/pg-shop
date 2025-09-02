"use client"
import React, { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "../redux/store"
import { validateCoupon, setCouponCode, clearCouponError, removeCoupon } from "../redux/slices/couponSlice"
import { toast } from "react-toastify"
import "../styles/CheckoutNav.css"

interface CouponComponentProps {
  orderAmount: number
  categoryIds?: number[]
  productIds?: number[]
  userId?: number
  onCouponValidated?: (discountAmount: number, freeShipping: boolean) => void
  onCouponRemoved?: () => void
}

const CouponComponent: React.FC<CouponComponentProps> = ({
  orderAmount,
  categoryIds = [],
  productIds = [],
  userId,
  onCouponValidated,
  onCouponRemoved,
}) => {
  const dispatch = useDispatch<AppDispatch>()
  const { 
    isLoading, 
    error, 
    validatedCoupon, 
    discountAmount,
    freeShipping
  } = useSelector((state: RootState) => state.coupon)

  const [inputCode, setInputCode] = useState("")
  const [showInput, setShowInput] = useState(!validatedCoupon)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase()
    setInputCode(value)
    dispatch(setCouponCode(value))
  }

  const handleValidateCoupon = async () => {
    if (!inputCode.trim()) {
      toast.error("Please enter a coupon code")
      return
    }

    if (orderAmount <= 0) {
      toast.error("Invalid order amount")
      return
    }

    try {
      const result = await dispatch(validateCoupon({
        code: inputCode.trim(),
        orderAmount,
        userId,
        categoryIds,
        productIds,
      })).unwrap()

      if (result.valid) {
        toast.success("Coupon applied successfully!")
        setShowInput(false)
        
        // Notify parent component about the validated coupon
        if (onCouponValidated) {
          onCouponValidated(
            result.discount || 0, 
            result.freeShipping || false
          )
        }
      } else {
        toast.error(result.message || "Invalid coupon code")
      }
    } catch (error) {
      toast.error(error as string || "Failed to validate coupon")
    }
  }

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon())
    setInputCode("")
    setShowInput(true)
    
    if (onCouponRemoved) {
      onCouponRemoved()
    }
    
    toast.info("Coupon removed")
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleValidateCoupon()
    }
  }

  return (
    <div className="coupon-container">
      <div className="coupon-header mb-3">
        <h6 className="checkout-title">COUPON CODE</h6>
        <p className="custom-text-primary small">
          Have a coupon? Enter it below to get discount on your order
        </p>
      </div>

      {error && (
        <div className="alert alert-danger alert-sm mb-3" role="alert">
          <small>{error}</small>
          <button
            type="button"
            className="btn-close btn-close-sm ms-2"
            onClick={() => dispatch(clearCouponError())}
            aria-label="Close"
          ></button>
        </div>
      )}

      {validatedCoupon && validatedCoupon.valid ? (
        <div className="coupon-applied">
          <div className="alert alert-success d-flex justify-content-between align-items-center mb-3">
            <div>
              <strong>✓ Coupon Applied: {validatedCoupon.coupon?.code}</strong>
              <br />
              <small>
                {validatedCoupon.coupon?.type === "PERCENTAGE"
                  ? `${validatedCoupon.coupon.value}% discount`
                  : validatedCoupon.coupon?.type === "FIXED_AMOUNT"
                  ? `$${validatedCoupon.coupon.value} discount`
                  : "Free shipping"}
                {validatedCoupon.coupon?.type !== "FREE_SHIPPING" && discountAmount > 0 && 
                  ` - Save $${discountAmount.toFixed(2)}`}
                {validatedCoupon.coupon?.type === "FREE_SHIPPING" && freeShipping &&
                  " - No shipping charges"}
              </small>
            </div>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={handleRemoveCoupon}
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        showInput && (
          <div className="coupon-input">
            <div className="mb-3 d-flex gap-3">
              <input
                type="text"
                className="custom-form-control"
                placeholder="Enter coupon code"
                value={inputCode}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                maxLength={20}
              />
              <button
                className="btn btn-outline-primary"
                type="button"
                style={{minWidth: "150px"}}
                onClick={handleValidateCoupon}
                disabled={isLoading || !inputCode.trim()}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                    Applying...
                  </>
                ) : (
                  "Apply"
                )}
              </button>
            </div>
          </div>
        )
      )}

      {!showInput && !validatedCoupon?.valid && (
        <div className="text-center">
          <button
            type="button"
            className="btn btn-link btn-sm custom-text-primary"
            onClick={() => setShowInput(true)}
          >
            + Add a coupon code
          </button>
        </div>
      )}
    </div>
  )
}

export default CouponComponent
