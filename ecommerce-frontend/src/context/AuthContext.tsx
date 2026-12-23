
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import API from "../api/axios";

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  access: string;
  refresh: string;
  [key: string]: unknown;
}

interface AuthContextType {
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [accessToken, setAccessToken] = useState<string | null>(
    localStorage.getItem("access"),
  );

  const [loading, setLoading] = useState(false);

  // LOGIN
  const login = async (
    email: LoginCredentials["email"],
    password: LoginCredentials["password"],
  ): Promise<LoginResponse> => {
    setLoading(true);

    try {
      const response = await API.post<LoginResponse>("login/", {
        email,
        password,
      });

      const { access, refresh } = response.data;

      if (!access || !refresh) {
        throw new Error("Invalid authentication response.");
      }

      localStorage.setItem("access", access);
      localStorage.setItem("refresh", refresh);

      setAccessToken(access);

      return response.data;
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    setAccessToken(null);
  };

  const isAuthenticated = Boolean(accessToken);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        isAuthenticated,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// CUSTOM AUTH HOOK
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
};
