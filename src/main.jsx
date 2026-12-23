import React from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
import App from "./App";
import Snowfall from "./components/Snowfall";
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
    <Snowfall />
  </React.StrictMode>,
);
