/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("strayhaven_user");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem("strayhaven_token");
      if (!token) {
        setIsBootstrapping(false);
        return;
      }
      try {
        const me = await api.requestMe();
        setUser({
          id: me.id,
          name: me.full_name || me.name,
          email: me.email,
          role: me.role,
        });
      } catch {
        localStorage.removeItem("strayhaven_token");
        setUser(null);
      } finally {
        setIsBootstrapping(false);
      }
    };
    bootstrap();
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem("strayhaven_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("strayhaven_user");
    }
  }, [user]);

  const login = async ({ email, password }) => {
    const data = await api.login({ email, password });
    localStorage.setItem("strayhaven_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const signup = async ({ name, email, password, role, phone }) => {
    const data = await api.signup({ name, email, password, role, phone });
    localStorage.setItem("strayhaven_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("strayhaven_token");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      signup,
      logout,
    }),
    [user, isBootstrapping],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
