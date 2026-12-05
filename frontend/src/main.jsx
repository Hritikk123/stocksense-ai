
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import QueryProvider from "./context/QueryProvider";
import AuthProvider from "./context/AuthContext";

import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </QueryProvider>
  </StrictMode>
);
