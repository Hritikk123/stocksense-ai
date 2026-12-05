
import {
  Box,
  Container,
  Paper,
  Typography,
} from "@mui/material";

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f4f6f8",
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={3}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 3,
          }}
        >
          <Typography
            variant="h4"
            fontWeight={700}
            textAlign="center"
            gutterBottom
          >
            StockSense AI
          </Typography>

          <Typography
            variant="h5"
            fontWeight={600}
            textAlign="center"
            sx={{ mt: 3 }}
          >
            {title}
          </Typography>

          <Typography
            color="text.secondary"
            textAlign="center"
            sx={{ mt: 1, mb: 4 }}
          >
            {subtitle}
          </Typography>

          {children}
        </Paper>
      </Container>
    </Box>
  );
};

export default AuthLayout;
