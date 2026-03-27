import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MapComponent from "../components/MapComponent";
import { api } from "../services/api";

const DEFAULT_CENTER = { lat: 27.7172, lng: 85.3240 };

export default function VetDirectoryPage() {
  const navigate = useNavigate();
  const [vets, setVets] = useState([]);
  const [selectedVetId, setSelectedVetId] = useState(null);
  const [city, setCity] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!cancelled) setError("");
      try {
        const data = await api.getVets();
        if (!cancelled) setVets(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) {
          setVets([]);
          setError(err?.message || "Failed to load vet directory.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const cities = useMemo(() => {
    const set = new Set();
    vets.forEach((v) => {
      if (v.city && String(v.city).trim()) set.add(v.city);
    });
    return ["all", ...Array.from(set).sort()];
  }, [vets]);

  const filteredVets = useMemo(() => {
    const query = q.trim().toLowerCase();
    return (vets || []).filter((v) => {
      const matchCity = city === "all" ? true : v.city === city;
      const matchQ = !query
        ? true
        : [v.name, v.address, v.phone, v.city].filter(Boolean).join(" ").toLowerCase().includes(query);
      return matchCity && matchQ;
    });
  }, [vets, city, q]);

  const selectedVet = useMemo(() => {
    return filteredVets.find((v) => v.id === selectedVetId) || filteredVets[0] || null;
  }, [filteredVets, selectedVetId]);

  useEffect(() => {
    // If current selection is filtered out, keep the first available vet selected.
    if (!selectedVet && filteredVets.length) setSelectedVetId(filteredVets[0].id);
    if (!filteredVets.length) setSelectedVetId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredVets.length]);

  const markers = useMemo(() => {
    return filteredVets
      .filter((v) => Number.isFinite(Number(v.latitude)) && Number.isFinite(Number(v.longitude)))
      .map((v) => ({
        id: v.id,
        lat: Number(v.latitude),
        lng: Number(v.longitude),
        popup: `${v.name}\n${v.phone || ""}`,
      }));
  }, [filteredVets]);

  const selectedLocation = selectedVet && selectedVet.latitude != null && selectedVet.longitude != null ? {
    lat: Number(selectedVet.latitude),
    lng: Number(selectedVet.longitude),
  } : null;

  return (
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
          onClick={() => navigate("/rescue")}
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
          Back to Rescue
        </button>
      </nav>

      <div className="responsive-page-padding" style={{ padding: "34px 8%", maxWidth: 1300, margin: "0 auto" }}>
        <header style={{ marginBottom: 18 }}>
          <h1 style={{ margin: 0, fontWeight: 1000 }}>Vet Directory</h1>
          <p style={{ margin: "10px 0 0", color: "#64748b", fontWeight: 900, lineHeight: 1.7 }}>
            Search clinics/shelters and contact them immediately for urgent cases.
          </p>
          {error ? (
            <div
              style={{
                marginTop: 10,
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #fecaca",
                background: "#fef2f2",
                color: "#b91c1c",
                fontWeight: 900,
              }}
            >
              {error}
            </div>
          ) : null}
        </header>

        <div className="responsive-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 22, alignItems: "start" }}>
          <div className="responsive-map-panel" style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 14, height: 520 }}>
            <div style={{ height: "100%", overflow: "hidden", borderRadius: 18, border: "1px solid #e2e8f0" }}>
              <MapComponent
                selectedLocation={selectedLocation}
                targetLocation={selectedLocation || DEFAULT_CENTER}
                markers={markers}
                enableClick={false}
                selectedPopup={selectedVet ? `Selected: ${selectedVet.name}` : undefined}
              />
            </div>
          </div>

          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={{
                  padding: 12,
                  borderRadius: 14,
                  border: "1.5px solid #e2e8f0",
                  fontWeight: 1000,
                  background: "white",
                  outline: "none",
                  color: "#0f172a",
                }}
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "All Cities" : c}
                  </option>
                ))}
              </select>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name/address"
                style={{
                  padding: 12,
                  borderRadius: 14,
                  border: "1.5px solid #e2e8f0",
                  fontWeight: 900,
                  outline: "none",
                }}
              />
            </div>

            <div style={{ marginTop: 14, maxHeight: 250, overflow: "auto", paddingRight: 4, display: "flex", flexDirection: "column", gap: 10 }}>
              {loading ? (
                <div style={{ textAlign: "center", color: "#64748b", fontWeight: 1000, padding: 30 }}>Loading vet directory...</div>
              ) : filteredVets.length ? (
                filteredVets.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVetId(v.id)}
                    style={{
                      borderRadius: 18,
                      border: selectedVet && selectedVet.id === v.id ? "2px solid #2563eb" : "1.5px solid #e2e8f0",
                      background: selectedVet && selectedVet.id === v.id ? "#eff6ff" : "white",
                      padding: 12,
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontWeight: 1000 }}>{v.name}</div>
                    <div style={{ marginTop: 4, color: "#64748b", fontWeight: 900, fontSize: 13 }}>
                      {v.vet_type || "clinic"} · {v.city || "—"}
                    </div>
                    <div style={{ marginTop: 4, color: "#0f172a", fontWeight: 900, fontSize: 13 }}>☎ {v.phone || "—"}</div>
                    <div style={{ marginTop: 4, color: "#64748b", fontWeight: 900, fontSize: 13 }}>{v.address || ""}</div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: "center", color: "#64748b", fontWeight: 1000, padding: 30 }}>No vets found.</div>
              )}
            </div>

            {selectedVet ? (
              <div style={{ marginTop: 14, padding: 14, borderRadius: 18, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                <div style={{ fontWeight: 1000, marginBottom: 6 }}>Selected Contact</div>
                <div style={{ color: "#0f172a", fontWeight: 900, lineHeight: 1.7 }}>
                  <div>Type: {selectedVet.vet_type || "—"}</div>
                  <div>City: {selectedVet.city || "—"}</div>
                  <div>Phone: {selectedVet.phone || "—"}</div>
                  <div>Address: {selectedVet.address || "—"}</div>
                </div>
                <button
                  onClick={() => navigate("/rescue")}
                  style={{
                    marginTop: 12,
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 14,
                    border: "none",
                    background: "#2563eb",
                    color: "white",
                    fontWeight: 1000,
                    cursor: "pointer",
                  }}
                >
                  Request Help
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

// Legacy mock UI (kept for reference, not used)

const CLINICS = [
  { id: 1, name: "Kathmandu Animal Clinic", type: "Vet Clinic", phone: "+977-1-4411950", address: "Putalisadak, Kathmandu", lat: 27.7097, lng: 85.3223 },
  { id: 2, name: "Patan Rescue Shelter", type: "Shelter", phone: "+977-1-5521122", address: "Patan, Lalitpur", lat: 27.6710, lng: 85.3250 },
  { id: 3, name: "Bhaktapur Street Animal Care", type: "Vet Clinic", phone: "+977-1-6617788", address: "Dudhpati, Bhaktapur", lat: 27.6710, lng: 85.4298 },
];

function LegacyVetDirectoryPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(CLINICS[0]);

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <style>{`
        .page-wrap { padding: 40px 8%; max-width: 1300px; margin: 0 auto; }
        .layout { display: grid; grid-template-columns: 1fr 360px; gap: 24px; }
        .card { background: white; border: 1px solid #e2e8f0; border-radius: 20px; box-shadow: 0 6px 22px rgba(0,0,0,0.04); }
        .clinic-item { padding: 14px; border: 1px solid #e2e8f0; border-radius: 12px; cursor: pointer; transition: .2s; }
        .clinic-item.active { border-color: #2563eb; background: #eff6ff; }
        .help-btn { width: 100%; border: none; border-radius: 12px; padding: 12px; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; }
        .help-btn:hover { background: #1e40af; }
        @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } .map-panel { height: 340px !important; } }
      `}</style>

      <nav style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "14px 8%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 800, color: "#2563eb", fontSize: "1.4rem", cursor: "pointer" }} onClick={() => navigate("/")}>StrayHaven 🐾</div>
        <button onClick={() => navigate("/rescue")} style={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: "999px", padding: "8px 14px", cursor: "pointer", fontWeight: 600 }}>
          Back to Rescue
        </button>
      </nav>

      <div className="page-wrap">
        <h1 style={{ margin: "0 0 10px", fontSize: "2rem" }}>Vet Directory</h1>
        <p style={{ margin: "0 0 20px", color: "#64748b" }}>Find nearby clinics and shelters, then request help immediately.</p>

        <div className="layout">
          <div className="card map-panel" style={{ height: "520px", overflow: "hidden" }}>
            <MapComponent
              setLocation={({ lat, lng }) => setSelected({ ...selected, lat, lng })}
              selectedLocation={{ lat: selected.lat, lng: selected.lng }}
              targetLocation={{ lat: selected.lat, lng: selected.lng }}
            />
          </div>

          <div className="card" style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {CLINICS.map((clinic) => (
              <div
                key={clinic.id}
                className={`clinic-item ${selected.id === clinic.id ? "active" : ""}`}
                onClick={() => setSelected(clinic)}
              >
                <div style={{ fontWeight: 800 }}>{clinic.name}</div>
                <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "2px" }}>{clinic.type}</div>
                <div style={{ fontSize: "0.82rem", marginTop: "8px" }}>📍 {clinic.address}</div>
                <div style={{ fontSize: "0.82rem", marginTop: "4px" }}>☎ {clinic.phone}</div>
              </div>
            ))}

            <button className="help-btn" onClick={() => navigate("/rescue")}>
              Request Help
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
