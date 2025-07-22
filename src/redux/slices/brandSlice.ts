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
  createdBy?: number;
  updatedBy?: number;
  // NEW FIELDS - Added for SEO, Performance & Business
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
  website?: string;
  countryOfOrigin?: string;
  isVisible?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  foundedYear?: number;
  email?: string;
  phoneNumber?: string;
  shortDescription?: string;
  // Image fields from service response
  image?: string;
  imageId?: number;
  // Product count
  _count?: {
    products: number;
  };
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
export const deleteBrand = createAsyncThunk(
  "brand/deleteBrand",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`brand/${id}`);
      dispatch(removeBrand(id));
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the brand."
      );
    }
  }
);

// Async Thunk for updating a brand
export const updateBrand = createAsyncThunk(
  "brand/updateBrand",
  async (brandData: Brand, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = brandData;
      const response = await api.put(`brand/${id}`, rest);

      if (response.data.success) {
        toast.success("Brand updated successfully!");
      } else {
        toast.error("Failed to update brand. Please try again.");
      }
      dispatch(editBrand(response.data.data));
      return response.data.data;
    } catch (error: any) {
      toast.error("Failed to update brand. Please try again.");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update brand."
      );
    }
  }
);

// Async Thunk for creating a brand
export const createBrand = createAsyncThunk(
  "brand/createBrand",
  async (newBrandData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("brand", newBrandData);
      if (response.data.success) {
        toast.success("Brand added successfully!");
      } else {
        toast.error("Failed to add brand. Please try again.");
      }
      dispatch(addBrand(response.data.data));
      return response.data.data;
    } catch (error: any) {
      toast.error("Failed to add brand. Please try again.");
      console.error("Failed to add brand:", error.message);
      return rejectWithValue(
        error.response?.data?.message || "Failed to create brand."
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
