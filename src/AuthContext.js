import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "./api";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("pixelshare_token");
      const storedUser = localStorage.getItem("pixelshare_user");

      if (token && storedUser) {
        try {
          await authAPI.getMe();
          setUser(JSON.parse(storedUser));
        } catch {
          localStorage.removeItem("pixelshare_token");
          localStorage.removeItem("pixelshare_user");
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const response = await authAPI.login(email, password);
    const { access_token, user: userData } = response.data;
    localStorage.setItem("pixelshare_token", access_token);
    localStorage.setItem("pixelshare_user", JSON.stringify(userData));
    setUser(userData);
    return response.data;
  };

  const signup = async (email, password) => {
    const response = await authAPI.signup(email, password);
    const { access_token, user: userData } = response.data;
    if (access_token) {
      localStorage.setItem("pixelshare_token", access_token);
      localStorage.setItem("pixelshare_user", JSON.stringify(userData));
      setUser(userData);
    }
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("pixelshare_token");
    localStorage.removeItem("pixelshare_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};