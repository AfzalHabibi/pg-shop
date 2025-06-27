// src/redux/slices/droneSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Drone {
  id?: number;
  name?: string;               // String? @db.VarChar(255)
  model?: string;              // String? @db.VarChar(255)
  description_short?: string;  // String? @db.Text
  flight_range?: number;       // Float?
  flight_time?: number;        // Int?
  price?: number;              // Float?
  discount?: number;           // Float?
  stock?: number;              // Int? @default(0)
  sku?: string;                // String? @db.VarChar(50)
  qr_code?: string;            // String? @db.VarChar(50)
  weight?: number;             // Float?
  status?: string;             // String? @default("active") @db.VarChar(50)
  units_sold?: number;         // Int? @default(0)
  tags?: string;               // String? @db.Text
  specifications?: string;     // String? @db.Text
  video_resolution?: string;   // String? @db.VarChar(50)
  photo_resolution?: string;   // String? @db.VarChar(50)
  main_image?: string;         // String? @db.VarChar(255)
  is_foldable?: boolean;       // Boolean? @default(false)
  has_propeller_guard?: boolean; // Boolean? @default(false)
  dimensions?: string;         // String? @db.VarChar(100)
  shooting_modes?: string;     // String? @db.Text
  transmission_quality?: string; // String? @db.VarChar(50)
  safety_features?: string;    // String? @db.Text
  charging_time?: number;      // Int?
  battery_capacity?: number;   // Int?
  video?: string;              // String? @db.VarChar(255)
  category_id?: number;        // Int?
  user_id?: number;            // Int?
  description?: string;        // String? @db.Text
  description_long?: string;   // String? @db.Text
  specification?: string;      // String? @db.Text
  section1_title?: string;     // String? @db.VarChar(255)
  section1_description?: string; // String? @db.Text
  section1_image1?: string;    // String? @db.VarChar(255)
  section1_image2?: string;    // String? @db.VarChar(255)
  section1_image3?: string;    // String? @db.VarChar(255)
  section1_image4?: string;    // String? @db.VarChar(255)
  section1_image5?: string;    // String? @db.VarChar(255)
  section1_image6?: string;    // String? @db.VarChar(255)
  section2_title?: string;     // String? @db.VarChar(255)
  section2_video?: string;     // String? @db.VarChar(255)
  section3_title1?: string;    // String? @db.VarChar(255)
  section3_description1?: string; // String? @db.Text
  section3_image1?: string;    // String? @db.VarChar(255)
  section3_title2?: string;    // String? @db.VarChar(255)
  section3_description2?: string; // String? @db.Text
  section3_image2?: string;    // String? @db.VarChar(255)
  section4_description?: string; // String? @db.Text
  section4_title?: string;       // String? @db.VarChar(255)
  section5_description1?: string; // String? @db.Text
  section5_description2?: string; // String? @db.Text
  section5_description3?: string; // String? @db.Text
  section5_description4?: string; // String? @db.Text
  section5_image1?: string;       // String? @db.VarChar(255)
  section5_image2?: string;       // String? @db.VarChar(255)
  section5_image3?: string;       // String? @db.VarChar(255)
  section5_image4?: string;       // String? @db.VarChar(255)
  section5_title1?: string;       // String? @db.VarChar(255)
  section5_title2?: string;       // String? @db.VarChar(255)
  section5_title3?: string;       // String? @db.VarChar(255)
  section5_main_title?: string;       // String? @db.VarChar(255)
  section5_title4?: string;       // String? @db.VarChar(255)
  images?: string[];           // String[]? @db.Text
  items_in_the_box?: string[];           // String[]? @db.Text
}

interface DroneState {
  drones: Drone[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: DroneState = {
  drones: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching drone
export const fetchDrones = createAsyncThunk(
  "drone/fecthDrones",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("drone"); // Replace with actual API URL
      // console.log(response.data.data);
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load drone."
      );
    }
  }
);

// Async Thunk for deleting a drone
export const deleteDrone = createAsyncThunk(
  "drone/deleteDrone",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`drone/${id}`);
      dispatch(removeDrone(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the drone."
      );
    }
  }
);

// ✅ Async Thunk for updating a drone
export const updateDrone = createAsyncThunk(
  "drone/updateDrone",
  async (droneData: Drone, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = droneData;
      const response = await api.put(`drone/${id}`, rest);

      dispatch(editDrone(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update drone."
      );
    }
  }
);

// ✅ Async Thunk for creating a drone
export const createDrone = createAsyncThunk(
  "drone/createDrone",
  async (newDroneData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("drone", newDroneData);
      dispatch(addDrone(response.data.data)); // Update store after successful creation
      console.log(response);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create drone."
      );
    }
  }
);

// ✅ Async Thunk for fetching a single drone by ID
export const getDroneById = createAsyncThunk(
  "drone/getDroneById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`drone/${id}`);
      return response.data.data; // Assuming response contains { data: {...} }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch the drone."
      );
    }
  }
);

// ✅ Create Drone Slice
const droneSlice = createSlice({
  name: "drones",
  initialState,
  reducers: {
    removeDrone(state, action) {
      state.drones = state.drones.filter(
        (drone) => drone.id !== action.payload
      );
    },
    editDrone(state, action) {
      const index = state.drones.findIndex(
        (drone) => drone.id === action.payload.id
      );
      if (index !== -1) {
        state.drones[index] = action.payload;
      }
    },
    addDrone(state, action) {
      state.drones.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDrones.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDrones.fulfilled, (state, action) => {
        state.loading = false;
        state.drones = action.payload;
      })
      .addCase(fetchDrones.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getDroneById.pending, (state) => {
        state.loading = true;
      })
      .addCase(getDroneById.fulfilled, (state, action) => {
        state.loading = false;
        const drone = action.payload;
        const index = state.drones.findIndex((d) => d.id === drone.id);
        if (index !== -1) {
          state.drones[index] = drone; // Update existing drone
        } else {
          state.drones.push(drone); // Add new drone if not already in the list
        }
      })
      .addCase(getDroneById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { removeDrone, editDrone, addDrone } = droneSlice.actions;
export default droneSlice.reducer;
