import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Toolbar,
  Typography,
  Tooltip,
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";

import useColorMode from "../../hooks/useColorMode";
import { useAuthContext } from "../../hooks/useAuthContext";

const drawerWidth = 250;

const Topbar = ({ onMenuClick }) => {
  const { mode, toggleColorMode } = useColorMode();
  const { user } = useAuthContext();

  const displayName = user?.name || user?.email || "User";
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <AppBar
      position="fixed"
      color="inherit"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
        borderBottom: 1,
        borderColor: "divider",
        backgroundColor: "background.paper",
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", minHeight: "72px !important" }}>
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton
            onClick={onMenuClick}
            sx={{ display: { md: "none" } }}
            aria-label="Open navigation"
          >
            <MenuRoundedIcon />
          </IconButton>

          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Welcome back, {displayName}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Here's your market overview
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1.5}>
          <Tooltip title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}>
            <IconButton onClick={toggleColorMode} aria-label="Toggle theme">
              {mode === "light" ? (
                <DarkModeRoundedIcon />
              ) : (
                <LightModeRoundedIcon />
              )}
            </IconButton>
          </Tooltip>

          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: "primary.main",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;