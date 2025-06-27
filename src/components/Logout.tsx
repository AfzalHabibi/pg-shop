// src/components/common/Logout.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const Logout: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('authToken'); // Clear session
    navigate('/auth/login'); // Redirect to login page
  };

  return <button  className="nav-link" onClick={handleLogout}>
    <i className="fa-solid fa-sign-out-alt"></i>
  </button>;
};

export default Logout;
