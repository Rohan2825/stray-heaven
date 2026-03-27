import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("user"); // user | admin | volunteer
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await signup({ name: fullName, email, password, role, phone });
      const from = location.state?.from || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f8fafc",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: "white",
          borderRadius: 20,
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
          padding: 26,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0f172a" }}>Create Account</h1>
        <p style={{ margin: "8px 0 18px", color: "#64748b", lineHeight: 1.5, fontWeight: 600, fontSize: 13 }}>
          Choose a role to access the correct features.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", marginBottom: 8 }}>
            Full Name
          </label>
          <input
            className="input-field"
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 14,
              border: "1.5px solid #e2e8f0",
              outline: "none",
              marginBottom: 14,
            }}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            required
          />

          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", marginBottom: 8 }}>
            Email
          </label>
          <input
            className="input-field"
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 14,
              border: "1.5px solid #e2e8f0",
              outline: "none",
              marginBottom: 14,
            }}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", marginBottom: 8 }}>
            Phone (optional)
          </label>
          <input
            className="input-field"
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 14,
              border: "1.5px solid #e2e8f0",
              outline: "none",
              marginBottom: 14,
            }}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+977..."
          />

          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", marginBottom: 8 }}>
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 14,
              border: "1.5px solid #e2e8f0",
              outline: "none",
              marginBottom: 14,
              background: "white",
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            <option value="user">User</option>
            <option value="volunteer">Volunteer</option>
            <option value="admin">Admin</option>
          </select>

          <label style={{ display: "block", fontSize: 12, fontWeight: 800, color: "#475569", marginBottom: 8 }}>
            Password
          </label>
          <input
            className="input-field"
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 14,
              border: "1.5px solid #e2e8f0",
              outline: "none",
              marginBottom: 14,
            }}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          {error ? (
            <div style={{ color: "#dc2626", fontWeight: 800, fontSize: 13, marginBottom: 12 }}>{error}</div>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              padding: "13px 16px",
              borderRadius: 14,
              border: "none",
              background: "#2563eb",
              color: "white",
              fontWeight: 900,
              cursor: isLoading ? "not-allowed" : "pointer",
              fontSize: 14,
            }}
          >
            {isLoading ? "Creating..." : "Create Account"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/login")}
            style={{
              marginTop: 14,
              width: "100%",
              padding: "12px 16px",
              borderRadius: 14,
              border: "1.5px solid #e2e8f0",
              background: "white",
              color: "#2563eb",
              fontWeight: 900,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Back to Login
          </button>
        </form>
      </div>
    </div>
  );
}

