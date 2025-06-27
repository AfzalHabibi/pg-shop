// src/redux/slices/reviewSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Review {
  id: number;
  drone_id: number;
  part_id: number;
  rating : string;
  comment : string;
}

interface ReviewState {
  reviews: Review[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: ReviewState = {
  reviews: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching review
export const fetchReviews = createAsyncThunk(
  "review/fetchReviews",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("review"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load review."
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

// ✅ Async Thunk for updating a review
export const updateReview = createAsyncThunk(
  "review/updateReview",
  async (reviewData: Review, { rejectWithValue, dispatch }) => {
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

// ✅ Async Thunk for creating a review
export const createReview = createAsyncThunk(
  "review/createReview",
  async (newReviewData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("auth/add_review", newReviewData);
      dispatch(addReview(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create review."
      );
    }
  }
);

// ✅ Create Drone_review Slice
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
      state.reviews.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviews.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload;
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    // other cases like deleteReview...
  },
});

// Export your actions
export const { removeReview, editReview, addReview } =
  reviewSlice.actions;
export default reviewSlice.reducer;
