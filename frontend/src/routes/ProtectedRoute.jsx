
import { Navigate, Outlet } from "react-router-dom";
import {
  Box,
  CircularProgress,
} from "@mui/material";

import { useAuthContext } from "../hooks/useAuthContext";

const ProtectedRoute = () => {
  const {
    isAuthenticated,
    isLoading,
  } = useAuthContext();

  if (isLoading) {
    return (
      <Box
        minHeight="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
