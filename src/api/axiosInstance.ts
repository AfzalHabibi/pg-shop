import axios from "axios";
import config from "../config"; // Import API URL from config

const api = axios.create({
  baseURL: config.API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor - Attaching Bearer Token
api.interceptors.request.use(
  (request) => {
    const token = localStorage.getItem("authToken"); // Get token from storage
    if (token) {
      request.headers.Authorization = `Bearer ${token}`;
    }
    return request;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor - Handling Unauthorized Access
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        localStorage.removeItem("authToken"); // Clear token on 401
        // alert("Session expired. Please log in again."); // Notify user
        // window.location.href = "/login"; // Redirect to login page
      }
    }
    return Promise.reject(error);
  }
);

export default api;
