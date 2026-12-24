
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import {
  loginUser,
  adminLoginUser,
} from "../service/auth/authApi";

import type {
  LoginCredentials,
  LoginResponse,
} from "../service/auth/types";

interface AuthContextType {
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  adminLogin: (email: string, password: string) => Promise<LoginResponse>;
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

  const saveTokens = (data: LoginResponse) => {
    const { access, refresh } = data;

    if (!access || !refresh) {
      throw new Error("Invalid authentication response.");
    }

    localStorage.setItem("access", access);
    localStorage.setItem("refresh", refresh);
    setAccessToken(access);

    return data;
  };

  const login = async (
    email: string,
    password: string,
  ): Promise<LoginResponse> => {
    setLoading(true);

    try {
      const credentials: LoginCredentials = { email, password };
      const data = await loginUser(credentials);

      return saveTokens(data);
    } finally {
      setLoading(false);
    }
  };

  const adminLogin = async (
    email: string,
    password: string,
  ): Promise<LoginResponse> => {
    setLoading(true);

    try {
      const credentials: LoginCredentials = { email, password };
      const data = await adminLoginUser(credentials);

      return saveTokens(data);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    setAccessToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        isAuthenticated: Boolean(accessToken),
        loading,
        login,
        adminLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
};
