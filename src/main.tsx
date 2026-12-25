import "@fontsource/oranienbaum/cyrillic-400.css";
import "@fontsource/oranienbaum/latin-400.css";
import "@fontsource-variable/oswald";
import "@fontsource-variable/golos-text";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./tailwind.css";
import "./library/library.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
