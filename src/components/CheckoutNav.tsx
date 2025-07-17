import React from "react";
import "../styles/CheckoutNav.css";
import { MapPin, ShoppingCart, Truck } from "lucide-react";

interface CheckoutNavProps {
  activeStep?: "cart" | "shipping" | "payment";
  onTabClick?: (tab: "cart" | "shipping" | "payment") => void; // Add callback for tab click
}

const CheckoutNav: React.FC<CheckoutNavProps> = ({
  activeStep = "cart",
  onTabClick,
}) => {
  return (
    <div className="checkout-nav mb-5">
      <h1 className="checkout-title mb-5">CheckOut</h1>
      <div className="steps-container mb-3 ">
        <div
          id="cart-detail-tab"
          className={`step ${activeStep === "cart" ? "active" : ""}`}
          onClick={() => onTabClick?.("cart")} // Handle tab click
        >
          <ShoppingCart
            className="step-icon"
            stroke="currentColor"
            fill="none"
          />
          <span className="step-label">Cart Details</span>
        </div>
        <div className="step-line"></div>
        <div
          id="shipping-address-tab"
          className={`step ${activeStep === "shipping" ? "active" : ""}`}
          onClick={() => onTabClick?.("shipping")} // Handle tab click
        >
          <MapPin className="step-icon" stroke="currentColor" fill="none" />
          <span className="step-label">Shipping Address</span>
        </div>
        <div className="step-line"></div>
        <div
          id="payment-tab"
          className={`step ${activeStep === "payment" ? "active" : ""}`}
          onClick={() => onTabClick?.("payment")} // Handle tab click
        >
          <i className="fa fa-credit-card step-icon"></i>
          <span className="step-label">Payment</span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutNav;
