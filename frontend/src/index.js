import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./components/AuthContext";
import { HotspotProvider } from "./components/HotspotContext";
import "./styles.css";
import "leaflet/dist/leaflet.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <AuthProvider>
    <HotspotProvider>
      <App />
    </HotspotProvider>
  </AuthProvider>
);
