import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { handleGoogleCallback } from '../../context/googleAuth';
import { toast } from 'react-toastify';

const GoogleAuthSuccess: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const result = handleGoogleCallback();
      
      if (result) {
        toast.success('Google login successful!');
        // @ts-ignore
        login(JSON.stringify(result.user), result.token);
        navigate('/');
      } else {
        toast.error('Authentication failed');
        navigate('/auth/login');
      }
    } catch (error) {
      console.error('Google auth callback error:', error);
      toast.error('Authentication failed');
      navigate('/auth/login');
    }
  }, [login, navigate]);

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100">
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Completing Google authentication...</p>
      </div>
    </div>
  );
};

export default GoogleAuthSuccess;