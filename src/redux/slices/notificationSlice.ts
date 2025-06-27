// src/redux/slices/notificationSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
}

interface NotificationState {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: NotificationState = {
  notifications: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching notification
export const fetchNotifications = createAsyncThunk(
  "notification/fetchNotifications",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("notification"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load notification."
      );
    }
  }
);

// Async Thunk for deleting a notification
export const deleteNotification = createAsyncThunk(
  "notification/deleteNotification",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`notification/${id}`);
      dispatch(removeNotification(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the notification."
      );
    }
  }
);

// ✅ Async Thunk for updating a notification
export const updateNotification = createAsyncThunk(
  "notification/updateNotification",
  async (notificationData: Notification, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = notificationData;
      const response = await api.put(`notification/${id}`, rest);

      dispatch(editNotification(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update notification."
      );
    }
  }
);

// ✅ Async Thunk for creating a notification
export const createNotification = createAsyncThunk(
  "notification/createNotification",
  async (newNotificationData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("notification", newNotificationData);
      dispatch(addNotification(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create notification."
      );
    }
  }
);

// ✅ Create Drone_notification Slice
const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    removeNotification(state, action) {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
    editNotification(state, action) {
      const index = state.notifications.findIndex(
        (notification) => notification.id === action.payload.id
      );
      if (index !== -1) {
        state.notifications[index] = action.payload;
      }
    },
    addNotification(state, action) {
      state.notifications.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    // other cases like deleteNotification...
  },
});

// Export your actions
export const { removeNotification, editNotification, addNotification } =
  notificationSlice.actions;
export default notificationSlice.reducer;
