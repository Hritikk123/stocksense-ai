
import {
  Box,
  Button,
  Paper,
  Typography,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";

const AdminPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();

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
          Admin Panel
        </Typography>

        <Typography color="text.secondary">
          Welcome, {user?.name || "Admin"}.
        </Typography>

        <Typography sx={{ mt: 2 }}>
          Your role: {user?.role}
        </Typography>

        <Typography sx={{ mt: 2 }}>
          You have successfully accessed an admin-only route.
        </Typography>

        <Button
          variant="contained"
          sx={{ mt: 3 }}
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </Button>
      </Paper>
    </Box>
  );
};

export default AdminPage;
