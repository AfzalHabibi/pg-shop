import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import couponApi, { 
  type CouponValidationRequest, 
  type CouponValidationResponse,
  type ApplyCouponRequest,
  type CouponDetails
} from "../../api/couponApi";

// Types
export interface CouponState {
  isLoading: boolean;
  isApplying: boolean;
  error: string | null;
  validatedCoupon: CouponValidationResponse | null;
  appliedCoupon: CouponDetails | null;
  discountAmount: number;
  freeShipping: boolean;
  couponCode: string;
}

const initialState: CouponState = {
  isLoading: false,
  isApplying: false,
  error: null,
  validatedCoupon: null,
  appliedCoupon: null,
  discountAmount: 0,
  freeShipping: false,
  couponCode: "",
};

// Async thunks
export const validateCoupon = createAsyncThunk(
  "coupon/validate",
  async (data: CouponValidationRequest, { rejectWithValue }) => {
    try {
      const response = await couponApi.validateCoupon(data);
      return response;
    } catch (error: unknown) {
      const err = error as Error;
      return rejectWithValue(err.message);
    }
  }
);

export const applyCouponToOrder = createAsyncThunk(
  "coupon/applyToOrder",
  async ({ couponId, data }: { couponId: number; data: ApplyCouponRequest }, { rejectWithValue }) => {
    try {
      const response = await couponApi.applyCouponToOrder(couponId, data);
      return response;
    } catch (error: unknown) {
      const err = error as Error;
      return rejectWithValue(err.message);
    }
  }
);

export const getCouponByCode = createAsyncThunk(
  "coupon/getByCode",
  async (code: string, { rejectWithValue }) => {
    try {
      const response = await couponApi.getCouponByCode(code);
      return response;
    } catch (error: unknown) {
      const err = error as Error;
      return rejectWithValue(err.message);
    }
  }
);

// Slice
const couponSlice = createSlice({
  name: "coupon",
  initialState,
  reducers: {
    clearCouponError: (state) => {
      state.error = null;
    },
    resetCouponState: () => initialState,
    setCouponCode: (state, action: PayloadAction<string>) => {
      state.couponCode = action.payload;
    },
    removeCoupon: (state) => {
      state.validatedCoupon = null;
      state.appliedCoupon = null;
      state.discountAmount = 0;
      state.freeShipping = false;
      state.couponCode = "";
      state.error = null;
    },
    setDiscountAmount: (state, action: PayloadAction<number>) => {
      state.discountAmount = action.payload;
    },
    setFreeShipping: (state, action: PayloadAction<boolean>) => {
      state.freeShipping = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Validate Coupon
    builder
      .addCase(validateCoupon.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(validateCoupon.fulfilled, (state, action) => {
        state.isLoading = false;
        state.validatedCoupon = action.payload;
        state.error = null;
        if (action.payload.valid) {
          // Set discount amount from the validation response
          state.discountAmount = action.payload.discount || 0;
          state.freeShipping = action.payload.freeShipping || false;
          state.couponCode = action.payload.coupon?.code || "";
        }
      })
      .addCase(validateCoupon.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.validatedCoupon = null;
        state.discountAmount = 0;
        state.freeShipping = false;
      })

    // Apply Coupon to Order
      .addCase(applyCouponToOrder.pending, (state) => {
        state.isApplying = true;
        state.error = null;
      })
      .addCase(applyCouponToOrder.fulfilled, (state, action) => {
        state.isApplying = false;
        if (action.payload.coupon) {
          state.appliedCoupon = action.payload.coupon;
        }
        state.error = null;
      })
      .addCase(applyCouponToOrder.rejected, (state, action) => {
        state.isApplying = false;
        state.error = action.payload as string;
      })

    // Get Coupon by Code
      .addCase(getCouponByCode.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCouponByCode.fulfilled, (state, action) => {
        state.isLoading = false;
        state.appliedCoupon = action.payload;
        state.error = null;
      })
      .addCase(getCouponByCode.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearCouponError,
  resetCouponState,
  setCouponCode,
  removeCoupon,
  setDiscountAmount,
  setFreeShipping,
} = couponSlice.actions;

export default couponSlice.reducer;
