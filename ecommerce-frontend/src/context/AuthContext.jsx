
import { createContext, useContext, useState } from "react";
import API from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [accessToken, setAccessToken] = useState(
        localStorage.getItem("access")
    );

    const [loading, setLoading] = useState(false);

    // LOGIN
    const login = async (email, password) => {
        setLoading(true);

        try {
            const response = await API.post("login/", {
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
export const useAuth = () => {
    return useContext(AuthContext);
};
