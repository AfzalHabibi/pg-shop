import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axiosInstance";
import { toast } from "react-toastify";

const ResetPassword: React.FC = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success("Password reset! You can now login.");
      navigate("/auth/login");
    } catch (err: any) {
      toast.error(err.response?.data?.msg || "Failed to reset password.");
    }
  };

  return (
    <div className="login-form w-100">
      <h2 className="fs-36 text-center mb-5">Reset Password</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          className="custom-form-control mb-3"
          placeholder="Enter new password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="login-button w-100">
          Reset Password
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;
