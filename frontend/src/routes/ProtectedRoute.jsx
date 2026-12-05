
import { Navigate, Outlet } from "react-router-dom";
import { hasToken } from "../utils/tokenStorage";

const ProtectedRoute = () => {
  if (!hasToken()) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
