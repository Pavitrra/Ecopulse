import { useState } from "react";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Citizen");
  const [error, setError] = useState("");

  const handleLogin = async () => {
  const success = await login(username, password, role);

  if (!success) {
    setError("Invalid credentials");
  } else {
    navigate("/heatmap"); // ✅ SAME FOR ALL ROLES
  }
};



  return (
    <div className="login-page">
      <div className="login-card">
        <h2>EcoPulse Login</h2>

        <select value={role} onChange={e => setRole(e.target.value)}>
          <option>Citizen</option>
          <option>NGO</option>
          <option>Admin</option>
        </select>

        <input
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <button onClick={handleLogin}>Login</button>

        {/* ✅ ADDITION: Signup link (NO EXISTING CODE REMOVED) */}
        <p style={{ marginTop: "10px" }}>
          New user?{" "}
          <span
            style={{ color: "blue", cursor: "pointer" }}
            onClick={() => navigate("/signup")}
          >
            Create Account
          </span>
        </p>
      </div>
    </div>
  );
}
