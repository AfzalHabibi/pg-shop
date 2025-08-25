import React from "react";
import { useForm } from "react-hook-form";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axiosInstance";
import { toast } from "react-toastify";
import PasswordInput from "../../components/ui/PasswordInput";

interface ResetPasswordInputs {
  password: string;
}

const ResetPassword: React.FC = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInputs>();

  const onSubmit = async (data: ResetPasswordInputs) => {
    try {
      await api.post(`/auth/reset-password/${token}`, { password: data.password });
      toast.success("Password reset! You can now login.");
      navigate("/auth/login");
    } catch (err: any) {
      toast.error(err.response?.data?.msg || "Failed to reset password.");
    }
  };

  return (
    <div className="login-form w-100">
      <h2 className="fs-36 text-center mb-5">Reset Password</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <PasswordInput
          label="New Password"
          name="password"
          register={register}
          error={errors.password}
          placeholder="Enter new password"
        />
        <button type="submit" className="btn btn-outline-primary w-100 py-3 rounded-0">
          Reset Password
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;