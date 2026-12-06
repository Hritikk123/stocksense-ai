import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import QueryProvider from "./context/QueryProvider";
import AuthProvider from "./context/AuthContext";
import ColorModeProvider from "./context/ColorModeContext";

import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryProvider>
      <ColorModeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ColorModeProvider>
    </QueryProvider>
  </StrictMode>
);