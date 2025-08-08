import React from 'react';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authenticateWithGoogle, GoogleProfile } from '../../context/googleAuth';

interface GoogleLoginButtonProps {
  redirectTo?: string;
  buttonText?: string;
}

const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({ 
  redirectTo = "/", 
  buttonText = "Continue with Google" 
}) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      if (!credentialResponse.credential) {
        toast.error('No credential received from Google');
        return;
      }

      // Decode the JWT token to get user info
      const decoded: any = jwtDecode(credentialResponse.credential);
      
      const profile: GoogleProfile = {
        id: decoded.sub,
        email: decoded.email,
        name: decoded.name,
        given_name: decoded.given_name,
        family_name: decoded.family_name,
        picture: decoded.picture
      };

      // Authenticate with our backend
      const result = await authenticateWithGoogle(credentialResponse.credential, profile);

      if (result.success && result.data) {
        toast.success('Google login successful!');
        // @ts-ignore
        login(JSON.stringify(result.data.user), result.data.token);
        navigate(redirectTo);
      } else {
        toast.error(result.msg || 'Google authentication failed');
      }
    } catch (error: any) {
      console.error('Google login error:', error);
      toast.error('Google authentication failed. Please try again.');
    }
  };

  const handleGoogleError = () => {
    toast.error('Google authentication failed. Please try again.');
  };

  return (
    <div className="google-login-wrapper">
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        useOneTap={false}
        text="continue_with"
        shape="rectangular"
        theme="outline"
        size="large"
        width="100%"
      />
    </div>
  );
};

export default GoogleLoginButton;