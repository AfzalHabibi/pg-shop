// src/redux/slices/categorySlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Category {
  id: number;
  name: string;
  type: string;
  image: string;
  description: string;
}

interface CategoryState {
  categories: Category[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: CategoryState = {
  categories: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching category
export const fetchCategories = createAsyncThunk(
  "category/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("category"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load category."
      );
    }
  }
);

// Async Thunk for deleting a category
// ✅ Get category by ID
export const fetchCategoryById = createAsyncThunk(
  "category/fetchCategoryById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`category/${id}`);
      return response.data.data; // assuming backend returns { data: category }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch category."
      );
    }
  }
);

// ✅ Create Category Slice
const categorieslice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    removeCategory(state, action) {
      state.categories = state.categories.filter(
        (category) => category.id !== action.payload
      );
    },
    editCategory(state, action) {
      const index = state.categories.findIndex(
        (category) => category.id === action.payload.id
      );
      if (index !== -1) {
        state.categories[index] = action.payload;
      }
    },
    addCategory(state, action) {
      state.categories.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    // other cases like deleteCategory...
  },
});

// Export your actions
export default categorieslice.reducer;
