// src/redux/slices/orderSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

interface OrderItem {
  id: number;
  orderId: number;
  variantId: number;
  quantity: number;
  price: number;
  discount: number;
  tax: number;
  createdAt: string;
  variant: {
    id: number;
    name: string;
    sku: string;
    price: number;
    originalPrice?: number;
    weight?: number
    length?: number
    width?: number
    height?: number
    images?: any;
    variantImages?: Array<{
      id: number;
      url: string;
    }>;
  };
}

interface Address {
  id: number;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phoneNumber?: string;
  type: 'SHIPPING' | 'BILLING';
}

interface OrderStatusHistory {
  id: number;
  orderId: number;
  status: string;
  notes?: string;
  createdAt: string;
}

interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  totalAmount: number;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  status: string;
  orderDate: string;
  shippingAddressId?: number;
  billingAddressId?: number;
  createdAt: string;
  updatedAt: string;

  // Relations
  user?: {
    id: number;
    userName: string;
    email: string;
  };
  items: OrderItem[];
  shippingAddress?: Address;
  billingAddress?: Address;
  statusHistory: OrderStatusHistory[];
}

interface OrderState {
  orders: Order[];
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: OrderState = {
  orders: [],
  loading: false,
  error: null,
};

// Async Thunk for fetching order
export const fetchOrders = createAsyncThunk(
  "order/fetchOrders",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("order");
      return response.data.data.orders; // Backend returns paginated data with orders array
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load order."
      );
    }
  }
);

// Async Thunk for fetching orders by user ID
export const fetchOrdersByUserId = createAsyncThunk(
  "order/fetchOrdersByUserId",
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/order/user/${userId}`); // Updated to match backend route
      return response.data.data.orders; // Backend returns paginated data
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load orders for the user."
      );
    }
  }
);

// Async Thunk for deleting a order
export const deleteOrder = createAsyncThunk(
  "order/deleteOrder",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`order/${id}`);
      dispatch(removeOrder(id)); // Update store after deleting
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete the order."
      );
    }
  }
);

// ✅ Async Thunk for updating a order
export const updateOrder = createAsyncThunk(
  "order/updateOrder",
  async (orderData: Order, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = orderData;
      const response = await api.put(`order/${id}`, rest);

      dispatch(editOrder(response.data.data)); // Update store after successful edit
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update order."
      );
    }
  }
);

// ✅ Async Thunk for creating a order
export const createOrder = createAsyncThunk(
  "order/createOrder",
  async (newOrderData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("order", newOrderData);
      dispatch(addOrder(response.data.data)); // Update store after successful creation
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create order."
      );
    }
  }
);

// ✅ Create Drone_order Slice
const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    removeOrder(state, action) {
      state.orders = state.orders.filter(
        (order) => order.id !== action.payload
      );
    },
    editOrder(state, action) {
      const index = state.orders.findIndex(
        (order) => order.id === action.payload.id
      );
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
    },
    addOrder(state, action) {
      state.orders.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchOrdersByUserId.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrdersByUserId.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrdersByUserId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Export your actions
export const { removeOrder, editOrder, addOrder } = orderSlice.actions;
export default orderSlice.reducer;
