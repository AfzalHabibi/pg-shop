// src/redux/slices/contact_formSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface Contact_form {
  id: number;
  category: string;
  user_id: number;
  message: string;
}

interface Contact_formState {
  contact_forms: Contact_form[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: Contact_formState = {
  contact_forms: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching contact_form
export const fetchContact_forms = createAsyncThunk(
  "contact_form/fetchContact_forms",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("contact_form"); // Replace with actual API URL
      return response.data.data; // Assuming response contains { data: [...] }
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load contact_form."
      );
    }
  }
);

// Async Thunk for deleting a contact_form
export const deleteContact_form = createAsyncThunk(
  "contact_form/deleteContact_form",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`contact_form/${id}`);
      dispatch(removeContact_form(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the contact_form."
      );
    }
  }
);

// ✅ Async Thunk for updating a contact_form
export const updateContact_form = createAsyncThunk(
  "contact_form/updateContact_form",
  async (contact_formData: Contact_form, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = contact_formData;
      const response = await api.put(`contact_form/${id}`, rest);

      dispatch(editContact_form(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update contact_form."
      );
    }
  }
);

// ✅ Async Thunk for creating a contact_form
export const createContact_form = createAsyncThunk(
  "contact_form/createContact_form",
  async (newContact_formData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("contact_form", newContact_formData);
      dispatch(addContact_form(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create contact_form."
      );
    }
  }
);

// ✅ Create Drone_contact_form Slice
const contact_formSlice = createSlice({
  name: "contact_forms",
  initialState,
  reducers: {
    removeContact_form(state, action) {
      state.contact_forms = state.contact_forms.filter(
        (contact_form) => contact_form.id !== action.payload
      );
    },
    editContact_form(state, action) {
      const index = state.contact_forms.findIndex(
        (contact_form) => contact_form.id === action.payload.id
      );
      if (index !== -1) {
        state.contact_forms[index] = action.payload;
      }
    },
    addContact_form(state, action) {
      state.contact_forms.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContact_forms.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchContact_forms.fulfilled, (state, action) => {
        state.loading = false;
        state.contact_forms = action.payload;
      })
      .addCase(fetchContact_forms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    // other cases like deleteContact_form...
  },
});

// Export your actions
export const { removeContact_form, editContact_form, addContact_form } =
  contact_formSlice.actions;
export default contact_formSlice.reducer;
