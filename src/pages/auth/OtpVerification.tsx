import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/axiosInstance";
import { toast } from "react-toastify";

const OtpVerification: React.FC = () => {
  const navigate = useNavigate();
  const query = new URLSearchParams(useLocation().search);
  const email = query.get("email") || "";
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/verify-otp", { email, otp });
      toast.success("OTP verified! You can now login.");
      navigate("/auth/login");
    } catch (err: any) {
      toast.error(err.response?.data?.msg || "Invalid OTP");
    }
    setLoading(false);
  };

  const handleResend = async () => {
    try {
      await api.post("/auth/resend-otp", { email });
      toast.success("OTP resent to your email.");
    } catch (err: any) {
      toast.error(err.response?.data?.msg || "Failed to resend OTP");
    }
  };

  return (
    <div className="login-form w-100">
      <h2 className="fs-36 text-center mb-5">Verify OTP</h2>
      <form onSubmit={handleVerify}>
        <input
          type="text"
          className="custom-form-control mb-3"
          placeholder="Enter OTP"
          value={otp}
          onChange={e => setOtp(e.target.value)}
          required
        />
        <button type="submit" className="login-button w-100" disabled={loading}>
          Verify
        </button>
      </form>
      <button className="btn btn-link mt-3" onClick={handleResend} disabled={loading}>
        Resend OTP
      </button>
    </div>
  );
};

export default OtpVerification;
