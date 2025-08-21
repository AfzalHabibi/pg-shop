import React, { useState } from "react";
import api from "../../api/axiosInstance";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
      toast.success("If your email exists, you will receive reset instructions.");
    } catch {
      toast.error("Failed to send reset instructions.");
    }
  };

  if (sent) {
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
    );
  }

  return (
    <div className="login-form w-100">
      <h2 className="fs-36 text-center mb-5">Forgot Password</h2>
      <p className="text-center mb-4">
        Enter your email address and we'll send you instructions to reset your password.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="fs-14">Email Address</label>
          <input
            type="email"
            className="custom-form-control"
            placeholder="example@mail.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-outline-primary w-100 py-3 rounded-0">
          Send Reset Link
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
  );
};

export default ForgotPassword;
