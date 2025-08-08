import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import { ToastContainer } from "react-toastify";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";
import "slick-carousel/slick/slick.css";
import ReturnLayout from "../src/components/Return";
import ReturnProduct from "../src/components/ReturnProduct";
import ReturnReason from "../src/components/ReturnReason";
import "slick-carousel/slick/slick-theme.css";
// CONTEXT
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
// COMMON
import Loader from "./components/ui/CustomLoader";
// import RouteLoader from "./components/common/RouteLoader"; // ✅ New loader for route changes
// LAYOUTS
import Layout from "./components/layouts/Layout";
import AuthLayout from "./components/layouts/AuthLayout";
// PRIVATE ROUTE
import PrivateRoute from "./components/common/PrivateRoute";
import CheckoutCart from "./pages/CheckoutCart";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyOtp from "./pages/auth/OtpVerification";
import ResetPassword from "./pages/auth/ResetPassword";
import ReturnDelivery from "./components/ReturnDelivery";
import Blog from "./pages/Blog";
import BlogSingle from "./pages/BlogSingle";
import ReturnRefund from "./components/ReturnRefund";
import ReturnConfirmation from "./components/ReturnConfirmation";
// Lazy-loaded pages
const Home = React.lazy(() => import("./pages/Home"));
const AboutUs = React.lazy(() => import("./pages/AboutUs"));
const Contact = React.lazy(() => import("./pages/Contact"));
const Shop = React.lazy(() => import("./pages/Shop"));
import ShopDetail from "./pages/ShopDetail";
import GoogleAuthSuccess from "./pages/auth/GoogleAuthSuccess";
const Login = React.lazy(() => import("./pages/auth/Login"));
const Register = React.lazy(() => import("./pages/auth/Register"));

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Suspense fallback={<Loader />}>
              {/* <RouteLoader /> ✅ Show loader on every route change */}
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="about-us" element={<AboutUs />} />
                  <Route path="shop" element={<Shop />} />
                  <Route path="/shop-detail/:id" element={<ShopDetail />} />
                  <Route path="contact" element={<Contact />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/single" element={<BlogSingle />} />
                  {/* Protected routes */}
                  <Route element={<PrivateRoute />}>
                    <Route path="checkout/cart" element={<CheckoutCart />} />
                    <Route path="profile" element={<Profile />} />
                  </Route>
                  <Route path="/return" element={<ReturnLayout />}>
                    <Route index element={<ReturnProduct />} />
                    <Route path="reason" element={<ReturnReason />} />
                    <Route path="delivery" element={<ReturnDelivery />} />
                    <Route path="refund" element={<ReturnRefund />} />
                    <Route path="confirmation" element={<ReturnConfirmation />} />
                  </Route>
                </Route>

                <Route path="/auth" element={<AuthLayout />}>
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="forgot-password" element={<ForgotPassword />} />
                  <Route path="verify-otp" element={<VerifyOtp />} />
                  <Route path="google/success" element={<GoogleAuthSuccess />} />
                  <Route
                    path="reset-password/:token"
                    element={<ResetPassword />}
                  />
                </Route>
              </Routes>
            </Suspense>
          </Router>
          <ToastContainer position="bottom-right" autoClose={3000} />
        </AuthProvider>
      </ThemeProvider>
    </Provider>
  );
};

export default App;
