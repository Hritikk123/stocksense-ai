import {
  Box,
  Card,
  CardContent,
  FormControlLabel,
  Switch,
  Typography,
} from "@mui/material";

import useColorMode from "../hooks/useColorMode";

const SettingsPage = () => {
  const { mode, toggleColorMode } = useColorMode();

  return (
    <Box>
      <Typography variant="h4" mb={1}>
        Settings
      </Typography>

      <Typography color="text.secondary" mb={3}>
        Manage your StockSense AI preferences.
      </Typography>

      <Card>
        <CardContent>
          <Typography variant="h6">Appearance</Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Choose the appearance of your workspace.
          </Typography>

          <FormControlLabel
            sx={{ mt: 2 }}
            control={
              <Switch
                checked={mode === "dark"}
                onChange={toggleColorMode}
              />
            }
            label={mode === "dark" ? "Dark mode" : "Light mode"}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsPage;