import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axiosInstance"; // Import axios instance
import { toast } from "react-toastify";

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
  const location = useLocation(); // Get the location object
  const redirectTo = location.state?.redirectTo || "/"; // Default to home if no redirectTo is provided

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo); // Redirect to the target route if already logged in
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const response = await api.post("/auth/signin", data);
      if (response.status === 200) {
        toast.success("Signin successful!");
        let result = response.data.data;
        // @ts-ignore
        login(JSON.stringify(result.user), result.token);
        navigate(redirectTo); // Redirect to the target route after login
      }
    } catch (error: any) {
      toast.error(error.response?.data.msg || "Signin failed. Please try again.");
    }
  };

  return (
    <div className="login-form w-100">
        <h2 className='fs-36 text-center mb-5'>Login</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-3">
              <label className='fs-14 '>Email Address</label>
              <input
                type="email"
                className={`form-control ${errors.email ? "is-invalid" : ""}`}
                placeholder="example@mail.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                    message: "Enter a valid email",
                  },
                })}
              />
              {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
            </div>
            <div className="mb-3">
              <label className='fs-14 '>Password</label>
              <input
                type="password"
                className={`form-control ${errors.password ? "is-invalid" : ""}`}
                placeholder="Password"
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Password must be at least 6 characters" },
                })}
              />
              {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
            </div>
            <div className="mb-3 text-end">
                <Link to="/auth/forgot-password" className="forgot-password titillium-web-bold text-secondary">Forgot Password?</Link>
            </div>
            <button type="submit" className="login-button w-100">Login</button>
            <div className="text-center mt-4">
                <p className="fs-14 titillium-web-semibold">Don't have an account? <Link to="/auth/register" className="text-decoration-none titillium-web-semibold text-secondary">Register</Link></p>
            </div>
        </form>
    </div>
  );
};

export default Login;
