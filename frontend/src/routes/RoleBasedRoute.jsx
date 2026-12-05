
import { Navigate, Outlet } from "react-router-dom";

import { useAuthContext } from "../hooks/useAuthContext";

const RoleBasedRoute = ({ allowedRoles }) => {
  const { user } = useAuthContext();

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default RoleBasedRoute;
