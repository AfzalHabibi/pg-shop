// src/redux/slices/partSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Part {
  id: number;
  name: string;
  price: number;
  discount: number;
  stock: number;
  sku: string;
  qr_code: string;
  status: string;
  tags: string;
  specifications: string;
  description_long: string;
  description: string;
  main_image: string;
  category: string;
  category_id:number;
  images:string[];
  items_in_the_box:string[];
}

interface PartState {
  parts: Part[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: PartState = {
  parts: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching part
export const fetchPartsByDronId = createAsyncThunk(
  "part/fetchPartsByDronId",
  async (droneId: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`part/filter_by_drone/${Number(droneId)}`); // Replace with actual API URL
      console.log({customdata: response.data.data});

      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load part."
      );
    }
  }
);

export const fetchParts = createAsyncThunk(
  "part/fetchParts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("part"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load part."
      );
    }
  }
);

// Async Thunk for deleting a part
export const deletePart = createAsyncThunk(
  "part/deletePart",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`part/${id}`);
      dispatch(removePart(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the part."
      );
    }
  }
);

// ✅ Async Thunk for updating a part
export const updatePart = createAsyncThunk(
  "part/updatePart",
  async (partData: Part, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = partData;
      const response = await api.put(`part/${id}`, rest);

      dispatch(editPart(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update part."
      );
    }
  }
);

// ✅ Async Thunk for creating a part
export const createPart = createAsyncThunk(
  "part/createPart",
  async (newPartData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("part", newPartData);
      dispatch(addPart(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create part."
      );
    }
  }
);

// Async Thunk for fetching a single part by ID
export const getPartById = createAsyncThunk(
  "part/getPartById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`part/${id}`);
      return response.data.data; // Assuming response contains { data: {...} }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch the part."
      );
    }
  }
);

// ✅ Create Part Slice
const partSlice = createSlice({
  name: "parts",
  initialState,
  reducers: {
    removePart(state, action) {
      state.parts = state.parts.filter(
        (part) => part.id !== action.payload
      );
    },
    editPart(state, action) {
      const index = state.parts.findIndex(
        (part) => part.id === action.payload.id
      );
      if (index !== -1) {
        state.parts[index] = action.payload;
      }
    },
    addPart(state, action) {
      state.parts.push(action.payload);
    },
    clearPartsState(state) {
      state.parts = []; // Clear parts state
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPartsByDronId.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPartsByDronId.fulfilled, (state, action) => {
        state.loading = false;
        state.parts = action.payload;
      })
      .addCase(fetchPartsByDronId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchParts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchParts.fulfilled, (state, action) => {
        state.loading = false;
        state.parts = action.payload;
      })
      .addCase(fetchParts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getPartById.pending, (state) => {
        state.loading = true;
      })
      .addCase(getPartById.fulfilled, (state, action) => {
        state.loading = false;
        const part = action.payload;
        const index = state.parts.findIndex((p) => p.id === part.id);
        if (index !== -1) {
          state.parts[index] = part; // Update existing part
        } else {
          state.parts.push(part); // Add new part if not already in the list
        }
      })
      .addCase(getPartById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Export your actions
export const { removePart, editPart, addPart, clearPartsState } =
  partSlice.actions;
export default partSlice.reducer;
