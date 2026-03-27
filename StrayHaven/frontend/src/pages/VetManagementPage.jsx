import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import RoleProtectedRoute from "../components/RoleProtectedRoute";

export default function VetManagementPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    vet_type: "vet_clinic",
    address: "",
    city: "",
    phone: "",
    latitude: "",
    longitude: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setError("");
    setDone(false);
  }, [form.name, form.address]);

  const submit = async () => {
    setIsSubmitting(true);
    setError("");
    setDone(false);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("vet_type", form.vet_type);
      fd.append("address", form.address);
      fd.append("city", form.city);
      fd.append("phone", form.phone);
      fd.append("latitude", form.latitude);
      fd.append("longitude", form.longitude);
      await api.createVet(fd);
      setDone(true);
      setForm({
        name: "",
        vet_type: "vet_clinic",
        address: "",
        city: "",
        phone: "",
        latitude: "",
        longitude: "",
      });
    } catch (e) {
      setError(e.message || "Failed to create vet");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RoleProtectedRoute allowedRoles={["admin"]}>
      <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <nav
          style={{
            background: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(10px)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "1rem 8%",
            position: "sticky",
            top: 0,
            zIndex: 1000,
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <div onClick={() => navigate("/")} style={{ fontWeight: 900, color: "#2563eb", cursor: "pointer", fontSize: 22 }}>
            StrayHaven 🐾
          </div>
          <button
            onClick={() => navigate("/vet-directory")}
            style={{
              border: "1px solid #e2e8f0",
              background: "white",
              borderRadius: 999,
              padding: "8px 14px",
              cursor: "pointer",
              fontWeight: 900,
              color: "#2563eb",
            }}
          >
            Back to Vet Directory
          </button>
        </nav>

        <div style={{ padding: "34px 8%", maxWidth: 860, margin: "0 auto" }}>
          <header style={{ marginBottom: 18 }}>
            <h1 style={{ margin: 0, fontWeight: 1000 }}>Vet Management</h1>
            <p style={{ margin: "10px 0 0", color: "#64748b", fontWeight: 900, lineHeight: 1.7 }}>
              Add vet clinics/hospitals into the directory (dynamic search + map markers).
            </p>
          </header>

          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", outline: "none", fontWeight: 900 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Type
                </label>
                <select
                  value={form.vet_type}
                  onChange={(e) => setForm((p) => ({ ...p, vet_type: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", outline: "none", fontWeight: 900, background: "white" }}
                >
                  <option value="vet_clinic">Vet Clinic</option>
                  <option value="clinic">Clinic</option>
                  <option value="hospital">Hospital</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Address *
                </label>
                <input
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", outline: "none", fontWeight: 900 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  City
                </label>
                <input
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", outline: "none", fontWeight: 900 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Phone
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", outline: "none", fontWeight: 900 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Latitude (optional)
                </label>
                <input
                  value={form.latitude}
                  onChange={(e) => setForm((p) => ({ ...p, latitude: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", outline: "none", fontWeight: 900 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Longitude (optional)
                </label>
                <input
                  value={form.longitude}
                  onChange={(e) => setForm((p) => ({ ...p, longitude: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", outline: "none", fontWeight: 900 }}
                />
              </div>
            </div>

            {error ? <div style={{ marginTop: 12, color: "#dc2626", fontWeight: 1000 }}>{error}</div> : null}
            {done ? (
              <div style={{ marginTop: 12, background: "#dcfce7", border: "1px solid #bbf7d0", padding: 12, borderRadius: 16, color: "#166534", fontWeight: 1000 }}>
                Vet added successfully.
              </div>
            ) : null}

            <button
              onClick={submit}
              disabled={isSubmitting || !form.name.trim() || !form.address.trim()}
              style={{
                marginTop: 14,
                width: "100%",
                padding: "12px 14px",
                borderRadius: 14,
                border: "none",
                background: isSubmitting || !form.name.trim() || !form.address.trim() ? "#94a3b8" : "#2563eb",
                color: "white",
                fontWeight: 1000,
                cursor: isSubmitting ? "not-allowed" : "pointer",
              }}
            >
              {isSubmitting ? "Adding..." : "Add Vet"}
            </button>
          </div>
        </div>
      </div>
    </RoleProtectedRoute>
  );
}

