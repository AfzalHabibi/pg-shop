import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import api from "../../api/axiosInstance"

// Types
export interface BillingAddress {
  email: string
  firstName: string
  lastName: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  postalCode: string
  country: string
}

export interface PaymentItem {
  name: string
  quantity: string
  basePriceMoney: {
    amount: number
    currency: string
  }
}

export interface CreatePaymentRequest {
  sourceId: string
  amount: number
  currency: string
  orderId: string
  userId?: string
  billingAddress: BillingAddress
  items?: PaymentItem[]
}

export interface PaymentResponse {
  success: boolean
  payment?: {
    id: number
    orderId: number
    amount: number
    status: string
    transactionId: string
    squarePaymentId: string
    squareReceiptUrl?: string
    cardLast4?: string
    cardBrand?: string
  }
  squarePayment?: any
  squareCustomer?: any
  squareOrder?: any
  dashboardInfo?: {
    message: string
    dashboardUrl: string
  }
  error?: string
  details?: any[]
}

export interface PaymentState {
  isLoading: boolean
  isProcessing: boolean
  error: string | null
  currentPayment: PaymentResponse | null
  paymentHistory: PaymentResponse[]
  squareInitialized: boolean
}

const initialState: PaymentState = {
  isLoading: false,
  isProcessing: false,
  error: null,
  currentPayment: null,
  paymentHistory: [],
  squareInitialized: false,
}

// Async thunks
export const testSquareConnection = createAsyncThunk("payment/testConnection", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/payments/square/test")
    return response.data
  } catch (error: any) {
    return rejectWithValue(error.response?.data || error.message)
  }
})

export const createSquarePayment = createAsyncThunk(
  "payment/createSquarePayment",
  async (paymentData: CreatePaymentRequest, { rejectWithValue }) => {
    try {
      const response = await api.post("/payments/square/create", paymentData)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message)
    }
  },
)

export const getPaymentDetails = createAsyncThunk(
  "payment/getPaymentDetails",
  async (paymentId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/payments/square/payment/${paymentId}`)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message)
    }
  },
)

export const refundPayment = createAsyncThunk(
  "payment/refundPayment",
  async ({ paymentId, amount, reason }: { paymentId: string; amount: number; reason: string }, { rejectWithValue }) => {
    try {
      const response = await api.post("/payments/square/refund", {
        paymentId,
        amount,
        reason,
      })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message)
    }
  },
)

// Slice
const paymentSlice = createSlice({
  name: "payment",
  initialState,
  reducers: {
    clearPaymentError: (state) => {
      state.error = null
    },
    clearCurrentPayment: (state) => {
      state.currentPayment = null
    },
    setSquareInitialized: (state, action: PayloadAction<boolean>) => {
      state.squareInitialized = action.payload
    },
    resetPaymentState: (state) => {
      state.isLoading = false
      state.isProcessing = false
      state.error = null
      state.currentPayment = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Test Square Connection
      .addCase(testSquareConnection.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(testSquareConnection.fulfilled, (state) => {
        state.isLoading = false
        state.error = null
      })
      .addCase(testSquareConnection.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

      // Create Square Payment
      .addCase(createSquarePayment.pending, (state) => {
        state.isProcessing = true
        state.error = null
      })
      .addCase(createSquarePayment.fulfilled, (state, action) => {
        state.isProcessing = false
        state.currentPayment = action.payload
        state.paymentHistory.push(action.payload)
        state.error = null
      })
      .addCase(createSquarePayment.rejected, (state, action) => {
        state.isProcessing = false
        state.error = action.payload as string
      })

      // Get Payment Details
      .addCase(getPaymentDetails.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getPaymentDetails.fulfilled, (state, action) => {
        state.isLoading = false
        // Update current payment if it matches
        if (state.currentPayment?.payment?.squarePaymentId === action.payload.payment?.id) {
          state.currentPayment = { ...state.currentPayment, ...action.payload }
        }
      })
      .addCase(getPaymentDetails.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

      // Refund Payment
      .addCase(refundPayment.pending, (state) => {
        state.isProcessing = true
      })
      .addCase(refundPayment.fulfilled, (state, action) => {
        state.isProcessing = false
        // Update payment status to refunded
        if (state.currentPayment) {
          state.currentPayment.payment = {
            ...state.currentPayment.payment!,
            status: "REFUNDED",
          }
        }
      })
      .addCase(refundPayment.rejected, (state, action) => {
        state.isProcessing = false
        state.error = action.payload as string
      })
  },
})

export const { clearPaymentError, clearCurrentPayment, setSquareInitialized, resetPaymentState } = paymentSlice.actions

export default paymentSlice.reducer
