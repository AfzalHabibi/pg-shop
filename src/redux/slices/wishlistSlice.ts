// src/redux/slices/wishlistSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

export interface WishlistItem {
  id: number;
  userId: number;
  variantId: number;
  createdAt?: string;
  updatedAt?: string;
  productName?: string;
  productImage?: string;
  variantPrice?: number;
  variantSku?: string;
  variant?: {
    id: number;
    name: string;
    price: number;
    originalPrice?: number;
    compareAtPrice?: number;
    sku: string;
    countInStock: number;
    isFeatured?: boolean;
    attributes?: any;
    variantImages?: Array<{
      id: number;
      url: string;
      type: string;
    }>;
    images?: any;
    media?: Array<{
      id: number;
      url: string;
      type: string;
    }>;
    product: {
      id: number;
      name: string;
      description?: string;
      sku: string;
      status: string;
      categoryId?: number;
      brandId?: number;
    };
  };
}

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
  error: string | null;
  count: number;
}

// Initial State
const initialState: WishlistState = {
  items: [],
  loading: false,
  error: null,
  count: 0,
};

// Async Thunk for fetching user's wishlist
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (userId: number | undefined, { rejectWithValue }) => {
    try {
      const endpoint = userId ? `wishlist/user/${userId}` : "wishlist";
      const response = await api.get(endpoint);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load wishlist."
      );
    }
  }
);

// Async Thunk for getting wishlist count
export const fetchWishlistCount = createAsyncThunk(
  "wishlist/fetchWishlistCount",
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`wishlist/user/${userId}/count`);
      return response.data.data.count;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to get wishlist count."
      );
    }
  }
);

// Async Thunk for adding item to wishlist
export const addToWishlist = createAsyncThunk(
  "wishlist/addToWishlist",
  async (variantId: number, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("wishlist", { variantId });
      dispatch(addWishlistItem(response.data.data));
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add item to wishlist."
      );
    }
  }
);

// Async Thunk for removing item from wishlist by wishlist item ID
export const removeFromWishlist = createAsyncThunk(
  "wishlist/removeFromWishlist",
  async (wishlistItemId: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`wishlist/${wishlistItemId}`);
      dispatch(removeWishlistItem(wishlistItemId));
      return wishlistItemId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to remove item from wishlist."
      );
    }
  }
);

// Async Thunk for removing item from wishlist by variant ID
export const removeFromWishlistByVariant = createAsyncThunk(
  "wishlist/removeFromWishlistByVariant",
  async (variantId: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`wishlist/variant/${variantId}`);
      dispatch(removeWishlistItemByVariant(variantId));
      return variantId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to remove item from wishlist."
      );
    }
  }
);

// Async Thunk for checking if item is in wishlist
export const checkWishlistStatus = createAsyncThunk(
  "wishlist/checkWishlistStatus",
  async (variantId: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`wishlist/check/${variantId}`);
      return { variantId, inWishlist: response.data.data.inWishlist };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to check wishlist status."
      );
    }
  }
);

// Create Wishlist Slice
const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    addWishlistItem(state, action) {
      const existingItem = state.items.find(
        (item) => item.variantId === action.payload.variantId
      );
      if (!existingItem) {
        state.items.push(action.payload);
        state.count = state.items.length;
      }
    },
    removeWishlistItem(state, action) {
      state.items = state.items.filter(
        (item) => item.id !== action.payload
      );
      state.count = state.items.length;
    },
    removeWishlistItemByVariant(state, action) {
      state.items = state.items.filter(
        (item) => item.variantId !== action.payload
      );
      state.count = state.items.length;
    },
    clearWishlist(state) {
      state.items = [];
      state.count = 0;
    },
    setWishlistCount(state, action) {
      state.count = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch wishlist
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.count = action.payload.length;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch wishlist count
      .addCase(fetchWishlistCount.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWishlistCount.fulfilled, (state, action) => {
        state.loading = false;
        state.count = action.payload;
      })
      .addCase(fetchWishlistCount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Add to wishlist
      .addCase(addToWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToWishlist.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(addToWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Remove from wishlist
      .addCase(removeFromWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(removeFromWishlist.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(removeFromWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const {
  addWishlistItem,
  removeWishlistItem,
  removeWishlistItemByVariant,
  clearWishlist,
  setWishlistCount,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
