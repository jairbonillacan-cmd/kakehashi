import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "devand-ui/reset.css";
import "devand-ui/styles.css";
import "./styles/app.css";
import { App } from "./App.tsx";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Missing #root mount element");
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
