import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";
import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";

import HeatMapView from "./components/HeatMapView";
import ReportIssue from "./components/ReportIssue";
import Dashboard from "./components/Dashboard";
import NgoVolunteer from "./components/NgoVolunteer";
import NgoDashboard from "./components/NgoDashboard";
import Signup from "./components/Signup";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        <Route path="/" element={<Navigate to="/login" replace />} />

        
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

       
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          
          <Route index element={<HeatMapView />} />

          <Route path="/heatmap" element={<HeatMapView />} />
          <Route path="/report" element={<ReportIssue />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/ngo" element={<NgoVolunteer />} />
          <Route path="/ngo-dashboard" element={<NgoDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
