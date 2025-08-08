import api from '../api/axiosInstance';

// Google OAuth configuration
export const GOOGLE_CLIENT_ID = "123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com"; // Replace with your actual client ID

export interface GoogleProfile {
  id: string;
  email: string;
  name: string;
  given_name: string;
  family_name: string;
  picture?: string;
}

export interface GoogleAuthResponse {
  success: boolean;
  data?: {
    user: any;
    token: string;
  };
  msg?: string;
}

// Handle Google OAuth token authentication
export const authenticateWithGoogle = async (googleToken: string, profile: GoogleProfile): Promise<GoogleAuthResponse> => {
  try {
    const response = await api.post('/auth/google/token', {
      googleToken,
      profile: {
        id: profile.id,
        email: profile.email,
        name: {
          givenName: profile.given_name,
          familyName: profile.family_name
        },
        emails: [{ value: profile.email }]
      }
    });

    return {
      success: response.data.success,
      data: response.data.data,
      msg: response.data.msg
    };
  } catch (error: any) {
    console.error('Google authentication error:', error);
    return {
      success: false,
      msg: error.response?.data?.msg || 'Google authentication failed'
    };
  }
};

// Handle the redirect URL authentication (for web flow)
export const handleGoogleCallback = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  const user = urlParams.get('user');
  const error = urlParams.get('error');

  if (error) {
    throw new Error('Google authentication failed');
  }

  if (token && user) {
    return {
      token,
      user: JSON.parse(decodeURIComponent(user))
    };
  }

  return null;
};