import { useMemo, useState } from "react";
import {
  createTheme,
  ThemeProvider as MuiThemeProvider,
} from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import ColorModeContext from "./ColorModeContextObject";

const getInitialMode = () => {
  const savedMode = localStorage.getItem("stocksense-theme");

  return savedMode === "dark" ? "dark" : "light";
};

const ColorModeProvider = ({ children }) => {
  const [mode, setMode] = useState(getInitialMode);

  const toggleColorMode = () => {
    setMode((previousMode) => {
      const nextMode = previousMode === "light" ? "dark" : "light";

      localStorage.setItem("stocksense-theme", nextMode);

      return nextMode;
    });
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: mode === "light" ? "#2563EB" : "#60A5FA",
          },
          secondary: {
            main: "#8B5CF6",
          },
          success: {
            main: "#16A34A",
          },
          error: {
            main: "#DC2626",
          },
          background: {
            default: mode === "light" ? "#F5F7FB" : "#0B1120",
            paper: mode === "light" ? "#FFFFFF" : "#111C30",
          },
          text: {
            primary: mode === "light" ? "#172033" : "#E5EAF3",
            secondary: mode === "light" ? "#64748B" : "#94A3B8",
          },
          divider: mode === "light" ? "#E5EAF2" : "#26354D",
        },
        shape: {
          borderRadius: 12,
        },
        typography: {
          fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
          h4: {
            fontWeight: 700,
          },
          h5: {
            fontWeight: 700,
          },
          h6: {
            fontWeight: 600,
          },
          button: {
            textTransform: "none",
            fontWeight: 600,
          },
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                border: "1px solid",
                borderColor: mode === "light" ? "#E5EAF2" : "#26354D",
                boxShadow: "none",
                backgroundImage: "none",
              },
            },
          },
          MuiButton: {
            defaultProps: {
              disableElevation: true,
            },
          },
        },
      }),
    [mode]
  );

  const contextValue = useMemo(
    () => ({
      mode,
      toggleColorMode,
    }),
    [mode]
  );

  return (
    <ColorModeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ColorModeContext.Provider>
  );
};

export default ColorModeProvider;