// src/redux/slices/reviewSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Review {
  id: number;
  productId: number;
  userId: number;
  variantId?: number | null;
  rating: number;
  title?: string | null;
  comment?: string | null;
  isApproved?: boolean;
  createdAt?: string;
  updatedAt?: string;
  
  // Enhanced fields
  pros?: string | null;
  cons?: string | null;
  isVerified?: boolean;
  helpfulVotes?: number;
  unhelpfulVotes?: number;
  reportCount?: number;
  moderatorNotes?: string | null;
  images?: any; // JSON field
  videoUrl?: string | null;
  purchaseDate?: string | null;
  usageDuration?: string | null;
  wouldRecommend?: boolean | null;
  ageRange?: string | null;
  location?: string | null;
  
  // Populated relations
  user?: {
    id: number;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  productVariant?: {
    id: number;
    name?: string;
    sku?: string;
    price: number;
    originalPrice: number;
    variantImages?: {
      id: number;
      url?: string;
    }[] | null;
  };
}

interface ReviewState {
  reviews: Review[];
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
const initialState: ReviewState = {
  reviews: [],
  loading: false,
  error: null,
  pagination: undefined,
};

// Async Thunk for fetching all reviews with pagination and filters
export const fetchReviews = createAsyncThunk(
  "review/fetchReviews",
  async (params: {
    page?: number;
    limit?: number;
    approved?: boolean;
    minRating?: number;
    verified?: boolean;
    sortBy?: string;
    sortOrder?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.approved !== undefined) queryParams.append('approved', params.approved.toString());
      if (params.minRating) queryParams.append('minRating', params.minRating.toString());
      if (params.verified !== undefined) queryParams.append('verified', params.verified.toString());
      if (params.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
      
      const response = await api.get(`review?${queryParams.toString()}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load reviews."
      );
    }
  }
);

// Async Thunk for fetching reviews by product ID
export const fetchReviewsByProductId = createAsyncThunk(
  "review/fetchReviewsByProductId",
  async (params: {
    productId: number;
    page?: number;
    limit?: number;
    minRating?: number;
    sortBy?: string;
    sortOrder?: string;
  }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.minRating) queryParams.append('minRating', params.minRating.toString());
      if (params.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
      
      const response = await api.get(`review/product/${params.productId}?${queryParams.toString()}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load product reviews."
      );
    }
  }
);

// Async Thunk for fetching reviews by variant ID
export const fetchReviewsByVariantId = createAsyncThunk(
  "review/fetchReviewsByVariantId",
  async (params: {
    variantId: number;
    page?: number;
    limit?: number;
    minRating?: number;
  }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.minRating) queryParams.append('minRating', params.minRating.toString());
      
      const response = await api.get(`review/variant/${params.variantId}?${queryParams.toString()}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load variant reviews."
      );
    }
  }
);

// Async Thunk for fetching product review statistics
export const fetchProductReviewStats = createAsyncThunk(
  "review/fetchProductReviewStats",
  async (productId: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`review/product/${productId}/stats`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load review statistics."
      );
    }
  }
);

// Async Thunk for deleting a review
export const deleteReview = createAsyncThunk(
  "review/deleteReview",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`review/${id}`);
      dispatch(removeReview(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the review."
      );
    }
  }
);

// ✅ Async Thunk for creating a review
export const createReview = createAsyncThunk(
  "review/createReview",
  async (newReviewData: {
    productId: number;
    variantId?: number;
    rating: number;
    title: string;
    comment: string;
    pros?: string;
    cons?: string;
    usageDuration?: string;
    wouldRecommend?: boolean;
    ageRange?: string;
    location?: string;
    images?: any;
    videoUrl?: string;
    purchaseDate?: string;
  }, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("review", newReviewData);
      dispatch(addReview(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create review."
      );
    }
  }
);

// ✅ Async Thunk for updating a review
export const updateReview = createAsyncThunk(
  "review/updateReview",
  async (reviewData: {
    id: number;
    rating?: number;
    title?: string;
    comment?: string;
    pros?: string;
    cons?: string;
    usageDuration?: string;
    wouldRecommend?: boolean;
    ageRange?: string;
    location?: string;
    images?: any;
    videoUrl?: string;
    isApproved?: boolean;
    moderatorNotes?: string;
  }, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = reviewData;
      const response = await api.put(`review/${id}`, rest);

      dispatch(editReview(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update review."
      );
    }
  }
);

// Async Thunk for updating review votes
export const updateReviewVotes = createAsyncThunk(
  "review/updateReviewVotes",
  async (params: { id: number; type: 'helpful' | 'unhelpful' | 'report' }, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.patch(`review/${params.id}/vote`, { type: params.type });
      dispatch(editReview(response.data.data));
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update review vote."
      );
    }
  }
);

// ✅ Create Review Slice
const reviewSlice = createSlice({
  name: "review",
  initialState,
  reducers: {
    removeReview(state, action) {
      state.reviews = state.reviews.filter(
        (review) => review.id !== action.payload
      );
    },
    editReview(state, action) {
      const index = state.reviews.findIndex(
        (review) => review.id === action.payload.id
      );
      if (index !== -1) {
        state.reviews[index] = action.payload;
      }
    },
    addReview(state, action) {
      state.reviews.unshift(action.payload); // Add to beginning for most recent first
    },
    clearReviews(state) {
      state.reviews = [];
      state.error = null;
      state.pagination = undefined;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all reviews
      .addCase(fetchReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload;
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch reviews by product ID
      .addCase(fetchReviewsByProductId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviewsByProductId.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload;
      })
      .addCase(fetchReviewsByProductId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch reviews by variant ID
      .addCase(fetchReviewsByVariantId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviewsByVariantId.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload;
      })
      .addCase(fetchReviewsByVariantId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch product review stats
      .addCase(fetchProductReviewStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductReviewStats.fulfilled, (state, action) => {
        state.loading = false;
        // Stats could be stored in a separate field if needed
      })
      .addCase(fetchProductReviewStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create review
      .addCase(createReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReview.fulfilled, (state) => {
        state.loading = false;
        // Review is added via addReview reducer
      })
      .addCase(createReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update review
      .addCase(updateReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateReview.fulfilled, (state) => {
        state.loading = false;
        // Review is updated via editReview reducer
      })
      .addCase(updateReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update review votes
      .addCase(updateReviewVotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateReviewVotes.fulfilled, (state) => {
        state.loading = false;
        // Review is updated via editReview reducer
      })
      .addCase(updateReviewVotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete review
      .addCase(deleteReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteReview.fulfilled, (state) => {
        state.loading = false;
        // Review is removed via removeReview reducer
      })
      .addCase(deleteReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Export your actions
export const { removeReview, editReview, addReview, clearReviews, clearError } =
  reviewSlice.actions;
export default reviewSlice.reducer;
