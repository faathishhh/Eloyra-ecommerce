
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { isAxiosError } from "axios";

import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

function RequireAdmin() {
  const { isAuthenticated, logout } = useAuth();

  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    const checkAdmin = async () => {
      try {
        await API.get("dashboard/");

        if (active) {
          setIsAdmin(true);
        }
      } catch (error: unknown) {
        if (!active) return;

        if (isAxiosError(error) && error.response?.status === 401) {
          logout();
          return;
        }

        if (isAxiosError(error) && error.response?.status === 403) {
          setIsAdmin(false);
        }
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    };

    if (isAuthenticated) {
      checkAdmin();
    } else {
      setChecking(false);
    }

    return () => {
      active = false;
    };
  }, [isAuthenticated, logout]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#1f5c46]">
        Checking admin access...
      </div>
    );
  }

  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}

export default RequireAdmin;
