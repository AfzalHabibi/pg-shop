import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CartItem {
  id: number;
  name: string;
  price: number;
  discount?: number;
  quantity: number;
  image: string;
  type: string;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [
    {
      id: 1,
      name: "Men's T-Shirt",
      price: 1000,
      discount: 10,
      quantity: 1,
      image: "/images/p1-img2.jpg",
      type: "clothing",
    },
    {
      id: 2,
      name: "Men's T-Shirt",
      price: 1000,
      discount: 10,
      quantity: 1,
      image: "/images/p1-img2.jpg",
      type: "clothing",
    },
  ],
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
        console.log(JSON.parse(cartItems));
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
