// Test file to debug checkout step navigation
// Add this to browser console to test step navigation

// Test function to check current checkout state
function checkCheckoutState() {
  const state = window.store?.getState?.();
  if (state?.checkout) {
    console.log('Current Checkout State:', {
      currentStep: state.checkout.currentStep,
      selectedDeliveryOption: state.checkout.selectedDeliveryOption,
      shippingData: !!state.checkout.shippingData,
      orderId: state.checkout.orderId,
      isProcessing: state.checkout.isProcessing,
      error: state.checkout.error
    });
  } else {
    console.log('Checkout state not found');
  }
}

// Test function to manually advance to payment step
function forcePaymentStep() {
  if (window.store) {
    window.store.dispatch({
      type: 'checkout/setCurrentStep',
      payload: 'payment'
    });
    console.log('Forced navigation to payment step');
    checkCheckoutState();
  }
}

// Test function to manually set delivery option
function setTestDeliveryOption() {
  if (window.store) {
    window.store.dispatch({
      type: 'checkout/setSelectedDeliveryOption',
      payload: 'standard'
    });
    console.log('Set test delivery option');
    checkCheckoutState();
  }
}

// Export functions for testing
window.checkCheckoutState = checkCheckoutState;
window.forcePaymentStep = forcePaymentStep;
window.setTestDeliveryOption = setTestDeliveryOption;

console.log('Checkout debug functions loaded. Available commands:');
console.log('- checkCheckoutState() - Check current state');
console.log('- forcePaymentStep() - Force navigation to payment');
console.log('- setTestDeliveryOption() - Set a test delivery option');
