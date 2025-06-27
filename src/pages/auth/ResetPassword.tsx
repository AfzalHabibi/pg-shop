"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router-dom"
import api from "../../api/axiosInstance" // Import axios instance
import { toast } from "react-toastify"

interface ResetPasswordInputs {
  password: string
  confirm_password: string
}

const ResetPassword: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ResetPasswordInputs>()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isTokenValid, setIsTokenValid] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()
  const { token } = useParams<{ token: string }>()
  console.log(token);
//   return;
  useEffect(() => {
    // Verify token validity when component mounts
    const verifyToken = async () => {
      try {
        const response = await api.get(`/auth/verify-reset-token/${token}`)
        if (response.status === 200) {
          setIsTokenValid(true)
        } else {
          setIsTokenValid(false)
        }
      } catch (error) {
        setIsTokenValid(false)
        toast.error("Invalid or expired reset link. Please request a new one.")
      } finally {
        setIsLoading(false)
      }
    }

    verifyToken()
  }, [token])

  const onSubmit = async (data: ResetPasswordInputs) => {
    setIsSubmitting(true)
    try {
      const response = await api.post(`/auth/reset-password/${token}`, {
        password: data.password,
      })

      if (response.status === 200) {
        toast.success("Password reset successful!")
        navigate("/auth/login")
      }
    } catch (error: any) {
      toast.error(error.response?.data.msg || "Failed to reset password. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="login-form w-100 text-center">
        <h2 className="fs-36 mb-5">Verifying Reset Link</h2>
        <p>Please wait while we verify your reset link...</p>
      </div>
    )
  }

  if (!isTokenValid) {
    return (
      <div className="login-form w-100 text-center">
        <h2 className="fs-36 mb-5">Invalid Reset Link</h2>
        <p>This password reset link is invalid or has expired.</p>
        <div className="mt-4">
          <Link to="/auth/forgot-password" className="login-button d-inline-block px-4 py-2 text-decoration-none">
            Request New Reset Link
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="login-form w-100">
      <h2 className="fs-36 text-center mb-5">Reset Password</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3">
          <label className="fs-14">New Password</label>
          <input
            type="password"
            className={`form-control ${errors.password ? "is-invalid" : ""}`}
            placeholder="New Password"
            {...register("password", {
              required: "Password is required",
              minLength: { value: 6, message: "Password must be at least 6 characters" },
            })}
          />
          {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
        </div>
        <div className="mb-4">
          <label className="fs-14">Confirm Password</label>
          <input
            type="password"
            className={`form-control ${errors.confirm_password ? "is-invalid" : ""}`}
            placeholder="Confirm Password"
            {...register("confirm_password", {
              required: "Please confirm your password",
              validate: (value) => value === watch("password") || "Passwords do not match",
            })}
          />
          {errors.confirm_password && <div className="invalid-feedback">{errors.confirm_password.message}</div>}
        </div>
        <button type="submit" className="login-button w-100" disabled={isSubmitting}>
          {isSubmitting ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  )
}

export default ResetPassword
