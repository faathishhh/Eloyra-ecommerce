
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Visitors who are not logged in are sent to the login page.
function RequireAuth() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default RequireAuth;
