import React from "react";
import "../styles/CheckoutNav.css";

interface OrderSummaryProps {
  subTotal: number;
  deliveryCharges: number;
  buttonText: string;
  activeStep: 'cart' | 'shipping' | 'payment';
  cartItems: any[];
  setActiveStep: (step: 'cart' | 'shipping' | 'payment') => void;
  setButtonText: (text: string) => void;
  onPlaceOrder: () => Promise<void>;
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
}) => {
  const taxAmount = subTotal * 0.15; // Calculate 15% tax
  const total = subTotal + taxAmount + deliveryCharges;

  const handleButtonClick = async () => {
    if (activeStep === 'cart') {
      if (cartItems.length === 0) {
        alert("Your cart is empty. Please add items to proceed.");
        return;
      }
      setActiveStep('shipping');
      setButtonText("Proceed to Pay");
    } else if (activeStep === 'shipping') {
      const shippingForm = document.getElementById("shipping-address-form") as HTMLFormElement;
      if (shippingForm && !shippingForm.checkValidity()) {
        shippingForm.reportValidity();
        return;
      }
      // Let the form's onSubmit handle the data saving and step change
      shippingForm.requestSubmit();
    } else if (activeStep === 'payment') {
      await onPlaceOrder();
    }
  };

  return (
    <div className="text-black px-3 ordersummery-container">
      <h6 className="checkout-title text-white p-2">ORDER SUMMARY</h6>
      <div className="d-flex justify-content-between mb-1 py-2 border-top border-secondary pt-3">
        <span>Sub Total</span>
        <span className="text-white">Rs. {subTotal.toLocaleString()}</span>
      </div>
      <div className="d-flex justify-content-between mb-1 py-2">
        <span>Tax (15%)</span>
        <span className="text-white">Rs. {taxAmount.toLocaleString()}</span>
      </div>
      <div className="d-flex justify-content-between mb-1 py-2">
        <span>Delivery Charges</span>
        <span className="text-white">Rs. {deliveryCharges.toLocaleString()}</span>
      </div>
      <div className="d-flex justify-content-between border-top border-secondary border-bottom mb-1 py-3">
        <span>TOTAL</span>
        <span className="text-white">Rs. {total.toLocaleString()}</span>
      </div>
      <button
        className="btn btn-primary w-100 py-2 my-2"
        onClick={handleButtonClick}
        disabled={subTotal === 0}
      >
        {buttonText}
      </button>
    </div>
  );
};

export default OrderSummary;