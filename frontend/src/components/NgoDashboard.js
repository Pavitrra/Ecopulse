import { useEffect, useState } from "react";
import API from "../api";
import { useHotspots } from "./HotspotContext";

export default function NgoDashboard() {
  const { hotspots, updateHotspot, deleteHotspot } = useHotspots();

  // ✅ NEW: Stats from database
  const [stats, setStats] = useState({
    totalReports: 0,
    reported: 0,
    actionPlanned: 0,
    resolved: 0,
    totalHotspots: 0,
  });

  // ✅ FETCH STATS FROM BACKEND (NO UI CHANGE)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get("/reports/stats/summary");
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load NGO stats", err);
      }
    };

    fetchStats();
  }, []);

  // ✅ USE DB STATS (INSTEAD OF HOTSPOTS COUNTS)
  const total = stats.totalReports;
  const reported = stats.reported;
  const planned = stats.actionPlanned;
  const resolved = stats.resolved;

  // keep volunteers from context (unchanged)
  const volunteers = hotspots.reduce((s, h) => s + h.volunteers, 0);

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>
        NGO Operations Dashboard
      </h2>

      {/* KPI CARDS */}
      <div className="grid">
        <div className="card">
          {stats.totalHotspots}
          <span>Total Hotspots</span>
        </div>
        <div className="card">
          {reported}
          <span>Reported</span>
        </div>
        <div className="card">
          {planned}
          <span>Action Planned</span>
        </div>
        <div className="card">
          {resolved}
          <span>Resolved</span>
        </div>
        <div className="card">
          {volunteers}
          <span>Total Volunteers</span>
        </div>
      </div>

      {/* PROGRESS SECTION */}
      <div className="card">
        <h3 style={{ marginBottom: "15px" }}>Resolution Progress</h3>

        <Progress label="Reported" value={reported} total={total} />
        <Progress label="Action Planned" value={planned} total={total} />
        <Progress label="Resolved" value={resolved} total={total} />
      </div>

      {/* ACTIVITY FEED (UNCHANGED) */}
      <div className="card">
        <h3 style={{ marginBottom: "15px" }}>Recent Activity</h3>

        {hotspots.slice(-5).reverse().map(h => (
          <div
            key={h.id}
            style={{
              padding: "10px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            🔔 <b>{h.issue}</b> — {h.status}
          </div>
        ))}
      </div>

      {/* ACTION TABLE (UNCHANGED UI) */}
      <div className="card">
        <h3 style={{ marginBottom: "15px" }}>Manage Hotspots</h3>

        {hotspots.length === 0 ? (
          <p>No hotspot data available</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Issue</th>
                <th>Status</th>
                <th>Volunteers</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {hotspots.map(h => (
                <tr key={h.id}>
                  <td>{h.issue}</td>
                  <td>
                    <span className={`badge ${h.status.replace(" ", "")}`}>
                      {h.status}
                    </span>
                  </td>
                  <td>{h.volunteers}</td>
                  <td>
                    <select
                      value={h.status}
                      onChange={(e) =>
                        updateHotspot(h.id, { status: e.target.value })
                      }
                    >
                      <option>Reported</option>
                      <option>Action Planned</option>
                      <option>Resolved</option>
                    </select>

                    <button
                      className="btn-danger"
                      style={{ marginLeft: "10px" }}
                      onClick={() => deleteHotspot(h.id)}
                    >
                      Close
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* Progress bar component (UNCHANGED) */
function Progress({ label, value, total }) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);

  return (
    <div style={{ marginBottom: "14px" }}>
      <div style={{ fontWeight: "600", marginBottom: "6px" }}>
        {label} ({percent}%)
      </div>
      <div
        style={{
          height: "10px",
          background: "#e5e7eb",
          borderRadius: "6px",
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: "100%",
            background: "#0f766e",
            borderRadius: "6px",
            transition: "width 0.6s ease",
          }}
        />
      </div>
    </div>
  );
}
