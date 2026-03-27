import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import RoleProtectedRoute from "../components/RoleProtectedRoute";

const SPECIES = [
  { value: "dog", label: "Dog" },
  { value: "cat", label: "Cat" },
  { value: "other", label: "Other" },
];

const SEX = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "unknown", label: "Unknown" },
];

const RESCUE_STATUS = [
  { value: "reported", label: "Reported" },
  { value: "rescued", label: "Rescued" },
  { value: "in_treatment", label: "In Treatment" },
  { value: "sheltered", label: "Sheltered" },
  { value: "adopted", label: "Adopted" },
];

export default function AnimalManagementPage() {
  // This route should already be role-protected in routing, but we keep the guard close to the UI too.
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shelters, setShelters] = useState([]);
  const [form, setForm] = useState({
    name: "",
    species: "dog",
    sex: "unknown",
    approx_age_months: "",
    color: "",
    condition_status: "",
    rescue_status: "reported",
    shelter_id: "",
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const sh = await api.getShelters();
        if (!cancelled) setShelters(sh);
      } catch {
        // ignore
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // Pick first shelter by default to make form quicker to use.
    if (!form.shelter_id && shelters.length) {
      setForm((prev) => ({ ...prev, shelter_id: shelters[0].id }));
    }
  }, [shelters, form.shelter_id]);

  const submit = async () => {
    setDone(false);
    setError("");
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("species", form.species);
      fd.append("sex", form.sex);
      fd.append("approx_age_months", form.approx_age_months ? String(form.approx_age_months) : "");
      fd.append("color", form.color);
      fd.append("condition_status", form.condition_status);
      fd.append("rescue_status", form.rescue_status);
      fd.append("shelter_id", form.shelter_id ? String(form.shelter_id) : "");
      if (photo) fd.append("photo", photo);

      await api.createAnimal(fd);
      setDone(true);
    } catch (e) {
      setError(e.message || "Failed to create animal");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RoleProtectedRoute allowedRoles={["admin", "volunteer"]}>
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

        <div style={{ padding: "34px 8%", maxWidth: 980, margin: "0 auto" }}>
          <header style={{ marginBottom: 18 }}>
            <h1 style={{ margin: 0, fontWeight: 1000 }}>Animal Management</h1>
            <p style={{ margin: "10px 0 0", color: "#64748b", fontWeight: 900, lineHeight: 1.7 }}>
              Admin/rescuer flow: add animals into the system for adoption.
            </p>
          </header>

          <div style={{ background: "white", borderRadius: 22, border: "1px solid #e2e8f0", padding: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Species *
                </label>
                <select
                  value={form.species}
                  onChange={(e) => setForm((p) => ({ ...p, species: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none", background: "white" }}
                >
                  {SPECIES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Sex *
                </label>
                <select
                  value={form.sex}
                  onChange={(e) => setForm((p) => ({ ...p, sex: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none", background: "white" }}
                >
                  {SEX.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Approx Age (months)
                </label>
                <input
                  type="number"
                  value={form.approx_age_months}
                  onChange={(e) => setForm((p) => ({ ...p, approx_age_months: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Color
                </label>
                <input
                  value={form.color}
                  onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Condition *
                </label>
                <input
                  value={form.condition_status}
                  onChange={(e) => setForm((p) => ({ ...p, condition_status: e.target.value }))}
                  placeholder="e.g. vaccinated, recovering..."
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Rescue Status
                </label>
                <select
                  value={form.rescue_status}
                  onChange={(e) => setForm((p) => ({ ...p, rescue_status: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none", background: "white" }}
                >
                  {RESCUE_STATUS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                  Shelter *
                </label>
                <select
                  value={form.shelter_id}
                  onChange={(e) => setForm((p) => ({ ...p, shelter_id: e.target.value }))}
                  style={{ width: "100%", padding: 12, borderRadius: 14, border: "1.5px solid #e2e8f0", fontWeight: 900, outline: "none", background: "white" }}
                >
                  {shelters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.city ? `(${s.city})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 1000, color: "#475569", marginBottom: 8 }}>
                Photo (optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setPhoto(f);
                  if (photoPreview) URL.revokeObjectURL(photoPreview);
                  setPhotoPreview(f ? URL.createObjectURL(f) : null);
                }}
              />
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="preview"
                  style={{ marginTop: 10, width: "100%", height: 220, objectFit: "cover", borderRadius: 16, border: "1px solid #e2e8f0" }}
                />
              ) : null}
            </div>

            {error ? (
              <div style={{ marginTop: 12, color: "#dc2626", fontWeight: 1000 }}>{error}</div>
            ) : null}

            {done ? (
              <div style={{ marginTop: 12, padding: 14, borderRadius: 16, border: "1px solid #bbf7d0", background: "#dcfce7", color: "#166534", fontWeight: 1000 }}>
                Animal added successfully.
              </div>
            ) : null}

            <button
              type="button"
              disabled={isSubmitting || !form.name.trim()}
              onClick={submit}
              style={{
                marginTop: 14,
                width: "100%",
                padding: "12px 14px",
                borderRadius: 14,
                border: "none",
                background: isSubmitting || !form.name.trim() ? "#94a3b8" : "#2563eb",
                color: "white",
                fontWeight: 1000,
                cursor: isSubmitting || !form.name.trim() ? "not-allowed" : "pointer",
              }}
            >
              {isSubmitting ? "Creating..." : "Add Animal"}
            </button>
          </div>

          {user?.role ? (
            <div style={{ marginTop: 10, color: "#64748b", fontWeight: 900, fontSize: 12 }}>
              Logged in as: {user.role}
            </div>
          ) : null}
        </div>
      </div>
    </RoleProtectedRoute>
  );
}

