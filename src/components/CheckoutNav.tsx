import React from "react";
import "../styles/CheckoutNav.css";
import { MapPin, ShoppingCart, CreditCard, Check } from "lucide-react";


type CheckoutStep = "cart" | "shipping" | "delivery" | "payment";

interface CheckoutNavProps {
  activeStep?: CheckoutStep;
  onTabClick?: (tab: CheckoutStep) => void;
}


const CheckoutNav: React.FC<CheckoutNavProps> = ({
  activeStep = "cart",
  onTabClick,
}) => {
  const steps = [
    { key: "cart", icon: ShoppingCart, label: "Cart Details", number: 1 },
    { key: "shipping", icon: MapPin, label: "Shipping Address", number: 2 },
    { key: "delivery", icon: Check, label: "Delivery Option", number: 3 },
    { key: "payment", icon: CreditCard, label: "Payment", number: 4 },
  ];

  const getStepStatus = (stepKey: string) => {
    const currentIndex = steps.findIndex(step => step.key === activeStep);
    const stepIndex = steps.findIndex(step => step.key === stepKey);
    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "active";
    return "inactive";
  };

  return (
    <div className="checkout-nav">
      <div className="checkout-header">
        <h1 className="checkout-title">Secure Checkout</h1>
        <p className="checkout-subtitle">Complete your purchase in 3 simple steps</p>
      </div>
      
      <div className="progress-container">
        {/* <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ 
              width: `${(steps.findIndex(step => step.key === activeStep) + 1) * 33.33}%` 
            }}
          />
        </div> */}
        
        <div className="steps-container">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const status = getStepStatus(step.key);
            return (
              <React.Fragment key={step.key}>
                <div
                  className={`step step-${status}`}
                  onClick={() => onTabClick?.(step.key as CheckoutStep)}
                >
                  <div className="step-circle">
                    {status === "completed" ? (
                      <Check className="step-icon check-icon" />
                    ) : (
                      <Icon className="step-icon" />
                    )}
                    <span className="step-number">{step.number}</span>
                  </div>
                  <div className="step-content">
                    <span className="step-label">{step.label}</span>
                    <span className="step-description">
                      {step.key === "cart" && "Review your items"}
                      {step.key === "shipping" && "Enter delivery details"}
                      {step.key === "delivery" && "Choose delivery method"}
                      {step.key === "payment" && "Complete your order"}
                    </span>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`step-connector ${status === "completed" ? "completed" : ""}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CheckoutNav;
