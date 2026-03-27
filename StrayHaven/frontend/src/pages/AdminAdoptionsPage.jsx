import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import RoleProtectedRoute from "../components/RoleProtectedRoute";

function StatusBadge({ status }) {
  const map = {
    pending: { bg: "#fef3c7", color: "#b45309", border: "#fde68a" },
    approved: { bg: "#dcfce7", color: "#166534", border: "#bbf7d0" },
    rejected: { bg: "#fee2e2", color: "#dc2626", border: "#fca5a5" },
  };
  const s = map[status] || map.pending;
  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        padding: "4px 10px",
        borderRadius: 999,
        fontWeight: 1000,
        fontSize: 12,
        whiteSpace: "nowrap",
      }}
    >
      {status}
    </span>
  );
}

export default function AdminAdoptionsPage() {
  const navigate = useNavigate();
  const [adoptions, setAdoptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await api.getAdoptions();
      setAdoptions(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Failed to load adoptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  const pending = useMemo(() => adoptions.filter((a) => a.status === "pending"), [adoptions]);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await api.updateAdoptionStatus(id, { status });
      await load();
    } catch (e) {
      setError(e.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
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
          <div onClick={() => navigate("/")} style={{ fontWeight: 1000, color: "#2563eb", cursor: "pointer", fontSize: 22 }}>
            StrayHaven 🐾
          </div>
          <button
            onClick={() => navigate("/adopt")}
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
            Back to Adopt
          </button>
        </nav>

        <div style={{ padding: "34px 8%", maxWidth: 1100, margin: "0 auto" }}>
          <header style={{ marginBottom: 16 }}>
            <h1 style={{ margin: 0, fontWeight: 1000 }}>Adoption Requests (Admin)</h1>
            <p style={{ margin: "10px 0 0", color: "#64748b", fontWeight: 900, lineHeight: 1.7 }}>
              Approve or reject adoption requests submitted by users.
            </p>
          </header>

          {error ? <div style={{ color: "#dc2626", fontWeight: 1000, marginBottom: 12 }}>{error}</div> : null}

          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 14 }}>
            {loading ? (
              <div style={{ padding: 22, color: "#64748b", fontWeight: 1000 }}>Loading...</div>
            ) : pending.length ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {pending.map((ad) => (
                  <div
                    key={ad.id}
                    style={{ border: "1px solid #f1f5f9", borderRadius: 18, padding: 12, background: "#fafafa" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontWeight: 1000 }}>
                          Animal: {ad.animal_name || "Unknown"} <span style={{ color: "#64748b", fontWeight: 900 }}>({ad.animal_species || "-"})</span>
                        </div>
                        <div style={{ marginTop: 4, fontWeight: 1000, color: "#0f172a", fontSize: 13 }}>
                          Adopter: {ad.adopter_name || "Unknown"} {ad.adopter_name ? "" : ""}
                        </div>
                        <div style={{ marginTop: 4, fontWeight: 1000, color: "#64748b", fontSize: 13 }}>
                          Location: {ad.animal_city || "-"}
                        </div>
                      </div>
                      <StatusBadge status={ad.status} />
                    </div>

                    <div style={{ marginTop: 10, fontWeight: 900, color: "#0f172a", lineHeight: 1.6 }}>
                      <div style={{ color: "#475569", fontWeight: 1000, fontSize: 12 }}>Message</div>
                      <div style={{ whiteSpace: "pre-wrap" }}>{ad.message || ""}</div>
                    </div>

                    {ad.animal_photo_url ? (
                      <img
                        src={ad.animal_photo_url}
                        alt="animal"
                        style={{ marginTop: 10, width: "100%", maxHeight: 240, objectFit: "cover", borderRadius: 14, border: "1px solid #e2e8f0" }}
                      />
                    ) : null}

                    <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => updateStatus(ad.id, "approved")}
                        disabled={updatingId === ad.id}
                        style={{ padding: "10px 14px", borderRadius: 14, border: "none", background: "#10b981", color: "white", fontWeight: 1000, cursor: updatingId === ad.id ? "not-allowed" : "pointer" }}
                      >
                        {updatingId === ad.id ? "Working..." : "Approve"}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(ad.id, "rejected")}
                        disabled={updatingId === ad.id}
                        style={{ padding: "10px 14px", borderRadius: 14, border: "1px solid #fca5a5", background: "white", color: "#dc2626", fontWeight: 1000, cursor: updatingId === ad.id ? "not-allowed" : "pointer" }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: 22, color: "#64748b", fontWeight: 1000 }}>No pending adoption requests.</div>
            )}
          </div>
        </div>
      </div>
    </RoleProtectedRoute>
  );
}

