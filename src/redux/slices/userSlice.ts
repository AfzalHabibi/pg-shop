// src/redux/slices/userSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  address: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  dob: string;

}

interface UserState {
  users: User[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: UserState = {
  users: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching user
export const fetchUsers = createAsyncThunk(
  "user/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("user"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load user."
      );
    }
  }
);

// Async Thunk for deleting a user
export const deleteUser = createAsyncThunk(
  "user/deleteUser",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`user/${id}`);
      dispatch(removeUser(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the user."
      );
    }
  }
);

// ✅ Async Thunk for updating a user
export const updateUser = createAsyncThunk(
  "user/updateUser",
  async (userData: User, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = userData;
      const response = await api.put(`user/${id}`, rest);

      dispatch(editUser(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update user."
      );
    }
  }
);

// ✅ Async Thunk for creating a user
export const createUser = createAsyncThunk(
  "user/createUser",
  async (newUserData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("user", newUserData);
      dispatch(addUser(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create user."
      );
    }
  }
);

// ✅ Create Drone_user Slice
const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    removeUser(state, action) {
      state.users = state.users.filter(
        (user) => user.id !== action.payload
      );
    },
    editUser(state, action) {
      const index = state.users.findIndex(
        (user) => user.id === action.payload.id
      );
      if (index !== -1) {
        state.users[index] = action.payload;
      }
    },
    addUser(state, action) {
      state.users.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    // other cases like deleteUser...
  },
});

// Export your actions
export const { removeUser, editUser, addUser } =
  userSlice.actions;
export default userSlice.reducer;
