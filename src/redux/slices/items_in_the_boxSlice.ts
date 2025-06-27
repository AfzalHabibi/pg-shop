// src/redux/slices/items_in_the_boxSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Items_in_the_box {
  id: number;
  name: string;
  part_id: number;
  image: string;
  drone_id: number;
};

interface Items_in_the_boxState {
  items_in_the_boxs: Items_in_the_box[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: Items_in_the_boxState = {
  items_in_the_boxs: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching items_in_the_box
export const fetchItems_in_the_boxs = createAsyncThunk(
  "items_in_the_box/fetchItems_in_the_boxs",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("items_in_the_box"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load items_in_the_box."
      );
    }
  }
);

// Async Thunk for deleting a items_in_the_box
export const deleteItems_in_the_box = createAsyncThunk(
  "items_in_the_box/deleteItems_in_the_box",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`items_in_the_box/${id}`);
      dispatch(removeItems_in_the_box(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the items_in_the_box."
      );
    }
  }
);

// ✅ Async Thunk for updating a items_in_the_box
export const updateItems_in_the_box = createAsyncThunk(
  "items_in_the_box/updateItems_in_the_box",
  async (items_in_the_boxData: Items_in_the_box, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = items_in_the_boxData;
      const response = await api.put(`items_in_the_box/${id}`, rest);

      dispatch(editItems_in_the_box(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update items_in_the_box."
      );
    }
  }
);

// ✅ Async Thunk for creating a items_in_the_box
export const createItems_in_the_box = createAsyncThunk(
  "items_in_the_box/createItems_in_the_box",
  async (newItems_in_the_boxData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("items_in_the_box", newItems_in_the_boxData);
      dispatch(addItems_in_the_box(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create items_in_the_box."
      );
    }
  }
);

// ✅ Create Items_in_the_box Slice
const droneSlice = createSlice({
  name: "items_in_the_boxs",
  initialState,
  reducers: {
    removeItems_in_the_box(state, action) {
      state.items_in_the_boxs = state.items_in_the_boxs.filter(
        (items_in_the_box) => items_in_the_box.id !== action.payload
      );
    },
    editItems_in_the_box(state, action) {
      const index = state.items_in_the_boxs.findIndex(
        (items_in_the_box) => items_in_the_box.id === action.payload.id
      );
      if (index !== -1) {
        state.items_in_the_boxs[index] = action.payload;
      }
    },
    addItems_in_the_box(state, action) {
      state.items_in_the_boxs.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchItems_in_the_boxs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchItems_in_the_boxs.fulfilled, (state, action) => {
        state.loading = false;
        state.items_in_the_boxs = action.payload;
      })
      .addCase(fetchItems_in_the_boxs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    // other cases like deleteItems_in_the_box...
  },
});

// Export your actions
export const { removeItems_in_the_box, editItems_in_the_box, addItems_in_the_box } =
  droneSlice.actions;
export default droneSlice.reducer;
