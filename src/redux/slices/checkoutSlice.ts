import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

// Types for Checkout State Machine
export type CheckoutStep = "cart" | "shipping" | "delivery" | "payment"

export interface ShippingFormData {
  firstName: string
  lastName: string
  email: string
  contactNumber: string
  Country: string
  state: string
  city: string
  addressLine1: string
  addressLine2?: string
  zipCode: string
  dateOfBirth?: string
  timezone?: string
  language?: string
}

export interface DeliveryOption {
  title: string
  desc: string
  value: string
  price: number
  estimatedDays?: number
  carrier?: string
  service?: string
  rateId?: string
}

export interface OrderDetails {
  id: string
  orderNumber: string
  totalAmount: number
  subtotal: number
  taxAmount: number
  shippingAmount: number
  discountAmount: number
  status: string
}

export interface CheckoutState {
  // Current step in checkout process
  currentStep: CheckoutStep
  
  // Shipping information
  shippingData: ShippingFormData | null
  shippingAddressId: string | null
  
  // Delivery options and selection
  deliveryOptions: DeliveryOption[]
  selectedDeliveryOption: string | null
  shippingRates: any[]
  selectedShippingRate: any | null
  deliveryCharges: number
  isLoadingRates: boolean
  
  // Order creation
  orderId: string | null
  shipmentId: string | null
  orderDetails: OrderDetails | null
  isCreatingOrder: boolean
  
  // Payment
  paymentMethod: "card" | "bank"
  paymentCompleted: boolean
  
  // Error handling
  error: string | null
  validationErrors: Record<string, string>
  
  // UI state
  isProcessing: boolean
  canProceedToNext: boolean
  isSubmitting: boolean
  emailSent: boolean
  
  // Progress tracking
  completedSteps: CheckoutStep[]
  stepData: Record<CheckoutStep, any>
}

const initialState: CheckoutState = {
  currentStep: "cart",
  shippingData: null,
  shippingAddressId: null,
  deliveryOptions: [],
  selectedDeliveryOption: null,
  shippingRates: [],
  selectedShippingRate: null,
  deliveryCharges: 0,
  isLoadingRates: false,
  orderId: null,
  shipmentId: null,
  orderDetails: null,
  isCreatingOrder: false,
  paymentMethod: "card",
  paymentCompleted: false,
  error: null,
  validationErrors: {},
  isProcessing: false,
  canProceedToNext: false,
  isSubmitting: false,
  emailSent: false,
  completedSteps: [],
  stepData: {
    cart: {},
    shipping: {},
    delivery: {},
    payment: {}
  }
}

// Country mapping for API compatibility
const COUNTRY_ISO_MAP: Record<string, string> = {
  "USA": "US",
  "PAK": "PK", 
  "CAN": "CA",
  "GBR": "GB",
  "AUS": "AU"
}

// Async thunks for checkout operations
export const fetchShippingRates = createAsyncThunk(
  "checkout/fetchShippingRates",
  async ({ shippingData, cartItems }: { shippingData: ShippingFormData, cartItems: any[] }, { rejectWithValue }) => {
    try {
      const isoCountry = COUNTRY_ISO_MAP[shippingData.Country] || 'US'
      const payload = {
        toAddress: {
          name: `${shippingData.firstName} ${shippingData.lastName}`,
          street1: shippingData.addressLine1,
          street2: shippingData.addressLine2 || "",
          city: shippingData.city,
          state: shippingData.state,
          zip: shippingData.zipCode,
          country: isoCountry,
          phone: shippingData.contactNumber || "",
          email: shippingData.email || "",
          company: "",
          isDefault: true,
        },
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
        })),
      }

      const response = await api.post("/shipping/rates/checkout", payload)
      return response.data.data
    } catch (error: any) {
      // Enhanced error handling to preserve detailed Shippo error messages
      let errorMessage = "Failed to fetch shipping rates"
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
        
        // If it's a Shippo error, enhance the message for better UX
        if (errorMessage.includes("Shipping Error:") || errorMessage.includes("Shippo Error:")) {
          const shippoError = errorMessage.replace("Shipping Error: ", "").replace("Shippo Error: ", "")
          
          // Check for specific common errors and provide user-friendly messages
          if (shippoError.includes("Weight is out of allowable range") || 
              shippoError.includes("exceeds the maximum allowed")) {
            errorMessage = "The total weight of your order exceeds shipping limits. Please contact support for assistance with large orders."
          } else if (shippoError.includes("doesn't support one or more shipment options")) {
            errorMessage = "Some shipping carriers don't support delivery to your location. We're working to find available shipping options."
          } else if (shippoError.includes("doesn't support shipments to inside of the US")) {
            errorMessage = "The selected shipping service doesn't support delivery to your location. Please try a different address or contact support."
          } else {
            // For other Shippo errors, show a more user-friendly version
            const firstError = shippoError.split(';')[0].trim()
            errorMessage = `Shipping service unavailable: ${firstError}. Please try a different address or contact support.`
          }
        }
      } else if (error.message) {
        errorMessage = error.message
      }
      
      return rejectWithValue(errorMessage)
    }
  }
)

