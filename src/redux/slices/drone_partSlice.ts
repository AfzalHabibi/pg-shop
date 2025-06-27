// src/redux/slices/drone_partSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Drone_part {
  id: number;
  name: string;
  type: string;
  image: string;
  description: string;
}

interface Drone_partState {
  drone_parts: Drone_part[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: Drone_partState = {
  drone_parts: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching drone_part
export const fetchDrone_parts = createAsyncThunk(
  "drone_part/fetchDrone_parts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("drone_part"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load drone_part."
      );
    }
  }
);

// Async Thunk for deleting a drone_part
export const deleteDrone_part = createAsyncThunk(
  "drone_part/deleteDrone_part",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`drone_part/${id}`);
      dispatch(removeDrone_part(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the drone_part."
      );
    }
  }
);

// ✅ Async Thunk for updating a drone_part
export const updateDrone_part = createAsyncThunk(
  "drone_part/updateDrone_part",
  async (drone_partData: Drone_part, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = drone_partData;
      const response = await api.put(`drone_part/${id}`, rest);

      dispatch(editDrone_part(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update drone_part."
      );
    }
  }
);

// ✅ Async Thunk for creating a drone_part
export const createDrone_part = createAsyncThunk(
  "drone_part/createDrone_part",
  async (newDrone_partData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("drone_part", newDrone_partData);
      dispatch(addDrone_part(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create drone_part."
      );
    }
  }
);

// ✅ Create Drone_drone_part Slice
const droneSlice = createSlice({
  name: "drone_parts",
  initialState,
  reducers: {
    removeDrone_part(state, action) {
      state.drone_parts = state.drone_parts.filter(
        (drone_part) => drone_part.id !== action.payload
      );
    },
    editDrone_part(state, action) {
      const index = state.drone_parts.findIndex(
        (drone_part) => drone_part.id === action.payload.id
      );
      if (index !== -1) {
        state.drone_parts[index] = action.payload;
      }
    },
    addDrone_part(state, action) {
      state.drone_parts.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDrone_parts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDrone_parts.fulfilled, (state, action) => {
        state.loading = false;
        state.drone_parts = action.payload;
      })
      .addCase(fetchDrone_parts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    // other cases like deleteDrone_part...
  },
});

// Export your actions
export const { removeDrone_part, editDrone_part, addDrone_part } =
  droneSlice.actions;
export default droneSlice.reducer;
