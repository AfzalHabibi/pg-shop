import React, { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/store";
import {
  setCurrentStep,
  completeStep,
  setShippingData,
  setSelectedDeliveryOption,
  fetchShippingRates,
  createShippingAddress,
  createOrder,
  createShipment,
  setError,
  clearError,
  resetCheckout,
  initializeFromStorage,
  type CheckoutStep,
  type ShippingFormData
} from "../redux/slices/checkoutSlice";
import { validateCoupon, applyCouponToOrder } from "../redux/slices/couponSlice";
import { clearCart } from "../redux/slices/cartSlice";

interface CheckoutFlowManagerProps {
  children: React.ReactNode;
}

/**
 * CheckoutFlowManager - Manages the complete checkout state machine
 * 
 * State transitions:
 * CART -> CHECKOUT_INFO_COLLECTED (shipping address validated)
 * CHECKOUT_INFO_COLLECTED -> SHIPPING_RATES_QUOTED (delivery options loaded) 
 * SHIPPING_RATES_QUOTED -> COUPON_APPLIED (optional coupon validation)
 * COUPON_APPLIED -> PAYMENT_AUTHORIZED (payment method selected)
 * PAYMENT_AUTHORIZED -> ORDER_PLACED (order created)
 * ORDER_PLACED -> LABEL_PURCHASED (shipment created)
 * LABEL_PURCHASED -> FULFILLED (payment completed)
 */
const CheckoutFlowManager: React.FC<CheckoutFlowManagerProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const checkout = useSelector((state: RootState) => state.checkout);
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { validatedCoupon } = useSelector((state: RootState) => state.coupon);

  // Initialize checkout state from localStorage on mount
  useEffect(() => {
    dispatch(initializeFromStorage());
  }, [dispatch]);

  // Validate current step requirements
  const validateStepRequirements = useCallback((step: CheckoutStep): boolean => {
    switch (step) {
      case "cart":
        return cartItems.length > 0;
      
      case "shipping":
        return cartItems.length > 0;
      
      case "delivery":
        return cartItems.length > 0 && checkout.shippingData !== null;
      
      // case "coupon":
      //   return (
      //     cartItems.length > 0 && 
      //     checkout.shippingData !== null && 
      //     checkout.selectedDeliveryOption !== null
      //   );
      
      case "payment":
        return (
          cartItems.length > 0 && 
          checkout.shippingData !== null && 
          checkout.selectedDeliveryOption !== null &&
          checkout.orderId !== null
        );
      
      default:
        return false;
    }
  }, [cartItems, checkout.shippingData, checkout.selectedDeliveryOption, checkout.orderId]);

  // Auto-advance to next step when requirements are met
  useEffect(() => {
    const canProceed = validateStepRequirements(checkout.currentStep);
    
    if (!canProceed && checkout.currentStep !== "cart") {
      // If requirements not met, go back to previous valid step
      const validSteps: CheckoutStep[] = ["cart", "shipping", "delivery", "payment"];
      const currentIndex = validSteps.indexOf(checkout.currentStep);
      
      for (let i = currentIndex - 1; i >= 0; i--) {
        if (validateStepRequirements(validSteps[i])) {
          dispatch(setCurrentStep(validSteps[i]));
          break;
        }
      }
    }
  }, [checkout.currentStep, validateStepRequirements, dispatch]);

  // Handle shipping data submission
  const handleShippingSubmit = useCallback(async (shippingData: ShippingFormData) => {
    try {
      dispatch(clearError());
      dispatch(setShippingData(shippingData));
      
      // Fetch shipping rates for the address
      const ratesResult = await dispatch(fetchShippingRates({ 
        shippingData, 
        cartItems 
      })).unwrap();
      
      // Mark shipping step as complete
      dispatch(completeStep({ 
        step: "shipping", 
        data: { shippingData, rates: ratesResult.rates }
      }));
      
      // Auto-advance to delivery step
      dispatch(setCurrentStep("delivery"));
      
    } catch (error: any) {
      dispatch(setError(error.message || "Failed to process shipping information"));
    }
  }, [dispatch, cartItems]);

  // Handle delivery option selection
  const handleDeliverySelection = useCallback(async (deliveryOption: string) => {
    try {
      dispatch(clearError());
      dispatch(setSelectedDeliveryOption(deliveryOption));
      
      // If we have an order already, just proceed to coupon
      if (checkout.orderId) {
        dispatch(completeStep({ 
          step: "delivery", 
          data: { selectedOption: deliveryOption }
        }));
        dispatch(setCurrentStep("payment"));
        return;
      }
      
      // Create shipping address first
      if (!checkout.shippingAddressId && checkout.shippingData) {
        await dispatch(createShippingAddress(checkout.shippingData)).unwrap();
      }
      
      // Create order with current cart data
      if (checkout.shippingData && checkout.shippingAddressId) {
        const subtotal = cartItems.reduce((sum, item) => 
          sum + (item.price - (item.discount || 0)) * item.quantity, 0
        );
        const taxAmount = subtotal * 0.15;
        const shippingAmount = checkout.deliveryCharges;
        const totalAmount = subtotal + taxAmount + shippingAmount;
        
        await dispatch(createOrder({
          cartItems,
          shippingData: checkout.shippingData,
          subtotal,
          taxAmount,
          shippingAmount,
          totalAmount
        })).unwrap();
      }
      
      // Mark delivery step as complete
      dispatch(completeStep({ 
        step: "delivery", 
        data: { selectedOption: deliveryOption }
      }));
      
      // Auto-advance to payment step
      dispatch(setCurrentStep("payment"));
      
    } catch (error: any) {
      dispatch(setError(error.message || "Failed to process delivery selection"));
    }
  }, [dispatch, checkout.orderId, checkout.shippingAddressId, checkout.shippingData, checkout.deliveryCharges, cartItems]);

  // Handle coupon application
  const handleCouponApplication = useCallback(async (couponCode?: string) => {
    try {
      dispatch(clearError());
      
      // Apply coupon to order if provided and order exists
      if (couponCode && validatedCoupon?.coupon?.id && checkout.orderId) {
        await dispatch(applyCouponToOrder({
          couponId: validatedCoupon.coupon.id,
          data: { orderId: checkout.orderId }
        })).unwrap();
      }
      
      // Mark delivery step as complete
      dispatch(completeStep({ 
        step: "delivery", 
        data: { deliveryOption: checkout.selectedDeliveryOption, couponApplied: !!couponCode }
      }));
      
      // Auto-advance to payment step
      dispatch(setCurrentStep("payment"));
      
    } catch (error: any) {
      dispatch(setError(error.message || "Failed to apply coupon"));
    }
  }, [dispatch, validatedCoupon, checkout.orderId]);

  // Handle shipment creation after order is ready
  const handleCreateShipment = useCallback(async () => {
    try {
      if (checkout.orderId && checkout.shippingAddressId && checkout.selectedDeliveryOption) {
        await dispatch(createShipment({
          orderId: checkout.orderId,
          toAddressId: checkout.shippingAddressId,
          cartItems,
          selectedOption: checkout.selectedDeliveryOption
        })).unwrap();
      }
    } catch (error: any) {
      console.warn("Shipment creation failed:", error.message);
      // Don't block checkout for shipment creation failure
    }
  }, [dispatch, checkout.orderId, checkout.shippingAddressId, checkout.selectedDeliveryOption, cartItems]);

  // Handle payment completion
  const handlePaymentSuccess = useCallback(async () => {
    try {
      dispatch(clearError());
      
      // Create shipment for tracking if not already created
      if (!checkout.shipmentId) {
        await handleCreateShipment();
      }
      
      // Mark payment as completed
      dispatch(completeStep({ 
        step: "payment", 
        data: { completed: true, orderId: checkout.orderId }
      }));
      
      // Clear cart after successful payment
      dispatch(clearCart());
      
      // Reset checkout state for next purchase
      dispatch(resetCheckout());
      
    } catch (error: any) {
      dispatch(setError(error.message || "Failed to complete payment"));
    }
  }, [dispatch, checkout.shipmentId, checkout.orderId, handleCreateShipment]);

  // Handle payment failure
  const handlePaymentError = useCallback((error: string) => {
    dispatch(setError(`Payment failed: ${error}`));
  }, [dispatch]);

  // Provide checkout flow methods to children via context or props
  const checkoutMethods = {
    handleShippingSubmit,
    handleDeliverySelection,
    handleCouponApplication,
    handlePaymentSuccess,
    handlePaymentError,
    validateStepRequirements,
    canProceedToNext: validateStepRequirements(checkout.currentStep)
  };

  // Clone children and pass checkout methods only to React components, not DOM elements
  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child) && typeof child.type !== 'string') {
      // Only pass props to React components (not DOM elements like div, span, etc.)
      return React.cloneElement(child, checkoutMethods);
    }
    return child;
  });

  return <>{childrenWithProps}</>;
};

export default CheckoutFlowManager;
