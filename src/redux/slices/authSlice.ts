import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // loginUser(state, action) {
    //   state.user = action.payload;
    // },
    login(state) {
      state.isAuthenticated = true;
    },
    logout(state) {
      state.isAuthenticated = false;
    },
    
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
