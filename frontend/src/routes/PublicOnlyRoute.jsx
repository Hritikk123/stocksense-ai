
import { Navigate, Outlet } from "react-router-dom";
import {
  Box,
  CircularProgress,
} from "@mui/material";

import { useAuthContext } from "../hooks/useAuthContext";

const PublicOnlyRoute = () => {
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

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicOnlyRoute;
