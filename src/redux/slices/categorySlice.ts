// src/redux/slices/categorySlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

export interface subCategory {
    id: number
    name: string
    description?: string
    slug?: string // NEW
    categoryId: number
  }

interface Category {
  id: number;
  name: string;
  image: string;
  description: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: number;
  updatedBy?: number;
  // NEW FIELDS - Added for SEO, Performance & Accessibility
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  isVisible?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  parentId?: number;
  icon?: string;
  bannerImageUrl?: string;
  shortDescription?: string;
  // Image fields from service response
  imageId?: number;
  // Product count and relationships
  _count?: {
    products: number;
  };
  parent?: Category;
  children?: Category[];
  subCategories?: subCategory[];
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
export const deleteCategory = createAsyncThunk(
  "category/deleteCategory",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`category/${id}`);
      dispatch(removeCategory(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the category."
      );
    }
  }
);

// ✅ Async Thunk for updating a category
export const updateCategory = createAsyncThunk(
  "category/updateCategory",
  async (categoryData: Category, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = categoryData;
      const response = await api.put(`category/${id}`, rest);

      dispatch(editCategory(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update category."
      );
    }
  }
);

// ✅ Async Thunk for creating a category
export const createCategory = createAsyncThunk(
  "category/createCategory",
  async (newCategoryData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("category", newCategoryData);
      dispatch(addCategory(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create category."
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
export const { removeCategory, editCategory, addCategory } =
  categorieslice.actions;
export default categorieslice.reducer;
