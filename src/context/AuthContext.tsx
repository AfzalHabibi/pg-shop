import { createContext, useContext, useState, ReactNode, useEffect } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  userData: object | null;
  isLoggedIn: () => boolean; // Function to check if the user is logged in
  login: (token: string) => void;
  logout: () => void;
  userInformation: () => object | null; // Function to get user information
  updateUser: (user: object) => void; // Function to update user information
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Retrieve token from localStorage
  const storedToken = localStorage.getItem("authToken");
  const storedUserInfo = localStorage.getItem("userInfo");
  const [token, setToken] = useState<string | null>(storedToken);
  const [userData, setUserData] = useState<string | null>(storedUserInfo);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!storedToken);
  
  useEffect(() => {
    if (token) {
      localStorage.setItem("authToken", token); // Optional: Persist login
      localStorage.setItem("userInfo", userData); // Optional: Persist login
    } else {
      localStorage.removeItem("authToken"); // Optional: Clear on logout
      localStorage.removeItem("userInfo"); // Optional: Persist login
    }
  }, [token]);

  
  const login = (data: object, token: string) => {
    // @ts-ignore
    setUserData(data);
    setToken(token);
    setIsAuthenticated(true);

    // localStorage.setItem("authToken", token);
  };

  const logout = () => {
    // setIsAuthenticated(false);
    // localStorage.removeItem("authToken");
    setToken(null);
    setUserData(null);
    setIsAuthenticated(false);
  };

  // check if the token is still valid
  const isLoggedIn = () => {
    // Logic to check if the token is valid (e.g., decode it and check expiration)
    // For simplicity, we assume the token is valid if it's not null    
    return !!token;
  }

  const userInformation: any = () => {
    // Logic to get user information from the token or localStorage
    // For simplicity, we return the user data from localStorage
    const userInfo = localStorage.getItem("userInfo");
    return userInfo ? JSON.parse(userInfo) : null;
  }


  const updateUser = (user: object) => {
    // @ts-ignore
    setUserData(user);
    localStorage.setItem("userInfo", JSON.stringify(user)); // Update localStorage with the updated user information
    
    // Trigger a custom event to notify other components about the user update
    window.dispatchEvent(new CustomEvent('userUpdated', { detail: user }));
  }


  return (
    // <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
  // @ts-ignore
    <AuthContext.Provider value={{ isAuthenticated, token, login, logout, isLoggedIn, userInformation, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
