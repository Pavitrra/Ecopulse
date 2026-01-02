import API from "../api";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth(); // ✅ uses same auth system

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Citizen");
  const [error, setError] = useState("");

  const handleSignup = async () => {
  try {
    // ✅ NEW: store user in MongoDB
    await API.post("/auth/signup", {
      username,
      password,
      role
    });

    // ✅ OLD: keep frontend auth system
    const success = signup(username, password, role);

    if (!success) {
      setError("User already exists");
      return;
    }

    alert("✅ Account created & stored in database!");
    navigate("/login");

  } catch (err) {
    console.error("Signup error:", err.response?.data || err.message);
    setError(err.response?.data || "Signup failed");
  }
};


  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Create Account</h2>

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

        <button onClick={handleSignup}>Sign Up</button>

        <p style={{ marginTop: "10px" }}>
          Already have an account?{" "}
          <span
            style={{ color: "blue", cursor: "pointer" }}
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
