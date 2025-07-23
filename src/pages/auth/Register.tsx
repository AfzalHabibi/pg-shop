import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axiosInstance"; // Import axios instance
import PasswordInput from "../../components/ui/PasswordInput";
import { toast } from "react-toastify";

interface RegisterFormInputs {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirm_password: string;
  phoneNumber?: string;
  dateOfBirth?: string;
}

const Register: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInputs>();

  const { isAuthenticated } = useAuth(); // Ensure you check authentication
  const navigate = useNavigate();
  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/"); // Prevent logged-in users from accessing the login page
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: RegisterFormInputs) => {
    try {
      // Format date of birth to DD/MM/YYYY format as required by backend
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

      const response = await api.post("/auth/customer-signup", formattedData);
      // check if the response is successful and contains the token
      if (response.status === 201) {
        toast.success("Account created successfully!");
        navigate("/auth/login"); // Redirect to login after successful registration
      }
    } catch (error) {
      toast.error(
        error.response?.data.msg || "Registration failed. Please try again."
      );
    }
  };
  return (
    <div className="login-form w-100">
      <h2 className="fs-36 text-center mb-5">Register</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="row mb-3">
          <div className="col-lg-6">
            <label className="fs-14">First Name</label>
            <input
              type="text"
              className={`form-control ${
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
              className={`form-control ${errors.lastName ? "is-invalid" : ""}`}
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
            className={`form-control ${errors.email ? "is-invalid" : ""}`}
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
        <div className="mb-3">
          <label className="fs-14">Phone Number (Optional)</label>
          <input
            type="tel"
            className={`form-control ${errors.phoneNumber ? "is-invalid" : ""}`}
            placeholder="Enter your phone number"
            {...register("phoneNumber", {
              pattern: {
                value: /^\+?[\d\s\-\(\)]{10,20}$/,
                message: "Invalid phone number format"
              }
            })}
          />
          {errors.phoneNumber && (
            <span className="invalid-feedback">{errors.phoneNumber.message}</span>
          )}
        </div>
        <div className="mb-3">
          <label className="fs-14">Date of Birth (Optional)</label>
          <input
            type="date"
            className={`form-control ${errors.dateOfBirth ? "is-invalid" : ""}`}
            {...register("dateOfBirth")}
          />
          {errors.dateOfBirth && (
            <span className="invalid-feedback">{errors.dateOfBirth.message}</span>
          )}
        </div>
        <div className="mb-5">
          <p className="fs-14 titillium-web-semibold">
            Password must have at least{" "}
            <span className="white-clr">16 characters</span>,{" "}
            <span className="white-clr">one uppercase letter</span>, &{" "}
            <span className="white-clr">two special characters</span>
          </p>
        </div>
        <button type="submit" className="login-button w-100">
          Register
        </button>
        <div className="text-center mt-4">
          <p className="fs-14 ">
            Already have an account{" "}
            <Link
              to="/auth/login"
              className="text-decoration-underline white-clr "
            >
              Login
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Register;
