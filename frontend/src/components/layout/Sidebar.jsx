import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
} from "@mui/material";

import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";

import { NavLink } from "react-router-dom";
import { useAuthContext } from "../../hooks/useAuthContext";
import CompareArrowsRoundedIcon from "@mui/icons-material/CompareArrowsRounded";
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";

const drawerWidth = 250;

const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRoundedIcon />,
  },
  {
    label: "Stocks",
    path: "/stocks",
    icon: <ShowChartRoundedIcon />,
  },
  {
    label: "Watchlist",
    path: "/watchlist",
    icon: <StarRoundedIcon />,
  },
  {
  label: "Stock Comparison",
  path: "/comparison",
  icon: <CompareArrowsRoundedIcon />,
  },
  {
  label: "Price Alerts",
  path: "/price-alerts",
  icon: <NotificationsActiveRoundedIcon />,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: <SettingsRoundedIcon />,
  },
];

const Sidebar = ({ mobileOpen, onClose }) => {
  const { user } = useAuthContext();

  const items = [...navigationItems];

  if (user?.role === "admin") {
    items.push({
      label: "Admin",
      path: "/admin",
      icon: <AdminPanelSettingsRoundedIcon />,
    });
  }

  const sidebarContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar sx={{ px: 3, gap: 1.5 }}>
        <TrendingUpRoundedIcon color="primary" sx={{ fontSize: 30 }} />

        <Typography variant="h6" fontWeight={800}>
          StockSense
          <Box component="span" sx={{ color: "primary.main" }}>
            AI
          </Box>
        </Typography>
      </Toolbar>

      <Divider />

      <Box sx={{ px: 2, py: 3 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          sx={{ px: 1.5 }}
        >
          WORKSPACE
        </Typography>

        <List sx={{ mt: 1 }}>
          {items.map((item) => (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              onClick={onClose}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: "text.secondary",
                "&.active": {
                  color: "primary.main",
                  backgroundColor: "action.selected",
                },
                "&.active .MuiListItemIcon-root": {
                  color: "primary.main",
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: "inherit" }}>
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: 600,
                }}
              />
            </ListItemButton>
          ))}
        </List>
      </Box>

      <Box sx={{ mt: "auto", p: 2 }}>
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            backgroundColor: "action.hover",
          }}
        >
          <Typography variant="body2" fontWeight={700}>
            Market insights
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Your personal stock analysis workspace.
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: 1,
            borderColor: "divider",
            backgroundColor: "background.paper",
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            backgroundColor: "background.paper",
          },
        }}
      >
        {sidebarContent}
      </Drawer>
    </>
  );
};

export default Sidebar;