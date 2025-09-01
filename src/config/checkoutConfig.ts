// Checkout System Configuration
// This file centralizes all checkout-related configuration

export interface CheckoutConfig {
  steps: CheckoutStepConfig[];
  payment: PaymentConfig;
  shipping: ShippingConfig;
  validation: ValidationConfig;
  ui: UIConfig;
  api: APIConfig;
}

export interface CheckoutStepConfig {
  id: string;
  name: string;
  title: string;
  description: string;
  required: boolean;
  validationRules: ValidationRule[];
  allowBack: boolean;
  allowSkip: boolean;
}

export interface PaymentConfig {
  methods: PaymentMethod[];
  defaultMethod: string;
  squareConfig: SquareConfig;
  testMode: boolean;
}

export interface ShippingConfig {
  providers: ShippingProvider[];
  defaultProvider: string;
  fallbackRates: ShippingRate[];
  freeShippingThreshold: number;
  shippoConfig: ShippoConfig;
}

export interface ValidationConfig {
  addressValidation: boolean;
  stockValidation: boolean;
  priceValidation: boolean;
  couponValidation: boolean;
  timeouts: TimeoutConfig;
}

export interface UIConfig {
  theme: 'light' | 'dark' | 'auto';
  animations: boolean;
  progressIndicator: boolean;
  autosave: boolean;
  stepNavigation: boolean;
}

export interface APIConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

// Main configuration object
export const checkoutConfig: CheckoutConfig = {
  steps: [
    {
      id: 'CART',
      name: 'Cart',
      title: 'Shopping Cart',
      description: 'Review your items',
      required: true,
      validationRules: [
        { field: 'items', rule: 'required', message: 'Cart cannot be empty' },
        { field: 'items', rule: 'minLength', value: 1, message: 'At least one item required' }
      ],
      allowBack: false,
      allowSkip: false
    },
    {
      id: 'CHECKOUT_INFO_COLLECTED',
      name: 'Information',
      title: 'Shipping Information',
      description: 'Enter your shipping details',
      required: true,
      validationRules: [
        { field: 'firstName', rule: 'required', message: 'First name is required' },
        { field: 'lastName', rule: 'required', message: 'Last name is required' },
        { field: 'addressLine1', rule: 'required', message: 'Address is required' },
        { field: 'city', rule: 'required', message: 'City is required' },
        { field: 'state', rule: 'required', message: 'State is required' },
        { field: 'postalCode', rule: 'required', message: 'Postal code is required' },
        { field: 'postalCode', rule: 'pattern', value: /^\d{5}(-\d{4})?$/, message: 'Invalid postal code' },
        { field: 'email', rule: 'email', message: 'Valid email is required' },
        { field: 'phoneNumber', rule: 'phone', message: 'Valid phone number is required' }
      ],
      allowBack: true,
      allowSkip: false
    },
    {
      id: 'SHIPPING_RATES_QUOTED',
      name: 'Shipping',
      title: 'Shipping Method',
      description: 'Choose your shipping option',
      required: true,
      validationRules: [
        { field: 'selectedShippingRate', rule: 'required', message: 'Please select a shipping method' }
      ],
      allowBack: true,
      allowSkip: false
    },
    {
      id: 'COUPON_APPLIED',
      name: 'Coupon',
      title: 'Discount Code',
      description: 'Apply discount codes (optional)',
      required: false,
      validationRules: [],
      allowBack: true,
      allowSkip: true
    },
    {
      id: 'PAYMENT_AUTHORIZED',
      name: 'Payment',
      title: 'Payment Information',
      description: 'Enter your payment details',
      required: true,
      validationRules: [
        { field: 'paymentMethod', rule: 'required', message: 'Payment method is required' },
        { field: 'billingAddress', rule: 'required', message: 'Billing address is required' }
      ],
      allowBack: true,
      allowSkip: false
    },
    {
      id: 'ORDER_PLACED',
      name: 'Confirmation',
      title: 'Order Confirmation',
      description: 'Your order has been placed',
      required: false,
      validationRules: [],
      allowBack: false,
      allowSkip: false
    },
    {
      id: 'LABEL_PURCHASED',
      name: 'Shipping Label',
      title: 'Shipping Label Created',
      description: 'Shipping label has been generated',
      required: false,
      validationRules: [],
      allowBack: false,
      allowSkip: true
    },
    {
      id: 'FULFILLED',
      name: 'Fulfilled',
      title: 'Order Fulfilled',
      description: 'Your order has been shipped',
      required: false,
      validationRules: [],
      allowBack: false,
      allowSkip: false
    }
  ],

  payment: {
    methods: [
      {
        id: 'card',
        name: 'Credit Card',
        icon: 'credit-card',
        description: 'Pay with credit or debit card',
        enabled: true,
        testCards: {
          success: '4111 1111 1111 1111',
          decline: '4000 0000 0000 0002',
          insufficientFunds: '4000 0000 0000 9995'
        }
      },
      {
        id: 'digital_wallet',
        name: 'Digital Wallet',
        icon: 'smartphone',
        description: 'Pay with Apple Pay, Google Pay, etc.',
        enabled: true
      },
      {
        id: 'ach',
        name: 'Bank Transfer',
        icon: 'building-2',
        description: 'Pay directly from your bank account',
        enabled: false
      }
    ],
    defaultMethod: 'card',
    squareConfig: {
      applicationId: import.meta.env.VITE_SQUARE_APPLICATION_ID || '',
      locationId: import.meta.env.VITE_SQUARE_LOCATION_ID || '',
      environment: import.meta.env.VITE_ENVIRONMENT === 'production' ? 'production' : 'sandbox'
    },
    testMode: import.meta.env.VITE_ENVIRONMENT !== 'production'
  },

  shipping: {
    providers: [
      {
        id: 'usps',
        name: 'USPS',
        description: 'United States Postal Service',
        enabled: true,
        icon: 'truck'
      },
      {
        id: 'ups',
        name: 'UPS',
        description: 'United Parcel Service',
        enabled: true,
        icon: 'truck'
      },
      {
        id: 'fedex',
        name: 'FedEx',
        description: 'Federal Express',
        enabled: true,
        icon: 'truck'
      }
    ],
    defaultProvider: 'usps',
    fallbackRates: [
      {
        id: 'fallback_standard',
        servicelevel: { name: 'Standard Shipping' },
        amount: '9.99',
        currency: 'USD',
        duration_terms: '5-7 business days',
        provider: 'fallback'
      },
      {
        id: 'fallback_express',
        servicelevel: { name: 'Express Shipping' },
        amount: '19.99',
        currency: 'USD',
        duration_terms: '2-3 business days',
        provider: 'fallback'
      }
    ],
    freeShippingThreshold: 75.00,
    shippoConfig: {
      apiUrl: 'https://api.goshippo.com/v1',
      timeout: 30000,
      retryAttempts: 3
    }
  },

  validation: {
    addressValidation: true,
    stockValidation: true,
    priceValidation: true,
    couponValidation: true,
    timeouts: {
      apiCall: 30000,
      paymentProcessing: 60000,
      shippingRates: 45000,
      orderCreation: 30000
    }
  },

  ui: {
    theme: 'auto',
    animations: true,
    progressIndicator: true,
    autosave: true,
    stepNavigation: true
  },

  api: {
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000
  }
};

