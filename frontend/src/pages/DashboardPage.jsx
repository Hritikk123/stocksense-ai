
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { useCurrentUser, useLogout } from "../hooks/useAuth";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useCurrentUser();
  const logout = useLogout();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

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

  if (isError) {
    return (
      <Box sx={{ maxWidth: 600, mx: "auto", mt: 8, p: 3 }}>
        <Alert severity="error">
          {error?.response?.data?.message ||
            "Unable to retrieve your account. Please log in again."}
        </Alert>

        <Button
          sx={{ mt: 2 }}
          variant="contained"
          onClick={handleLogout}
        >
          Return to login
        </Button>
      </Box>
    );
  }

  const user = data?.data?.user ?? data?.user ?? data?.data ?? data;

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f4f6f8", p: 4 }}>
      <Paper
        elevation={2}
        sx={{ maxWidth: 800, mx: "auto", p: 4, borderRadius: 3 }}
      >
        <Typography variant="h4" fontWeight={700} gutterBottom>
          StockSense AI Dashboard
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Welcome! Your frontend is connected to your backend.
        </Typography>

        <Typography variant="h6">
          Hello, {user?.name || "User"}!
        </Typography>

        <Typography sx={{ mt: 1 }}>
          Email: {user?.email || "Not available"}
        </Typography>

        <Typography sx={{ mt: 1 }}>
          Role: {user?.role || "user"}
        </Typography>

        <Button
          variant="contained"
          color="error"
          onClick={handleLogout}
          sx={{ mt: 4 }}
        >
          Logout
        </Button>
      </Paper>
    </Box>
  );
};

export default DashboardPage;