export const createShippingAddress = createAsyncThunk(
  "checkout/createShippingAddress",
  async (shippingData: ShippingFormData, { rejectWithValue }) => {
    try {
      const isoCountry = COUNTRY_ISO_MAP[shippingData.Country] || 'US'
      const addressPayload = {
        name: `${shippingData.firstName} ${shippingData.lastName}`,
        street1: shippingData.addressLine1,
        street2: shippingData.addressLine2 || "",
        city: shippingData.city,
        state: shippingData.state,
        zip: shippingData.zipCode,
        country: isoCountry,
        phone: shippingData.contactNumber || "",
        email: shippingData.email || "",
        company: "",
        isDefault: false,
      }

      const response = await api.post("/shipping/addresses", addressPayload)
      return response.data.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to create shipping address")
    }
  }
)

export const createOrder = createAsyncThunk(
  "checkout/createOrder", 
  async ({ 
    cartItems, 
    shippingData, 
    subtotal, 
    taxAmount, 
    shippingAmount, 
    totalAmount 
  }: {
    cartItems: any[]
    shippingData: ShippingFormData
    subtotal: number
    taxAmount: number
    shippingAmount: number
    totalAmount: number
  }, { rejectWithValue }) => {
    try {
      const isoCountry = COUNTRY_ISO_MAP[shippingData.Country] || 'US'
      const addressPayload = {
        name: `${shippingData.firstName} ${shippingData.lastName}`,
        street1: shippingData.addressLine1,
        street2: shippingData.addressLine2 || "",
        city: shippingData.city,
        state: shippingData.state,
        zip: shippingData.zipCode,
        country: isoCountry,
        phone: shippingData.contactNumber || "",
        email: shippingData.email || "",
        company: "",
        isDefault: false,
      }

      const orderPayload = {
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
          price: item.price,
          discount: item.discount || 0,
        })),
        shippingAddress: addressPayload,
        billingAddress: addressPayload,
        subtotal,
        taxAmount,
        shippingAmount,
        totalAmount,
      }

      const response = await api.post("/order", orderPayload)
      return response.data.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to create order")
    }
  }
)

