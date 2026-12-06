import { useState } from "react";
import { Box, Toolbar } from "@mui/material";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMenuOpen = () => {
    setMobileOpen(true);
  };

  const handleMenuClose = () => {
    setMobileOpen(false);
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar mobileOpen={mobileOpen} onClose={handleMenuClose} />

      <Topbar onMenuClick={handleMenuOpen} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: "calc(100% - 250px)" },
          minWidth: 0,
          p: { xs: 2, sm: 3, lg: 4 },
        }}
      >
        <Toolbar />

        <Outlet />
      </Box>
    </Box>
  );
};

export default AppLayout;