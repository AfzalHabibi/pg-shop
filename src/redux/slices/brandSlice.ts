// src/redux/slices/brandSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";
import { toast } from "react-toastify";

export interface Brand {
  id: number;
  name: string;
  description?: string;
  status?: string;
  media?: Array<{
    id: number;
    url: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

interface BrandState {
  brands: Brand[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: BrandState = {
  brands: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching brands
export const fetchBrands = createAsyncThunk(
  "brand/fetchBrands",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("brand");
      return response.data.data || [];
    } catch (error: any) {
      // Fallback to empty array if brands endpoint doesn't exist yet
      console.warn("Brand endpoint not available, using empty array");
      return [];
    }
  }
);

// Async Thunk for deleting a brand
export const fetchBrandById = createAsyncThunk(
  "brand/fetchBrandById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`brand/${id}`);
      return response.data.data; // assuming backend returns { data: brand }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch brand."
      );
    }
  }
);

// Create Brand Slice
const brandSlice = createSlice({
  name: "brands",
  initialState,
  reducers: {
    removeBrand(state, action) {
      state.brands = state.brands.filter(
        (brand) => brand.id !== action.payload
      );
    },
    editBrand(state, action) {
      const index = state.brands.findIndex(
        (brand) => brand.id === action.payload.id
      );
      if (index !== -1) {
        state.brands[index] = action.payload;
      }
    },
    addBrand(state, action) {
      state.brands.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBrands.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.loading = false;
        state.brands = action.payload;
      })
      .addCase(fetchBrands.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const { removeBrand, editBrand, addBrand } = brandSlice.actions;
export default brandSlice.reducer;
