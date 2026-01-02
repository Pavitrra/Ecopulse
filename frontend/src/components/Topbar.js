import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useHotspots } from "./HotspotContext";

export default function Topbar({ dark, setDark }) {
  const { user, logout } = useAuth();
  const { notifications } = useHotspots(); // ✅ HERE (top of component)

  return (
    <div className="topbar">
      {/* LEFT: BRAND */}
      <div className="brand">
        <h2>EcoPulse</h2>
        <span>{user.role} Portal</span>
      </div>

      {/* CENTER: NAVIGATION */}
      <div className="nav-links">
        <Link to="/">Heatmap</Link>
        <Link to="/report">Reports</Link>
        <Link to="/dashboard">Analytics</Link>

        {user.role === "NGO" && (
          <Link to="/ngo-dashboard">NGO Dashboard</Link>
        )}
      </div>

      {/* RIGHT: ACTIONS */}
      <div className="top-actions">
        {/* 🔔 NOTIFICATION BELL (NGO ONLY) */}
        {user.role === "NGO" && notifications.length > 0 && (
          <span
            style={{
              color: "red",
              fontWeight: "bold",
              marginRight: "12px",
            }}
          >
            🔔 {notifications.length}
          </span>
        )}

        {/* DARK MODE */}
        <button onClick={() => setDark(!dark)}>
          {dark ? "☀" : "🌙"}
        </button>

        {/* LOGOUT */}
        <button onClick={logout}>Logout</button>
      </div>
    </div>
  );
}
