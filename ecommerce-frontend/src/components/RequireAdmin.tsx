
import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { isAxiosError } from "axios";

import { useAuth } from "../context/AuthContext";
import { useAdminAccess } from "../service/admin/access/useAdminAccess";

function RequireAdmin() {
  const { isAuthenticated, logout } = useAuth();

  const {
    data: isAdmin,
    isLoading,
    isError,
    error,
  } = useAdminAccess(isAuthenticated);

  useEffect(() => {
    if (
      isError &&
      isAxiosError(error) &&
      error.response?.status === 401
    ) {
      logout();
    }
  }, [isError, error, logout]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#1f5c46]">
        Checking admin access...
      </div>
    );
  }

  if (
    isError &&
    isAxiosError(error) &&
    error.response?.status === 401
  ) {
    return <Navigate to="/login" replace />;
  }

  if (isError || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default RequireAdmin;
