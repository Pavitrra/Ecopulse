import { useState, useEffect } from "react";
import API from "../api";
import { useAuth } from "./AuthContext";

export default function ReportIssue() {
  const { user } = useAuth();
  const role = user.role;

  // UI state (kept exactly same)
  const [issues, setIssues] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Existing fields (unchanged)
  const [newIssue, setNewIssue] = useState("");

  // Added fields (already in your UI)
  const [wasteType, setWasteType] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState(null);

  /* ======================================================
     FETCH REPORTS FROM DATABASE (ON PAGE LOAD / REFRESH)
     🔹 THIS IS THE MAIN FIX
  ====================================================== */
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await API.get("/reports");

        setIssues(
          res.data.map((r, index) => ({
            _id: r._id,                 // ✅ MongoDB ID (used for update/delete)
            id: index + 1,              // ✅ UI ID (1,2,3… stays same)
            issue: r.issue,
            status: r.status || "Under Review"
          }))
        );
      } catch (err) {
        console.error("Failed to fetch reports", err);
      }
    };

    fetchReports();
  }, []);
  useEffect(() => {
  API.get("/reports").then(res => setIssues(res.data));
}, []);


  /* ======================================================
     ADD REPORT – STORED IN DATABASE
  ====================================================== */
  const addReport = async () => {
    if (!newIssue.trim()) return;

    try {
      const formData = new FormData();
      formData.append("issue", newIssue);
      formData.append("wasteType", wasteType);
      formData.append("location", location);
      if (image) formData.append("image", image);

      await API.post("/reports", formData);

      // Refresh reports from DB after submit
      const res = await API.get("/reports");
      setIssues(
        res.data.map((r, index) => ({
          _id: r._id,
          id: index + 1,
          issue: r.issue,
          status: r.status || "Under Review"
        }))
      );

      // Reset form (unchanged)
      setNewIssue("");
      setWasteType("");
      setLocation("");
      setImage(null);
      setShowModal(false);

      alert("✅ Report submitted successfully");
    } catch (err) {
      console.error("Failed to save report", err);
      alert("Failed to save report");
    }
  };

  /* ======================================================
     UPDATE STATUS – ADMIN / NGO (PERSISTENT)
  ====================================================== */
  const updateStatus = async (dbId, status) => {
    try {
      await API.put(`/reports/status/${dbId}`, { status });

      setIssues(
        issues.map(i =>
          i._id === dbId ? { ...i, status } : i
        )
      );
    } catch (err) {
      console.error("Failed to update status", err);
      alert("Failed to update status");
    }
  };

  /* ======================================================
     DELETE REPORT – ADMIN (PERSISTENT)
  ====================================================== */
  const deleteReport = async (dbId) => {
    try {
      await API.delete(`/reports/${dbId}`);
      setIssues(issues.filter(i => i._id !== dbId));
    } catch (err) {
      console.error("Failed to delete report", err);
      alert("Failed to delete report");
    }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Citizen Reports</h2>

        {role === "Citizen" && (
          <button onClick={() => setShowModal(true)}>➕ New Report</button>
        )}
      </div>

      {/* TABLE (UNCHANGED UI) */}
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Issue</th>
            <th>Status</th>
            {(role === "NGO" || role === "Admin") && <th>Update</th>}
            {role === "Admin" && <th>Delete</th>}
          </tr>
        </thead>

        <tbody>
          {issues.map((i, index) => (
          <tr key={i.id}>
          <td>{index + 1}</td>
              <td>{i.issue}</td>

              <td>
                <span
                  className={`badge ${
                    (i.status || "Under Review").replace(" ", "")
                  }`}
                >
                  {i.status || "Under Review"}
                </span>
              </td>

              {(role === "NGO" || role === "Admin") && (
                <td>
                  <select
                    value={i.status}
                    onChange={(e) =>
                      updateStatus(i._id, e.target.value)
                    }
                  >
                    <option>Under Review</option>
                    <option>Action Planned</option>
                    <option>Resolved</option>
                  </select>
                </td>
              )}

              {role === "Admin" && (
                <td>
                  <button
                    className="btn-danger"
                    onClick={() => deleteReport(i._id)}
                  >
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* ADD REPORT MODAL (UI UNCHANGED) */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Report Environmental Issue</h3>
            <br></br>
            <select
              value={wasteType}
              onChange={(e) => setWasteType(e.target.value)}
            >
              <option value="">Select Type of Wastage</option>
              <option>Plastic Waste</option>
              <option>Garbage Dump</option>
              <option>Industrial Waste</option>
              <option>Medical Waste</option>
              <option>E-Waste</option>
              <option>Other</option>
            </select>

            <input
              placeholder="Describe the issue..."
              value={newIssue}
              onChange={(e) => setNewIssue(e.target.value)}
            />

            <input
              placeholder="Area / Location details"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
            />

            <div className="modal-actions">
              <button onClick={addReport}>Submit</button>
              <button
                className="btn-danger"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
