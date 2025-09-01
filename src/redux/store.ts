import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import categoryReducer from "./slices/categorySlice";
import productsReducer from "./slices/productSlice";
import brandReducer from "./slices/brandSlice";
import reviewReducer from "./slices/reviewSlice";
import orderReducer from "./slices/orderSlice";
import userReducer from "./slices/userSlice";
import notificationReducer from "./slices/notificationSlice";
import contact_formReducer from "./slices/contact_formSlice";
import cartReducer from "./slices/cartSlice";
import wishlistReducer from "./slices/wishlistSlice";
import paymentReducer from "./slices/paymentSlice";
import returnRefundReducer from "./slices/returnRefundSlice";
import couponReducer from "./slices/couponSlice";
import eventsReducer from "./slices/eventSlice";
import checkoutReducer from "./slices/checkoutSlice";

export const store = configureStore({
  reducer: {
    products: productsReducer,
    auth: authReducer,
    brands: brandReducer,
    categories: categoryReducer,
    reviews: reviewReducer,
    orders: orderReducer,
    users: userReducer,
    notifications: notificationReducer,
    contact_forms: contact_formReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    payment: paymentReducer,
    returnRefund: returnRefundReducer,
    coupon: couponReducer,
    events: eventsReducer,
    checkout: checkoutReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
      immutableCheck: {
        // Disable immutable check in development to improve performance
        warnAfter: 128, // Increase threshold from 32ms to 128ms
      },
    }),
});

// Add store to window for debugging in development
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  (window as any).store = store;
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
