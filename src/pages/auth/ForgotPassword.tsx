"use client"

import type React from "react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import api from "../../api/axiosInstance" // Import axios instance
import { toast } from "react-toastify"

interface ForgotPasswordInputs {
  email: string
}

const ForgotPassword: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInputs>()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const onSubmit = async (data: ForgotPasswordInputs) => {
    setIsSubmitting(true)
    try {
      const response = await api.post("/auth/forgot-password", data)
      if (response.status === 200) {
        setEmailSent(true)
        toast.success("Password reset instructions sent to your email!")
      }
    } catch (error: any) {
      toast.error(error.response?.data.msg || "Failed to send reset email. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (emailSent) {
    return (
      <div className="login-form w-100">
        <h2 className="fs-36 text-center mb-5">Check Your Email</h2>
        <div className="text-center mb-4">
          <p>We've sent password reset instructions to your email address.</p>
          <p>Please check your inbox and follow the link to reset your password.</p>
        </div>
        <div className="text-center mt-4">
          <p className="fs-14 titillium-web-semibold">
            Return to{" "}
            <Link to="/auth/login" className="text-decoration-none titillium-web-semibold text-secondary">
              Login
            </Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="login-form w-100">
      <h2 className="fs-36 text-center mb-5">Forgot Password</h2>
      <p className="text-center mb-4">
        Enter your email address and we'll send you instructions to reset your password.
      </p>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-4">
          <label className="fs-14">Email Address</label>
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
        <button type="submit" className="login-button w-100" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Reset Password"}
        </button>
        <div className="text-center mt-4">
          <p className="fs-14 titillium-web-semibold">
            Remember your password?{" "}
            <Link to="/auth/login" className="text-decoration-none titillium-web-semibold text-secondary">
              Login
            </Link>
          </p>
        </div>
      </form>
    </div>
  )
}

export default ForgotPassword
