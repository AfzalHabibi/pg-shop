"use client"
import type React from "react"
import "../styles/CheckoutNav.css"
import { Link } from "react-router-dom"

interface CheckoutSuccessPopupProps {
  isVisible: boolean
  onClose: () => void
  orderId: string
  total: number
  cartItemsCount: number
  emailSent?: boolean
}

const CheckoutSuccessPopup: React.FC<CheckoutSuccessPopupProps> = ({
  isVisible,
  onClose,
  orderId,
  total,
  cartItemsCount,
  emailSent = false,
}) => {
  const getCurrentDate = () => {
    const now = new Date()
    return now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  if (!isVisible) return null

  return (
    <div className="success-popup-overlay" onClick={onClose}>
      <div className="success-popup-modal" onClick={(e) => e.stopPropagation()}>
        <div className="success-icon-container">
          <div className="success-checkmark">
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="30" cy="30" r="30" fill="var(--lightGreenColor)" fillOpacity="0.2" />
              <circle cx="30" cy="30" r="20" fill="var(--greenColor)" />
              <path
                d="M22 30L27 35L38 24"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <h2 className="success-title">Payment Successful!</h2>
        <p className="success-subtitle">Thank you for your purchase. Your order has been confirmed.</p>
        <div className="success-content-grid">
          <div className="order-details-section">
            <h3 className="section-title">Order Details</h3>
            <div className="order-info">
              <div className="order-info-item">
                <span className="info-label">Order ID:</span>
                <span className="info-value">{orderId || "N/A"}</span>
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
                <span className="info-value">{cartItemsCount}</span>
              </div>
            </div>
            <div className="order-status-section">
              <h4 className="status-title">Order Status</h4>
              <div className="status-badge">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="8" cy="8" r="8" fill="var(--greenColor)" />
                  <path
                    d="M5 8L7 10L11 6"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>PROCESSING</span>
              </div>
            </div>
          </div>
          <div className="whats-next-section">
            <h3 className="section-title">What's Next?</h3>
            <div className="next-steps">
              <div className="next-step-item">
                <div className="step-icon email-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M3.33333 3.33334H16.6667C17.5833 3.33334 18.3333 4.08334 18.3333 5.00001V15C18.3333 15.9167 17.5833 16.6667 16.6667 16.6667H3.33333C2.41667 16.6667 1.66667 15.9167 1.66667 15V5.00001C1.66667 4.08334 2.41667 3.33334 3.33333 3.33334Z"
                      stroke="#8B5CF6"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M18.3333 5L10 10.8333L1.66667 5"
                      stroke="#8B5CF6"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="step-content">
                  <p>
                    {emailSent
                      ? "A detailed confirmation email with order information, product images, and shipping details has been sent to your email address."
                      : "A confirmation email with all order details will be sent to your email address shortly."
                    }
                    {emailSent && (
                      <>
                        <br />
                        <span className="text-success">✓ Email sent successfully!</span>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="next-step-item">
                <div className="step-icon shipping-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M1.66667 10H13.3333L10.8333 7.5"
                      stroke="#3B82F6"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M1.66667 10L4.16667 12.5"
                      stroke="#3B82F6"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M15 3.33334V16.6667"
                      stroke="#3B82F6"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M18.3333 13.3333V6.66668"
                      stroke="#3B82F6"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="step-content">
                  <p>Your order will be processed and shipped soon.</p>
                </div>
              </div>
              <div className="next-step-item">
                <div className="step-icon tracking-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M10 18.3333C14.6024 18.3333 18.3333 14.6024 18.3333 10C18.3333 5.39763 14.6024 1.66667 10 1.66667C5.39763 1.66667 1.66667 5.39763 1.66667 10C1.66667 14.6024 5.39763 18.3333 10 18.3333Z"
                      stroke="var(--greenColor)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12.5 7.5L8.33333 11.6667L6.66667 10"
                      stroke="var(--greenColor)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="step-content">
                  <p>You can track your order status in your account.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex align-items-center gap-3 justify-content-center">
          <button className="continue-shopping-btn" onClick={onClose}>
            Continue Shopping
          </button>
          <Link to="/profile?section=orders" className="btn-outline-primary btn" style={{padding: '10px 20px'}} onClick={onClose}>
            Go to My Orders
          </Link>
        </div>

      </div>
    </div>
  )
}

export default CheckoutSuccessPopup