// Validation rules interface
export interface ValidationRule {
  field: string;
  rule: 'required' | 'email' | 'phone' | 'pattern' | 'minLength' | 'maxLength' | 'min' | 'max';
  value?: any;
  message: string;
}

// Payment method interface
export interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  description: string;
  enabled: boolean;
  testCards?: {
    success: string;
    decline: string;
    insufficientFunds: string;
  };
}

// Shipping provider interface
export interface ShippingProvider {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  icon: string;
}

// Square configuration
export interface SquareConfig {
  applicationId: string;
  locationId: string;
  environment: 'sandbox' | 'production';
}

// Shippo configuration
export interface ShippoConfig {
  apiUrl: string;
  timeout: number;
  retryAttempts: number;
}

// Timeout configuration
export interface TimeoutConfig {
  apiCall: number;
  paymentProcessing: number;
  shippingRates: number;
  orderCreation: number;
}

// Shipping rate interface
export interface ShippingRate {
  id: string;
  servicelevel: {
    name: string;
  };
  amount: string;
  currency: string;
  duration_terms: string;
  provider: string;
}

// Helper functions for configuration
export const getStepConfig = (stepId: string): CheckoutStepConfig | undefined => {
  return checkoutConfig.steps.find(step => step.id === stepId);
};

export const getNextStep = (currentStep: string): string | null => {
  const currentIndex = checkoutConfig.steps.findIndex(step => step.id === currentStep);
  if (currentIndex === -1 || currentIndex === checkoutConfig.steps.length - 1) {
    return null;
  }
  return checkoutConfig.steps[currentIndex + 1].id;
};

