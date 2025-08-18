import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CartItem {
  id: number;
  productId?: number;
  variantId?: number;
  name: string;
  price: number;
  originalPrice?: number;
  sku?: string;
  discount?: number;
  quantity: number;
  image: string;
  type: string;
  maxQuantity?: number;
  attributes?: any;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<CartItem>) {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id
      );
      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }
      localStorage.setItem("CartState", JSON.stringify(state.items)); // Save to local storage
    },
    updateQuantity(
      state,
      action: PayloadAction<{ id: number; quantity: number }>
    ) {
      const item = state.items.find((item) => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
        localStorage.setItem("CartState", JSON.stringify(state.items));
      }
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
      localStorage.setItem("CartState", JSON.stringify(state.items)); // Save to local storage
    },
    clearCart(state) {
      localStorage.removeItem("CartState"); // Remove from local storage
      state.items = []; // Clear all items from the cart
    },
    populateCartItemsFromLocalStorage(state) {
      const cartItems = localStorage.getItem("CartState");
      if (cartItems) {
        state.items = [];
        state.items = JSON.parse(cartItems);
      }
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  populateCartItemsFromLocalStorage,
} = cartSlice.actions;
export default cartSlice.reducer;
