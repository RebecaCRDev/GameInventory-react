import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar token al cargar la aplicación
    if (token) {
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/api/auth/verify?token=${token}`,
      );
      setUser(response.data.user);
    } catch (error) {
      // Token inválido, limpiar
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(
        "http://localhost:8000/api/auth/login",
        {
          email,
          password,
        },
      );

      const { access_token, user } = response.data;

      localStorage.setItem("token", access_token);
      setToken(access_token);
      setUser(user);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Error al iniciar sesión",
      };
    }
  };

  const registro = async (nombre, email, password) => {
    try {
      await axios.post("http://localhost:8000/api/auth/registro", {
        nombre,
        email,
        password,
        rol: "usuario",
      });

      // Después de registrar, hacer login automáticamente
      return await login(email, password);
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Error al registrar usuario",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    login,
    registro,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.rol === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};