export const createShipment = createAsyncThunk(
  "checkout/createShipment",
  async ({ 
    orderId, 
    toAddressId, 
    cartItems, 
    selectedOption 
  }: {
    orderId: string
    toAddressId: string
    cartItems: any[]
    selectedOption: string
  }, { rejectWithValue }) => {
    try {
      const shipmentPayload = {
        orderId,
        toAddressId,
        items: cartItems.map((item) => ({
          variantId: item.id || item.variantId,
          quantity: item.quantity,
        })),
        carrierAccounts: ["usps", "fedex"],
        serviceLevels: [selectedOption === "express" ? "usps_priority" : "fedex_ground"],
        async: false,
        metadata: `Order #${orderId}`,
        signatureConfirmation: true,
      }

      const response = await api.post("/shipping/shipments", shipmentPayload)
      return response.data.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to create shipment")
    }
  }
)

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    // Step navigation
    setCurrentStep: (state, action: PayloadAction<CheckoutStep>) => {
      state.currentStep = action.payload
      localStorage.setItem("checkoutActiveStep", action.payload)
    },
    
    completeStep: (state, action: PayloadAction<{ step: CheckoutStep, data?: any }>) => {
      const { step, data } = action.payload
      if (!state.completedSteps.includes(step)) {
        state.completedSteps.push(step)
      }
      if (data) {
        state.stepData[step] = data
      }
    },
    
    // Shipping data management
    setShippingData: (state, action: PayloadAction<ShippingFormData>) => {
      state.shippingData = action.payload
      localStorage.setItem("checkoutShippingData", JSON.stringify(action.payload))
    },
    
    setShippingAddressId: (state, action: PayloadAction<string>) => {
      state.shippingAddressId = action.payload
    },
    
    // Delivery selection
    setSelectedDeliveryOption: (state, action: PayloadAction<string>) => {
      state.selectedDeliveryOption = action.payload
      
      // Update delivery charges based on selection
      const option = state.deliveryOptions.find(opt => opt.value === action.payload)
      if (option) {
        state.deliveryCharges = option.price
      }
      
      // Find matching rate if available
      if (state.shippingRates.length > 0) {
        let matchingRate = null
        
        if (action.payload === "express") {
          matchingRate = state.shippingRates.find(rate => 
            rate.attributes?.includes("FASTEST") ||
            rate.service?.toLowerCase().includes("express") ||
            rate.service?.toLowerCase().includes("priority")
          ) || state.shippingRates[0]
        } else if (action.payload === "standard") {
          matchingRate = state.shippingRates.find(rate =>
            rate.service?.toLowerCase().includes("ground") ||
            rate.service?.toLowerCase().includes("standard")
          ) || state.shippingRates[1] || state.shippingRates[0]
        } else if (action.payload === "economy") {
          matchingRate = state.shippingRates.find(rate =>
            rate.attributes?.includes("CHEAPEST")
          ) || state.shippingRates[state.shippingRates.length - 1] || state.shippingRates[0]
        }
        
        if (matchingRate) {
          state.selectedShippingRate = matchingRate
          state.deliveryCharges = parseFloat(matchingRate.amount) || 0
        }
      }
    },
    
    setShippingRates: (state, action: PayloadAction<any[]>) => {
      state.shippingRates = action.payload
    },
    
    setSelectedShippingRate: (state, action: PayloadAction<any>) => {
      state.selectedShippingRate = action.payload
      if (action.payload?.amount) {
        state.deliveryCharges = parseFloat(action.payload.amount)
      }
    },
    
    setDeliveryCharges: (state, action: PayloadAction<number>) => {
      state.deliveryCharges = action.payload
    },
    
    // Order management
    setOrderId: (state, action: PayloadAction<string>) => {
      state.orderId = action.payload
    },
    
    setShipmentId: (state, action: PayloadAction<string>) => {
      state.shipmentId = action.payload
    },
    
    setOrderDetails: (state, action: PayloadAction<OrderDetails>) => {
      state.orderDetails = action.payload
    },
    
    // Payment
    setPaymentMethod: (state, action: PayloadAction<"card" | "bank">) => {
      state.paymentMethod = action.payload
    },
    
    setPaymentCompleted: (state, action: PayloadAction<boolean>) => {
      state.paymentCompleted = action.payload
    },
    
    // Error handling
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    
    clearError: (state) => {
      state.error = null
    },
    
    setValidationError: (state, action: PayloadAction<{ field: string, message: string }>) => {
      state.validationErrors[action.payload.field] = action.payload.message
    },
    
    clearValidationError: (state, action: PayloadAction<string>) => {
      delete state.validationErrors[action.payload]
    },
    
    clearAllValidationErrors: (state) => {
      state.validationErrors = {}
    },
    
    // UI state
    setIsProcessing: (state, action: PayloadAction<boolean>) => {
      state.isProcessing = action.payload
    },
    
    setCanProceedToNext: (state, action: PayloadAction<boolean>) => {
      state.canProceedToNext = action.payload
    },
    
    setIsSubmitting: (state, action: PayloadAction<boolean>) => {
      state.isSubmitting = action.payload
    },
    
    setEmailSent: (state, action: PayloadAction<boolean>) => {
      state.emailSent = action.payload
    },
    
    // Reset checkout state
    resetCheckout: (state) => {
      Object.assign(state, initialState)
      localStorage.removeItem("checkoutActiveStep")
      localStorage.removeItem("checkoutShippingData")
    },
    
    // Initialize from localStorage
    initializeFromStorage: (state) => {
      const savedStep = localStorage.getItem("checkoutActiveStep") as CheckoutStep
      const savedShippingData = localStorage.getItem("checkoutShippingData")
      
      if (savedStep && ["cart", "shipping", "delivery", "payment"].includes(savedStep)) {
        state.currentStep = savedStep
      }
      
      if (savedShippingData) {
        try {
          state.shippingData = JSON.parse(savedShippingData)
        } catch (error) {
          console.error("Failed to parse saved shipping data:", error)
        }
      }
    }
  },
  
  extraReducers: (builder) => {
    // Fetch shipping rates
    builder
      .addCase(fetchShippingRates.pending, (state) => {
        state.isLoadingRates = true
        state.error = null
        state.deliveryOptions = []
      })
      .addCase(fetchShippingRates.fulfilled, (state, action) => {
        state.isLoadingRates = false
        if (action.payload?.rates && Array.isArray(action.payload.rates)) {
          state.shippingRates = action.payload.rates
          
          // Convert shipping rates to delivery options
          state.deliveryOptions = action.payload.rates.map((rate: any) => {
            let optionType = "standard"
            let description = `${rate.carrier} ${rate.service}`
            
            // Determine option type based on service attributes
            if (rate.attributes?.includes("FASTEST") || 
                rate.service?.toLowerCase().includes("express") ||
                rate.service?.toLowerCase().includes("priority") ||
                rate.service?.toLowerCase().includes("overnight") ||
                rate.service?.toLowerCase().includes("next")) {
              optionType = "express"
              description = `Express delivery via ${rate.carrier}`
            } else if (rate.attributes?.includes("CHEAPEST") ||
                       rate.service?.toLowerCase().includes("ground") ||
                       rate.service?.toLowerCase().includes("standard")) {
              optionType = rate.attributes?.includes("CHEAPEST") ? "economy" : "standard"
              description = optionType === "economy" ? 
                `Economy shipping via ${rate.carrier}` : 
                `Standard delivery via ${rate.carrier}`
            }
            
            return {
              title: `${rate.carrier.toUpperCase()} ${rate.service}`,
              desc: `${description} - Est. ${rate.estimatedDays || 'N/A'} days`,
              value: `${rate.carrier}_${rate.service}`.toLowerCase().replace(/\s+/g, '_'),
              price: parseFloat(rate.amount) || 0,
              estimatedDays: parseInt(rate.estimatedDays) || 5,
              carrier: rate.carrier,
              service: rate.service,
              rateId: rate.id
            }
          })
          
          state.error = null
        } else {
          state.shippingRates = []
          state.deliveryOptions = []
          state.error = "No shipping rates found for this address"
        }
      })
      .addCase(fetchShippingRates.rejected, (state, action) => {
        state.isLoadingRates = false
        state.error = action.payload as string
        state.shippingRates = []
        state.deliveryOptions = []
      })
      
    // Create shipping address
      .addCase(createShippingAddress.pending, (state) => {
        state.isProcessing = true
        state.error = null
      })
      .addCase(createShippingAddress.fulfilled, (state, action) => {
        state.isProcessing = false
        state.shippingAddressId = action.payload.address?.id || null
        state.error = null
      })
      .addCase(createShippingAddress.rejected, (state, action) => {
        state.isProcessing = false
        state.error = action.payload as string
      })
      
    // Create order
      .addCase(createOrder.pending, (state) => {
        state.isCreatingOrder = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isCreatingOrder = false
        state.orderId = action.payload.id
        state.orderDetails = {
          id: action.payload.id,
          orderNumber: action.payload.orderNumber,
          totalAmount: action.payload.totalAmount,
          subtotal: action.payload.subtotal,
          taxAmount: action.payload.taxAmount,
          shippingAmount: action.payload.shippingAmount,
          discountAmount: action.payload.discountAmount || 0,
          status: action.payload.status
        }
        state.error = null
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isCreatingOrder = false
        state.error = action.payload as string
      })
      
    // Create shipment
      .addCase(createShipment.pending, (state) => {
        state.isProcessing = true
        state.error = null
      })
      .addCase(createShipment.fulfilled, (state, action) => {
        state.isProcessing = false
        state.shipmentId = action.payload.id
        state.error = null
      })
      .addCase(createShipment.rejected, (state, action) => {
        state.isProcessing = false
        state.error = action.payload as string
      })
  }
})

export const {
  setCurrentStep,
  completeStep,
  setShippingData,
  setShippingAddressId,
  setSelectedDeliveryOption,
  setShippingRates,
  setSelectedShippingRate,
  setDeliveryCharges,
  setOrderId,
  setShipmentId,
  setOrderDetails,
  setPaymentMethod,
  setPaymentCompleted,
  setError,
  clearError,
  setValidationError,
  clearValidationError,
  clearAllValidationErrors,
  setIsProcessing,
  setCanProceedToNext,
  setIsSubmitting,
  setEmailSent,
  resetCheckout,
  initializeFromStorage
} = checkoutSlice.actions

export default checkoutSlice.reducer
