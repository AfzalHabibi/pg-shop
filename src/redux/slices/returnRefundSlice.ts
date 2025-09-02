import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  Return,
  Refund,
  CreateReturnRequest,
  CreateRefundRequest,
  ReturnFilters,
  RefundFilters,
  Order
} from '../../types/returnRefund';
import { returnApi, refundApi } from '../../api/returnRefundApi';
import api from '../../api/axiosInstance';
import { toast } from 'react-toastify';

interface ReturnRefundState {
  // Returns
  returns: Return[];
  currentReturn: Return | null;
  userReturns: Return[];
  
  // Refunds
  refunds: Refund[];
  currentRefund: Refund | null;
  
  // Orders (for return/refund selection)
  userOrders: Order[];
  selectedOrder: Order | null;
  
  // Return eligibility and shipping
  returnEligibility: any | null;
  shippingOptions: any[] | null;
  
  // Loading states
  loading: boolean;
  returnsLoading: boolean;
  refundsLoading: boolean;
  ordersLoading: boolean;
  submitting: boolean;
  checkingEligibility: boolean;
  loadingShippingOptions: boolean;
  
  // Error states
  error: string | null;
  returnError: string | null;
  refundError: string | null;
  orderError: string | null;
  squareRefundError: string | null;
  eligibilityError: string | null;
  shippingError: string | null;
  
