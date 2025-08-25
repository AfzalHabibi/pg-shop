import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axiosInstance";
import { toast } from "react-toastify";
import { GoogleOAuthProvider } from '@react-oauth/google';

import PasswordInput from "../../components/ui/PasswordInput";
import GoogleLoginButton from "./GoogleLoginButton";
import { GOOGLE_CLIENT_ID } from "../../context/googleAuth";

interface LoginFormInputs {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>();

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.redirectTo || "/";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo);
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const response = await api.post("/auth/signin", data);
      if (response.status === 200) {
        let result = response.data.data;

        if (result.user?.status && result.user.status.toLowerCase() !== "active") {
          toast.error("Your account is no longer active. Please contact support.");
          return;
        }

        toast.success("Signin successful!");
        // @ts-ignore
        login(JSON.stringify(result.user), result.token);
        navigate(redirectTo);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data.msg || "Signin failed. Please try again."
      );
    }
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="login-form w-100">
        <h1 className="fs-36 text-center mb-5">Login</h1>
        
        {/* Google Login Button */}
        {/* <div className="mb-4">
          <GoogleLoginButton redirectTo={redirectTo} />
        </div> */}
        
        {/* Divider */}
        {/* <div className="text-center mb-4">
          <span className="fs-14 text-muted">or continue with email</span>
        </div> */}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-3">
            <label className="fs-14">Email Address</label>
            <input
              type="email"
              className={`custom-form-control ${errors.email ? "is-invalid" : ""}`}
              placeholder="example@mail.com"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                  message: "Enter a valid email",
                },
              })}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email.message}</div>
            )}
          </div>
          <PasswordInput
            label="Password"
            name="password"
            register={register}
            error={errors.password}
            placeholder="Password"
          />
          <div className="mb-3 text-end">
            <Link to="/auth/forgot-password" className="forgot-password">
              Forgot Password?
            </Link>
          </div>
          <button type="submit" className="btn btn-outline-primary w-100 py-3 rounded-0">
            Login
          </button>
          <div className="text-center mt-4">
            <p className="fs-14 titillium-web-semibold">
              Don't have an account?{" "}
              <Link to="/auth/register" className="forgot-password">
                Register
              </Link>
            </p>
          </div>
        </form>
      </div>
    </GoogleOAuthProvider>
  );
};

export default Login;