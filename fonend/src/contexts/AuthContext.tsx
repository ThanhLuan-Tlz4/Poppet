import { createContext, useContext, useEffect, useRef, useState } from "react";
import API from "../api/api";

interface User {
  id: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  login: (data: { accessToken: string; refreshToken: string }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as any);

// ================= PARSE JWT =================
const parseJwt = (token: string): any => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: any) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const isRefreshing = useRef(false);

  const refreshAccessToken = async () => {
    if (isRefreshing.current) return;
    isRefreshing.current = true;

    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        logout();
        return;
      }

      const res = await API.post("/auth/refresh_token", { refreshToken });

      login({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
      });

      return res.data.accessToken;
    } catch (err) {
      logout();
    } finally {
      isRefreshing.current = false;
    }
  };

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setLoading(false);
        return;
      }

      const decoded = parseJwt(token);

      // token hết hạn → refresh
      if (!decoded?.exp || decoded.exp * 1000 < Date.now()) {
        await refreshAccessToken();
        setLoading(false);
        return;
      }

      // token còn hạn
      setAccessToken(token);

      API.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${token}`;

      setUser({
        id: decoded.id,
        role: decoded.role,
      });

      setLoading(false);
    };

    init();
  }, []);

  // ================= LOGIN =================
  const login = (data: { accessToken: string; refreshToken: string }) => {
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);

    setAccessToken(data.accessToken);

    API.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${data.accessToken}`;

    const decoded = parseJwt(data.accessToken);

    setUser({
      id: decoded.id,
      role: decoded.role,
    });
  };

  // ================= LOGOUT =================
  const logout = async () => {
    try {
      await API.post("/auth/logout");
    } catch {}

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    delete API.defaults.headers.common["Authorization"];

    setUser(null);
    setAccessToken(null);
  };

  // ================= AUTO REFRESH =================
  useEffect(() => {
    if (!accessToken) return;

    const decoded = parseJwt(accessToken);
    if (!decoded?.exp) return;

    const expireTime = decoded.exp * 1000;
    const timeout = expireTime - Date.now() - 5000;

    if (timeout > 0) {
      const timer = setTimeout(refreshAccessToken, timeout);
      return () => clearTimeout(timer);
    } else {
      refreshAccessToken();
    }
  }, [accessToken]);

  return (
    <AuthContext.Provider
      value={{ user, accessToken, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);