  // Pagination & Filters
  returnFilters: ReturnFilters;
  refundFilters: RefundFilters;
  returnsPagination: {
    page: number;
    limit: number;
    total: number;
  };
  refundsPagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const initialState: ReturnRefundState = {
  returns: [],
  currentReturn: null,
  userReturns: [],
  refunds: [],
  currentRefund: null,
  userOrders: [],
  selectedOrder: null,
  returnEligibility: null,
  shippingOptions: null,
  loading: false,
  returnsLoading: false,
  refundsLoading: false,
  ordersLoading: false,
  submitting: false,
  checkingEligibility: false,
  loadingShippingOptions: false,
  error: null,
  returnError: null,
  refundError: null,
  orderError: null,
  squareRefundError: null,
  eligibilityError: null,
  shippingError: null,
  returnFilters: {
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  refundFilters: {
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  returnsPagination: {
    page: 1,
    limit: 10,
    total: 0
  },
  refundsPagination: {
    page: 1,
    limit: 10,
    total: 0
  }
};

// Async Thunks for Returns
export const checkReturnEligibility = createAsyncThunk(
  'returnRefund/checkReturnEligibility',
  async (orderId: number, { rejectWithValue }) => {
    try {
      const response = await api.post('returns/check-eligibility', { orderId });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check return eligibility');
    }
  }
);

export const getReturnShippingOptions = createAsyncThunk(
  'returnRefund/getReturnShippingOptions',
  async (data: { orderId: number; items: any[]; customerAddress?: any }, { rejectWithValue }) => {
    try {
      const response = await api.post('/api/returns/shipping-options', data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get shipping options');
    }
  }
);

export const createReturn = createAsyncThunk(
  'returnRefund/createReturn',
  async (data: CreateReturnRequest, { rejectWithValue }) => {
    try {
      const response = await returnApi.createReturn(data);
      toast.success('Return request created successfully!');
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create return request';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchUserReturns = createAsyncThunk(
  'returnRefund/fetchUserReturns',
  async ({ userId, filters }: { userId: number; filters?: ReturnFilters }, { rejectWithValue }) => {
    try {
      const response = await returnApi.getReturnsByUserId(userId, filters);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch returns';
      return rejectWithValue(message);
    }
  }
);

export const fetchReturnById = createAsyncThunk(
  'returnRefund/fetchReturnById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await returnApi.getReturnById(id);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch return';
      return rejectWithValue(message);
    }
  }
);

export const updateReturn = createAsyncThunk(
  'returnRefund/updateReturn',
  async ({ id, data }: { id: number; data: Partial<Return> }, { rejectWithValue }) => {
    try {
      const response = await returnApi.updateReturn(id, data);
      if (response.success) {
        toast.success('Return updated successfully');
        return response.data;
      } else {
        toast.error(response.message || 'Failed to update return');
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update return';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Async Thunks for Refunds
export const createRefund = createAsyncThunk(
  'returnRefund/createRefund',
  async (data: CreateRefundRequest, { rejectWithValue }) => {
    try {
      const response = await refundApi.createRefund(data);
      if (response.success) {
        toast.success('Refund request created successfully');
        return response.data;
      } else {
        toast.error(response.message || 'Failed to create refund request');
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to create refund request';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchAllRefunds = createAsyncThunk(
  'returnRefund/fetchAllRefunds',
  async (filters: RefundFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await refundApi.getAllRefunds(filters);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch refunds';
      return rejectWithValue(message);
    }
  }
);

export const fetchRefundById = createAsyncThunk(
  'returnRefund/fetchRefundById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await refundApi.getRefundById(id);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch refund';
      return rejectWithValue(message);
    }
  }
);

export const processRefund = createAsyncThunk(
  'returnRefund/processRefund',
  async ({ id, transactionData }: { id: number; transactionData: any }, { rejectWithValue }) => {
    try {
      const response = await refundApi.processRefund(id, transactionData);
      if (response.success) {
        toast.success('Refund processed successfully');
        return response.data;
      } else {
        toast.error(response.message || 'Failed to process refund');
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to process refund';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

// Async Thunks for Orders
export const fetchUserOrders = createAsyncThunk(
  'returnRefund/fetchUserOrders',
  async (userId: number, { rejectWithValue }) => {
    try {
      // Use direct API call like in orderSlice
      const response = await api.get(`/order/user/${userId}`);
      
      // Handle response format like in orderSlice
      if (response.data?.data?.orders) {
        return response.data.data.orders;
      } else if (response.data?.orders) {
        return response.data.orders;
      } else if (Array.isArray(response.data?.data)) {
        return response.data.data;
      } else if (Array.isArray(response.data)) {
        return response.data;
      }
      
      console.error('fetchUserOrders unexpected response format:', response.data);
      return rejectWithValue('No valid orders data found');
    } catch (error: any) {
      console.error('fetchUserOrders error:', error);
      const message = error.response?.data?.message || error.message || 'Failed to fetch orders';
      return rejectWithValue(message);
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'returnRefund/fetchOrderById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/order/${id}`);
      return response.data.data || response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch order';
      return rejectWithValue(message);
    }
  }
);

const returnRefundSlice = createSlice({
  name: 'returnRefund',
  initialState,
  reducers: {
    // Filter actions
    setReturnFilters: (state, action: PayloadAction<Partial<ReturnFilters>>) => {
      state.returnFilters = { ...state.returnFilters, ...action.payload };
    },
    setRefundFilters: (state, action: PayloadAction<Partial<RefundFilters>>) => {
      state.refundFilters = { ...state.refundFilters, ...action.payload };
    },
    
    // Selection actions
    setSelectedOrder: (state, action: PayloadAction<Order | null>) => {
      state.selectedOrder = action.payload;
    },
    setCurrentReturn: (state, action: PayloadAction<Return | null>) => {
      state.currentReturn = action.payload;
    },
    setCurrentRefund: (state, action: PayloadAction<Refund | null>) => {
      state.currentRefund = action.payload;
    },
    
    // Clear actions
    clearErrors: (state) => {
      state.error = null;
      state.returnError = null;
      state.refundError = null;
      state.orderError = null;
      state.squareRefundError = null;
    },
    setSquareRefundError: (state, action: PayloadAction<string | null>) => {
      state.squareRefundError = action.payload;
    },
    clearReturns: (state) => {
      state.returns = [];
      state.userReturns = [];
      state.currentReturn = null;
    },
    clearRefunds: (state) => {
      state.refunds = [];
      state.currentRefund = null;
    },
    clearOrders: (state) => {
      state.userOrders = [];
      state.selectedOrder = null;
    },
    
    // Reset state
    resetReturnRefundState: (state) => {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    // Create Return
    builder
      .addCase(createReturn.pending, (state) => {
        state.submitting = true;
        state.returnError = null;
      })
      .addCase(createReturn.fulfilled, (state, action) => {
        state.submitting = false;
        state.userReturns.unshift(action.payload);
        state.currentReturn = action.payload;
      })
      .addCase(createReturn.rejected, (state, action) => {
        state.submitting = false;
        state.returnError = action.payload as string;
      });

    // Fetch User Returns
    builder
      .addCase(fetchUserReturns.pending, (state) => {
        state.returnsLoading = true;
        state.returnError = null;
      })
      .addCase(fetchUserReturns.fulfilled, (state, action) => {
        state.returnsLoading = false;
        state.userReturns = action.payload;
      })
      .addCase(fetchUserReturns.rejected, (state, action) => {
        state.returnsLoading = false;
        state.returnError = action.payload as string;
      });

    // Fetch Return By ID
    builder
      .addCase(fetchReturnById.pending, (state) => {
        state.loading = true;
        state.returnError = null;
      })
      .addCase(fetchReturnById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReturn = action.payload;
      })
      .addCase(fetchReturnById.rejected, (state, action) => {
        state.loading = false;
        state.returnError = action.payload as string;
      });

    // Update Return
    builder
      .addCase(updateReturn.pending, (state) => {
        state.submitting = true;
        state.returnError = null;
      })
      .addCase(updateReturn.fulfilled, (state, action) => {
        state.submitting = false;
        const index = state.userReturns.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.userReturns[index] = action.payload;
        }
        if (state.currentReturn?.id === action.payload.id) {
          state.currentReturn = action.payload;
        }
      })
      .addCase(updateReturn.rejected, (state, action) => {
        state.submitting = false;
        state.returnError = action.payload as string;
      });

    // Create Refund
    builder
      .addCase(createRefund.pending, (state) => {
        state.submitting = true;
        state.refundError = null;
      })
      .addCase(createRefund.fulfilled, (state, action) => {
        state.submitting = false;
        state.refunds.unshift(action.payload);
        state.currentRefund = action.payload;
      })
      .addCase(createRefund.rejected, (state, action) => {
        state.submitting = false;
        state.refundError = action.payload as string;
      });

    // Fetch All Refunds
    builder
      .addCase(fetchAllRefunds.pending, (state) => {
        state.refundsLoading = true;
        state.refundError = null;
      })
      .addCase(fetchAllRefunds.fulfilled, (state, action) => {
        state.refundsLoading = false;
        state.refunds = action.payload;
      })
      .addCase(fetchAllRefunds.rejected, (state, action) => {
        state.refundsLoading = false;
        state.refundError = action.payload as string;
      });

    // Fetch Refund By ID
    builder
      .addCase(fetchRefundById.pending, (state) => {
        state.loading = true;
        state.refundError = null;
      })
      .addCase(fetchRefundById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRefund = action.payload;
      })
      .addCase(fetchRefundById.rejected, (state, action) => {
        state.loading = false;
        state.refundError = action.payload as string;
      });

    // Process Refund
    builder
      .addCase(processRefund.pending, (state) => {
        state.submitting = true;
        state.refundError = null;
      })
      .addCase(processRefund.fulfilled, (state, action) => {
        state.submitting = false;
        const index = state.refunds.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.refunds[index] = action.payload;
        }
        if (state.currentRefund?.id === action.payload.id) {
          state.currentRefund = action.payload;
        }
      })
      .addCase(processRefund.rejected, (state, action) => {
        state.submitting = false;
        state.refundError = action.payload as string;
      });

    // Fetch User Orders
    builder
      .addCase(fetchUserOrders.pending, (state) => {
        state.ordersLoading = true;
        state.orderError = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.ordersLoading = false;
        state.userOrders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.ordersLoading = false;
        state.orderError = action.payload as string;
      });

    // Fetch Order By ID
    builder
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.orderError = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.orderError = action.payload as string;
      });

    // Check Return Eligibility
    builder
      .addCase(checkReturnEligibility.pending, (state) => {
        state.checkingEligibility = true;
        state.eligibilityError = null;
      })
      .addCase(checkReturnEligibility.fulfilled, (state, action) => {
        state.checkingEligibility = false;
        state.returnEligibility = action.payload;
      })
      .addCase(checkReturnEligibility.rejected, (state, action) => {
        state.checkingEligibility = false;
        state.eligibilityError = action.payload as string;
      });

    // Get Return Shipping Options
    builder
      .addCase(getReturnShippingOptions.pending, (state) => {
        state.loadingShippingOptions = true;
        state.shippingError = null;
      })
      .addCase(getReturnShippingOptions.fulfilled, (state, action) => {
        state.loadingShippingOptions = false;
        state.shippingOptions = action.payload.options;
      })
      .addCase(getReturnShippingOptions.rejected, (state, action) => {
        state.loadingShippingOptions = false;
        state.shippingError = action.payload as string;
      });
  }
});

export const {
  setReturnFilters,
  setRefundFilters,
  setSelectedOrder,
  setCurrentReturn,
  setCurrentRefund,
  clearErrors,
  setSquareRefundError,
  clearReturns,
  clearRefunds,
  clearOrders,
  resetReturnRefundState
} = returnRefundSlice.actions;

export default returnRefundSlice.reducer;