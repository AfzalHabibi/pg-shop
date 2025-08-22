import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

// Event type (adjust fields as needed)
export interface EventType {
  id: number;
  name: string;
  color?: string;
  isActive?: boolean;
}

export interface Event {
  id: number;
  name: string;
  description?: string;
  venue: string;
  address?: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  organizer: string;
  contactInfo?: string;
  imageUrl?: string;
  isActive: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  eventTypeId: number;
  eventType?: EventType;
  userId: number;
  user?: { id: number; userName: string; email: string };
}

interface EventState {
  events: Event[];
  event: Event | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Initial State
const initialState: EventState = {
  events: [],
  event: null,
  loading: false,
  error: null,
  pagination: { page: 1, limit: 10, total: 0, pages: 1 },
};

// Async Thunk for fetching all published events (frontend)
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/event/public', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to load events.'
      );
    }
  }
);

// Async Thunk for fetching a single published event by ID (frontend)
export const fetchEventById = createAsyncThunk(
  'events/fetchEventById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/event/public/${id}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to load event.'
      );
    }
  }
);

// Event Slice
const eventSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch all events
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.events = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch single event
      .addCase(fetchEventById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.event = null;
      })
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.loading = false;
        state.event = action.payload;
      })
      .addCase(fetchEventById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default eventSlice.reducer;