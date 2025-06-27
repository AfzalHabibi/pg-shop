import { configureStore } from "@reduxjs/toolkit";
import droneReducer from "./slices/droneSlice";
import authReducer from "./slices/authSlice";
import categoryReducer from "./slices/categorySlice";
import partReducer from "./slices/partSlice";
import items_in_the_boxReducer from "./slices/items_in_the_boxSlice";
import drone_partReducer from "./slices/drone_partSlice";
import reviewReducer from "./slices/reviewSlice";
import orderReducer from "./slices/orderSlice";
import userReducer from "./slices/userSlice";
import notificationReducer from "./slices/notificationSlice";
import contact_formReducer from "./slices/contact_formSlice";
import cartReducer from "./slices/cartSlice";

export const store = configureStore({
  reducer: {
    drones: droneReducer,
    auth: authReducer,
    categories: categoryReducer,
    parts: partReducer,
    items_in_the_boxs: items_in_the_boxReducer,
    drone_parts: drone_partReducer,
    reviews: reviewReducer,
    orders: orderReducer,
    users: userReducer,
    notifications: notificationReducer,
    contact_forms: contact_formReducer,
    cart: cartReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
