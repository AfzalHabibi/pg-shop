// src/components/common/PasswordInput.tsx
import React, { useState } from 'react';
import { FieldError } from 'react-hook-form';
import '../../styles/PasswordInput.css'; // Import your CSS file for styling

interface PasswordInputProps {
  label?: string;
  error?: FieldError;
  register: any;
  name: string;
  placeholder?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({ label = "Password", error, register, name, placeholder = "Enter your password" }) => {
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className="password-input mb-3">
      <label className="fs-14">{label}</label>
      <div className="password-field-wrapper">
        <input
          type={showPassword ? "text" : "password"}
          className={`custom-form-control ${error ? "is-invalid" : ""}`}
          placeholder={placeholder}
          {...register(name, { required: `${label} is required` })}
        />
        <span className="password-toggle" onClick={togglePasswordVisibility}>
          <i className={`fa ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
        </span>
      </div>
      {error && <span className="error-text">{error.message}</span>}
    </div>
  );
};

export default PasswordInput;
