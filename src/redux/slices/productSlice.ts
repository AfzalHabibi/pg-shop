// src/redux/slices/productSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

export interface ProductVariant {
  id?: number;
  productId?: number;
  name?: string;
  price?: number;
  originalPrice?: number;
  sku?: string;
  countInStock?: number;
  lowStockThreshold?: number;
  images?: any; // JSON array of image URLs
  attributes?: any; // JSON object for size, color, etc.
  weight?: number;
  dimensions?: any; // JSON object for dimensions
  status?: string;
  productVariantImages?: Array<{
    id: number;
    url: string;
  }>;
}

export interface Product {
  id?: number;
  name?: string;
  brandId?: number;
  categoryId?: number;
  description?: string;
  sku?: string;
  status?: string;
  videoUrlId?: number;
  tags?: any; // JSON array of strings
  createdAt?: string;
  updatedAt?: string;
  createdBy?: number;
  updatedBy?: number;

  // Relations
  brand?: {
    id: number;
    name: string;
    description?: string;
    brandImage?: Array<{
      id: number;
      url: string;
    }>;
  };
  category?: {
    id: number;
    name: string;
    description?: string;
    categoryImage?: Array<{
      id: number;
      url: string;
    }>;
  };
  variants?: ProductVariant[];
  videoUrl?: {
    id: number;
    url: string;
  };
  reviews?: any[];
  _count?: {
    reviews: number;
    variants: number;
  };
  averageRating?: number;
  totalReviews?: number;
}

interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
  pagination?: {
    total: number;
    pages: number;
    page: number;
    limit: number;
  };
}

// Initial State
const initialState: ProductState = {
  products: [],
  loading: false,
  error: null,
  pagination: undefined,
};

// Async Thunk for fetching products
export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("product");
      console.log("API Response:", response.data.data);
      // Backend returns { products: [...], pagination: {...} }
      return response.data.data;
    } catch (error: any) {
      console.error("Fetch error", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to load product."
      );
    }
  }
);

// Async Thunk for deleting a product
export const fetchProductById = createAsyncThunk(
  "product/fetchProductById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`product/${id}`);
      return response.data.data; // assuming API returns { data: product }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch product."
      );
    }
  }
);
// ✅ Create Product Slice
const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    removeProduct(state, action) {
      state.products = state.products.filter(
        (product) => product.id !== action.payload
      );
    },
    editProduct(state, action) {
      const index = state.products.findIndex(
        (product) => product.id === action.payload.id
      );
      if (index !== -1) {
        state.products[index] = action.payload;
      }
    },
    addProduct(state, action) {
      state.products.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        // Backend returns { products: [...], pagination: {...} }
        if (action.payload && action.payload.products) {
          state.products = action.payload.products;
          state.pagination = action.payload.pagination;
        } else {
          // Fallback if the payload is just an array
          state.products = Array.isArray(action.payload) ? action.payload : [];
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.products = [];
      });
  },
});

// Export your actions
export default productSlice.reducer;
