
import {
  Box,
  Button,
  Paper,
  Typography,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";

const DashboardPage = () => {
  const navigate = useNavigate();

  const { user, logout } = useAuthContext();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
};

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#f4f6f8",
        p: 4,
      }}
    >
      <Paper
        elevation={2}
        sx={{
          maxWidth: 800,
          mx: "auto",
          p: 4,
          borderRadius: 3,
        }}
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

        {user?.role === "admin" && (
          <Button
            variant="outlined"
            sx={{ mt: 3, mr: 2 }}
            onClick={() => navigate("/admin")}
          >
            Open Admin Panel
          </Button>
        )}

        <Button
          type="button"
          variant="contained"
          color="error"
          onClick={handleLogout}
          sx={{ mt: 3 }}
        >
          Logout
        </Button>
      </Paper>
    </Box>
  );
};

export default DashboardPage;
