import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axiosInstance";
import PasswordInput from "../../components/ui/PasswordInput";
import { toast } from "react-toastify";
import { GoogleOAuthProvider } from '@react-oauth/google';
import GoogleLoginButton from "./GoogleLoginButton";
import { GOOGLE_CLIENT_ID } from "../../context/googleAuth";

interface RegisterFormInputs {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirm_password: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

const Register: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInputs>();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: RegisterFormInputs) => {
    try {
      const formatDateToDDMMYYYY = (dateString: string): string => {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear().toString();
        return `${day}/${month}/${year}`;
      };

      const formattedData = {
        ...data,
        dateOfBirth: data.dateOfBirth ? 
          formatDateToDDMMYYYY(data.dateOfBirth) : undefined
      };

      const response = await api.post("/auth/signup", formattedData);
      if (response.status === 201) {
        toast.success("Account created successfully! Please verify OTP sent to your email.");
        navigate(`/auth/verify-otp?email=${data.email}`);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data.msg || "Registration failed. Please try again."
      );
    }
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="login-form w-100">
        <h2 className="fs-36 text-center mb-5">Register</h2>
        
        {/* Google Login Button */}
        {/* <div className="mb-4">
          <GoogleLoginButton redirectTo="/" buttonText="Sign up with Google" />
        </div> */}
        
        {/* Divider */}
        {/* <div className="text-center mb-4">
          <span className="fs-14 text-muted">or create account with email</span>
        </div> */}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row mb-3">
            <div className="col-lg-6">
              <label className="fs-14">First Name</label>
              <input
                type="text"
                className={`custom-form-control ${
                  errors.firstName ? "is-invalid" : ""
                }`}
                placeholder="First Name"
                {...register("firstName", {
                  required: "First name is required",
                })}
              />
              {errors.firstName && (
                <span className="invalid-feedback">First Name is required</span>
              )}
            </div>
            <div className="col-lg-6">
              <label className="fs-14">Last Name</label>
              <input
                type="text"
                className={`custom-form-control ${errors.lastName ? "is-invalid" : ""}`}
                placeholder="Last Name"
                {...register("lastName", { required: "Last name is required" })}
              />
              {errors.lastName && (
                <span className="invalid-feedback">Last Name is required</span>
              )}
            </div>
          </div>
          <div className="mb-3">
            <label className="fs-14">Email Address</label>
            <input
              type="email"
              className={`custom-form-control ${errors.email ? "is-invalid" : ""}`}
              placeholder="Enter your email"
              {...register("email", { required: true })}
            />
            {errors.email && (
              <span className="invalid-feedback">Email is required</span>
            )}
          </div>
          <PasswordInput
            label="Password"
            name="password"
            register={register}
            error={errors.password}
          />
          <PasswordInput
            label="Confirm Password"
            name="confirm_password"
            register={register}
            error={errors.confirm_password}
          />
          
          <div className="mb-5">
            <p className="fs-14 titillium-web-semibold">
              Password must have at least{" "}
              <span className="white-clr">6 characters</span>
            </p>
          </div>
          <button type="submit" className="btn btn-outline-primary w-100 py-3 rounded-0">
            Register
          </button>
          <div className="text-center mt-4">
            <p className="fs-14">
              Already have an account{" "}
              <Link
                to="/auth/login"
                className="text-decoration-underline white-clr"
              >
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </GoogleOAuthProvider>
  );
};

export default Register;