export const getPreviousStep = (currentStep: string): string | null => {
  const currentIndex = checkoutConfig.steps.findIndex(step => step.id === currentStep);
  if (currentIndex <= 0) {
    return null;
  }
  
  // Find the previous step that allows going back
  for (let i = currentIndex - 1; i >= 0; i--) {
    if (checkoutConfig.steps[i].allowBack) {
      return checkoutConfig.steps[i].id;
    }
  }
  
  return null;
};

export const validateStep = (stepId: string, data: any): ValidationResult => {
  const stepConfig = getStepConfig(stepId);
  if (!stepConfig) {
    return { isValid: false, errors: ['Invalid step'] };
  }

  const errors: string[] = [];

  for (const rule of stepConfig.validationRules) {
    const value = data[rule.field];
    
    switch (rule.rule) {
      case 'required':
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          errors.push(rule.message);
        }
        break;
        
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push(rule.message);
        }
        break;
        
      case 'phone':
        if (value && !/^\+?[\d\s\-\(\)]{10,}$/.test(value)) {
          errors.push(rule.message);
        }
        break;
        
      case 'pattern':
        if (value && rule.value && !rule.value.test(value)) {
          errors.push(rule.message);
        }
        break;
        
      case 'minLength':
        if (value && value.length < rule.value) {
          errors.push(rule.message);
        }
        break;
        
      case 'maxLength':
        if (value && value.length > rule.value) {
          errors.push(rule.message);
        }
        break;
        
      case 'min':
        if (value && parseFloat(value) < rule.value) {
          errors.push(rule.message);
        }
        break;
        
      case 'max':
        if (value && parseFloat(value) > rule.value) {
          errors.push(rule.message);
        }
        break;
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Configuration for different environments
export const getEnvironmentConfig = (environment: 'development' | 'staging' | 'production') => {
  const baseConfig = { ...checkoutConfig };
  
  switch (environment) {
    case 'development':
      baseConfig.payment.testMode = true;
      baseConfig.validation.addressValidation = false;
      baseConfig.api.timeout = 60000;
      break;
      
    case 'staging':
      baseConfig.payment.testMode = true;
      baseConfig.validation.addressValidation = true;
      break;
      
    case 'production':
      baseConfig.payment.testMode = false;
      baseConfig.validation.addressValidation = true;
      baseConfig.ui.animations = true;
      break;
  }
  
  return baseConfig;
};

// Feature flags
export const featureFlags = {
  enableCouponStep: false, // Integrated into delivery step
  enableShippingLabelPurchase: true,
  enableAddressValidation: true,
  enableInventoryValidation: true,
  enablePaymentWebhooks: true,
  enableShippingWebhooks: true,
  enableOrderTracking: true,
  enableEmailNotifications: true,
  enableSMSNotifications: false,
  enableGiftCards: true,
  enableStoreCredit: false,
  enableSubscriptions: false,
  enableMultipleAddresses: false,
  enableGuestCheckout: true,
  enableSavedAddresses: true,
  enableWishlistIntegration: true,
  enableReviewsIntegration: true,
  enableLoyaltyPoints: false,
  enableAnalytics: true,
  enableA11yFeatures: true,
  enableMobileOptimizations: true,
  enablePWAFeatures: false
};

// Error messages
export const errorMessages = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  VALIDATION_ERROR: 'Please check your information and try again.',
  PAYMENT_ERROR: 'Payment processing failed. Please try again.',
  INVENTORY_ERROR: 'Some items are no longer available.',
  SHIPPING_ERROR: 'Unable to calculate shipping. Please try again.',
  COUPON_ERROR: 'Invalid or expired coupon code.',
  SERVER_ERROR: 'Server error. Please try again later.',
  AUTHENTICATION_ERROR: 'Please log in to continue.',
  AUTHORIZATION_ERROR: 'You are not authorized to perform this action.',
  ADDRESS_VALIDATION_ERROR: 'Please verify your address information.',
  RATE_LIMIT_ERROR: 'Too many requests. Please wait and try again.'
};

// Success messages
export const successMessages = {
  ORDER_CREATED: 'Your order has been successfully placed!',
  PAYMENT_PROCESSED: 'Payment processed successfully.',
  SHIPPING_CALCULATED: 'Shipping rates updated.',
  COUPON_APPLIED: 'Coupon code applied successfully.',
  ADDRESS_SAVED: 'Address saved successfully.',
  NEWSLETTER_SUBSCRIBED: 'Successfully subscribed to newsletter.',
  ACCOUNT_CREATED: 'Account created successfully.',
  LOGIN_SUCCESS: 'Welcome back!',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.'
};

export default checkoutConfig;
