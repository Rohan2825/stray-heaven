import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MapComponent from "../components/MapComponent";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const DEFAULT_CENTER = { lat: 27.7172, lng: 85.3240 };

const URGENCY_OPTIONS = [
  { value: "emergency", label: "Emergency" },
  { value: "high", label: "High" },
  { value: "medium", label: "General" },
  { value: "low", label: "Low" },
];

function formatTime(iso) {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const diffMs = Date.now() - t;
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function RescuePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [step, setStep] = useState(1);
  const [urgency, setUrgency] = useState("medium");
  const [locationText, setLocationText] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [rescues, setRescues] = useState([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState("");

  const markers = useMemo(() => {
    return (rescues || [])
      .filter((r) => Number.isFinite(Number(r.latitude)) && Number.isFinite(Number(r.longitude)))
      .map((r) => ({
        id: r.id,
        lat: Number(r.latitude),
        lng: Number(r.longitude),
        popup: `Rescue #${r.id} • ${r.urgency}\nStatus: ${r.report_status}`,
      }));
  }, [rescues]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!cancelled) setFeedError("");
      try {
        const data = await api.getRescues();
        if (!cancelled) setRescues(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) {
          setRescues([]);
          setFeedError(err?.message || "Failed to load rescue feed.");
        }
      } finally {
        if (!cancelled) setFeedLoading(false);
      }
    };
    load();
    const t = setInterval(load, 6000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  const onPickPin = ({ lat, lng }) => {
    setSelectedLocation({ lat, lng });
  };

  const reset = () => {
    setStep(1);
    setUrgency("medium");
    setLocationText("");
    setSelectedLocation(null);
    setDescription("");
    setPhoto(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    setIsSubmitting(false);
    setSubmitted(false);
  };

  const submit = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/rescue" } });
      return;
    }

    if (!locationText.trim() || !selectedLocation) return;

    const fd = new FormData();
    fd.append("urgency", urgency);
    fd.append("description", description);
    fd.append("location", locationText);
    fd.append("latitude", String(selectedLocation.lat));
    fd.append("longitude", String(selectedLocation.lng));
    if (photo) fd.append("photo", photo);

    setIsSubmitting(true);
    setSubmitError("");
    try {
      await api.createRescue(fd);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err?.message || "Failed to submit rescue request.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
        <div className="responsive-nav-links" style={{ display: "flex", gap: 16, fontWeight: 800, color: "#0f172a" }}>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/adopt")}>Adopt</span>
          <span style={{ cursor: "pointer", color: "#2563eb" }} onClick={() => navigate("/rescue")}>Rescue</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/volunteer")}>Volunteer</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/vet-directory")}>Vet Directory</span>
        </div>
      </nav>

      <div className="responsive-page-padding" style={{ padding: "34px 8%", maxWidth: 1300, margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: 26 }}>
          <h1 style={{ fontSize: 40, fontWeight: 900, margin: 0 }}>Report a Stray Emergency</h1>
          <p style={{ margin: "12px auto 0", maxWidth: 640, color: "#64748b", fontWeight: 800, lineHeight: 1.7 }}>
            Drop a pin, describe the situation, attach a photo, and we’ll dispatch the nearest rescue team.
          </p>
        </header>

        <div className="responsive-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 22, alignItems: "start" }}>
          {/* LEFT */}
          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 20 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              {[
                { n: 1, label: "Location" },
                { n: 2, label: "Details" },
                { n: 3, label: "Confirm" },
              ].map((s) => (
                <div
                  key={s.n}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    padding: 10,
                    borderRadius: 14,
                    border: "1px solid #e2e8f0",
                    background: step === s.n ? "#eff6ff" : "white",
                    fontWeight: 900,
                    color: step === s.n ? "#1e40af" : "#64748b",
                  }}
                >
                  {s.n}. {s.label}
                </div>
              ))}
            </div>

            {submitted ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ fontSize: 64, marginBottom: 10 }}>🚀</div>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 1000 }}>Rescue Dispatched</h2>
                <p style={{ margin: "10px auto 0", maxWidth: 420, color: "#64748b", fontWeight: 800, lineHeight: 1.7 }}>
                  Your report was sent. Track updates on the live feed.
                </p>
                <button
                  onClick={reset}
                  style={{
                    marginTop: 18,
                    padding: "12px 18px",
                    borderRadius: 14,
                    border: "none",
                    background: "#2563eb",
                    color: "white",
                    fontWeight: 900,
                    cursor: "pointer",
                  }}
                >
                  Report Another Animal
                </button>
              </div>
            ) : (
              <>
                {step === 1 ? (
                  <div>
                    <h3 style={{ margin: "0 0 10px", fontWeight: 1000 }}>📍 Where is the animal?</h3>
                    <p style={{ margin: "0 0 14px", color: "#64748b", fontWeight: 800, lineHeight: 1.7 }}>
                      Click on the map to drop a pin, and enter the nearest landmark/address.
                    </p>

                    <div style={{ height: 280, borderRadius: 18, overflow: "hidden", border: "1px solid #e2e8f0" }}>
                      <MapComponent
                        setLocation={onPickPin}
                        selectedLocation={selectedLocation}
                        targetLocation={selectedLocation || DEFAULT_CENTER}
                        markers={markers}
                        selectedPopup="Rescue report pin"
                        enableClick
                      />
                    </div>

                    <div style={{ marginTop: 16 }}>
                      <label style={{ display: "block", fontWeight: 1000, color: "#475569", fontSize: 12, marginBottom: 8 }}>
                        Location / landmark *
                      </label>
                      <input
                        value={locationText}
                        onChange={(e) => setLocationText(e.target.value)}
                        placeholder="e.g. Near Thamel chowk, Kathmandu"
                        style={{
                          width: "100%",
                          padding: 12,
                          borderRadius: 14,
                          border: "1.5px solid #e2e8f0",
                          outline: "none",
                          fontWeight: 800,
                        }}
                      />
                      <div style={{ marginTop: 10, color: "#64748b", fontWeight: 800, fontSize: 13, lineHeight: 1.5 }}>
                        {selectedLocation ? (
                          <>Pin set at {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}</>
                        ) : (
                          <>Select a pin on the map to continue.</>
                        )}
                      </div>
                    </div>

                    <button
                      disabled={!selectedLocation || !locationText.trim()}
                      onClick={() => setStep(2)}
                      style={{
                        marginTop: 18,
                        width: "100%",
                        padding: "12px 14px",
                        borderRadius: 14,
                        border: "none",
                        background: !selectedLocation || !locationText.trim() ? "#94a3b8" : "#2563eb",
                        color: "white",
                        fontWeight: 1000,
                        cursor: "pointer",
                      }}
                    >
                      Next: Add Details →
                    </button>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div>
                    <h3 style={{ margin: "0 0 10px", fontWeight: 1000 }}>🐾 Animal details</h3>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                      {URGENCY_OPTIONS.map((u) => (
                        <button
                          key={u.value}
                          type="button"
                          onClick={() => setUrgency(u.value)}
                          style={{
                            padding: 14,
                            borderRadius: 16,
                            border: urgency === u.value ? "2px solid #2563eb" : "1.5px solid #e2e8f0",
                            background: urgency === u.value ? "#eff6ff" : "white",
                            cursor: "pointer",
                            fontWeight: 1000,
                            color: "#0f172a",
                          }}
                        >
                          {u.label}
                        </button>
                      ))}
                    </div>

                    <label style={{ display: "block", fontWeight: 1000, color: "#475569", fontSize: 12, marginBottom: 8 }}>
                      Description *
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the animal, injuries/condition, and what you observed..."
                      rows={5}
                      style={{
                        width: "100%",
                        borderRadius: 14,
                        border: "1.5px solid #e2e8f0",
                        outline: "none",
                        padding: 12,
                        fontWeight: 800,
                        resize: "vertical",
                      }}
                    />

                    <div style={{ marginTop: 14 }}>
                      <label style={{ display: "block", fontWeight: 1000, color: "#475569", fontSize: 12, marginBottom: 8 }}>
                        Upload photo (optional)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          setPhoto(file || null);
                          if (!file) {
                            if (photoPreview) URL.revokeObjectURL(photoPreview);
                            setPhotoPreview(null);
                            return;
                          }
                          setPhotoPreview(URL.createObjectURL(file));
                        }}
                        style={{ width: "100%" }}
                      />
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="preview"
                          style={{
                            marginTop: 10,
                            width: "100%",
                            height: 180,
                            objectFit: "cover",
                            borderRadius: 18,
                            border: "1px solid #e2e8f0",
                          }}
                        />
                      ) : null}
                    </div>

                    <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setStep(1)}
                        style={{
                          flex: 1,
                          padding: "12px 14px",
                          borderRadius: 14,
                          border: "1.5px solid #e2e8f0",
                          background: "white",
                          cursor: "pointer",
                          fontWeight: 1000,
                          color: "#475569",
                        }}
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        disabled={!description.trim()}
                        onClick={() => setStep(3)}
                        style={{
                          flex: 2,
                          padding: "12px 14px",
                          borderRadius: 14,
                          border: "none",
                          background: !description.trim() ? "#94a3b8" : "#2563eb",
                          color: "white",
                          cursor: !description.trim() ? "not-allowed" : "pointer",
                          fontWeight: 1000,
                        }}
                      >
                        Next: Confirm →
                      </button>
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div>
                    <h3 style={{ margin: "0 0 10px", fontWeight: 1000 }}>✅ Confirm & Send</h3>
                    {submitError ? (
                      <div
                        style={{
                          marginBottom: 12,
                          padding: "10px 12px",
                          borderRadius: 12,
                          border: "1px solid #fecaca",
                          background: "#fef2f2",
                          color: "#b91c1c",
                          fontWeight: 900,
                        }}
                      >
                        {submitError}
                      </div>
                    ) : null}
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 18, padding: 14 }}>
                      <div style={{ fontWeight: 1000, color: "#475569", fontSize: 13, marginBottom: 8 }}>Review</div>
                      <div style={{ lineHeight: 1.8, color: "#0f172a", fontWeight: 800 }}>
                        <div>Location: {locationText}</div>
                        <div>Urgency: {urgency}</div>
                        <div>Description: {description}</div>
                        <div>Pin: {selectedLocation ? `${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}` : "-"}</div>
                        {photo ? <div>Photo: attached</div> : <div>Photo: none</div>}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        style={{
                          flex: 1,
                          padding: "12px 14px",
                          borderRadius: 14,
                          border: "1.5px solid #e2e8f0",
                          background: "white",
                          cursor: "pointer",
                          fontWeight: 1000,
                          color: "#475569",
                        }}
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={submit}
                        disabled={isSubmitting}
                        style={{
                          flex: 2,
                          padding: "12px 14px",
                          borderRadius: 14,
                          border: "none",
                          background: isSubmitting ? "#94a3b8" : "#2563eb",
                          color: "white",
                          cursor: isSubmitting ? "not-allowed" : "pointer",
                          fontWeight: 1000,
                        }}
                      >
                        {isSubmitting ? "Sending..." : isAuthenticated ? "Send Rescue Request" : "Login required"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>

          {/* RIGHT */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h3 style={{ margin: 0, fontWeight: 1000 }}>Live Feed</h3>
                <div style={{ fontWeight: 1000, fontSize: 12, padding: "4px 10px", borderRadius: 999, background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5" }}>
                  LIVE
                </div>
              </div>

              <div style={{ height: 220, borderRadius: 18, overflow: "hidden", border: "1px solid #e2e8f0" }}>
                <MapComponent
                  selectedLocation={null}
                  targetLocation={markers.length ? { lat: markers[0].lat, lng: markers[0].lng } : DEFAULT_CENTER}
                  markers={markers}
                  enableClick={false}
                />
              </div>

              <div className="responsive-scroll-list" style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10, maxHeight: 320, overflow: "auto", paddingRight: 4 }}>
                {feedLoading ? (
                  <div style={{ color: "#64748b", fontWeight: 900, padding: 14, textAlign: "center" }}>Loading live feed...</div>
                ) : feedError ? (
                  <div style={{ color: "#b91c1c", fontWeight: 900, padding: 14, textAlign: "center" }}>{feedError}</div>
                ) : rescues.length ? (
                  rescues.slice(0, 8).map((r) => (
                    <div key={r.id} style={{ border: "1px solid #f1f5f9", borderRadius: 14, padding: 10, background: "#fafafa" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
                        <div style={{ fontWeight: 1000 }}>{r.urgency}</div>
                        <div style={{ fontWeight: 1000, fontSize: 12, padding: "3px 8px", borderRadius: 999, background: "#eff6ff", color: "#1e40af", border: "1px solid #bfdbfe" }}>
                          {r.report_status}
                        </div>
                      </div>
                      <div style={{ marginTop: 4, color: "#0f172a", fontWeight: 900, fontSize: 13 }}>
                        {r.location_text || "Unknown location"}
                      </div>
                      <div style={{ marginTop: 4, color: "#64748b", fontWeight: 800, fontSize: 12, lineHeight: 1.5 }}>
                        Reported by {r.reporter_name || "Citizen"} · {formatTime(r.created_at)}
                      </div>
                      {r.photo_url ? (
                        <img src={r.photo_url} alt="rescue" style={{ marginTop: 8, width: "100%", height: 120, objectFit: "cover", borderRadius: 12, border: "1px solid #e2e8f0" }} />
                      ) : null}
                    </div>
                  ))
                ) : (
                  <div style={{ color: "#64748b", fontWeight: 900, padding: 14, textAlign: "center" }}>No reports yet.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Legacy mock UI (kept for reference, not used)

// ── Mock live rescue feed ────────────────────────────────────────────────────
const LIVE_FEED = [
  { id: 1, name: "Injured dog", location: "Thamel, KTM", time: "2 min ago", status: "dispatched", urgency: "emergency", reporter: "Sita M." },
  { id: 2, name: "Stray kitten", location: "Patan, Lalitpur", time: "18 min ago", status: "rescued", urgency: "general", reporter: "Bikash T." },
  { id: 3, name: "Limping dog", location: "Bhaktapur", time: "34 min ago", status: "treated", urgency: "emergency", reporter: "Anita K." },
  { id: 4, name: "Abandoned cat", location: "Baneshwor, KTM", time: "1 hr ago", status: "rescued", urgency: "general", reporter: "Rohan S." },
  { id: 5, name: "Injured puppy", location: "Swayambhu", time: "2 hr ago", status: "adopted", urgency: "general", reporter: "Priya L." },
];

const STATUS_CONFIG = {
  dispatched: { color: "#f59e0b", bg: "#fef3c7", label: "🚀 Dispatched" },
  rescued:    { color: "#3b82f6", bg: "#eff6ff", label: "✅ Rescued" },
  treated:    { color: "#8b5cf6", bg: "#f5f3ff", label: "🏥 Treated" },
  adopted:    { color: "#10b981", bg: "#dcfce7", label: "🏠 Adopted" },
};

function LegacyRescuePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=location, 2=details, 3=confirm
  const [urgency, setUrgency] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [pinSet, setPinSet] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await api.createRescue({
        urgency,
        description,
        photoAttached: Boolean(photo),
        location: "Thamel area, Kathmandu",
      });
      setSubmitted(true);
    } catch {
      // fallback for demo mode when backend is unavailable
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setStep(1); setUrgency(""); setDescription("");
    setPhoto(null); setPhotoPreview(null);
    setPinSet(false); setSubmitted(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Plus Jakarta Sans', sans-serif", color: "#0f172a" }}>
      <style>{`
        * { box-sizing: border-box; }
        .navbar { background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); display: flex; justify-content: space-between; align-items: center; padding: 1rem 8%; position: sticky; top: 0; z-index: 1000; border-bottom: 1px solid #e2e8f0; }
        .brand { font-size: 1.6rem; font-weight: 800; color: #2563eb; letter-spacing: -1px; cursor: pointer; }
        .nav-links button { background: none; border: none; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 0.95rem; color: #0f172a; padding: 6px 14px; border-radius: 8px; transition: color 0.2s; }
        .nav-links button:hover, .nav-active { color: #2563eb !important; }
        .btn { padding: 13px 30px; border-radius: 50px; font-weight: 700; cursor: pointer; border: none; font-family: inherit; font-size: 0.95rem; transition: all 0.2s; }
        .btn-primary { background: #2563eb; color: white; }
        .btn-primary:hover:not(:disabled) { background: #1e40af; transform: translateY(-1px); }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-danger { background: #dc2626; color: white; }
        .btn-danger:hover { background: #b91c1c; }
        .btn-outline { background: white; color: #64748b; border: 1.5px solid #e2e8f0; }
        .btn-outline:hover { border-color: #2563eb; color: #2563eb; }
        .card { background: white; border-radius: 24px; border: 1px solid #f1f5f9; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
        .input-field { width: 100%; padding: 13px 16px; border: 1.5px solid #e2e8f0; border-radius: 14px; font-family: inherit; font-size: 0.95rem; outline: none; transition: 0.2s; background: #fcfdfe; }
        .input-field:focus { border-color: #2563eb; }
        .section-label { font-size: 0.75rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #94a3b8; margin-bottom: 10px; }
        .footer { background: #0f172a; color: #94a3b8; padding: 60px 8% 30px; text-align: center; }
        @media (max-width: 900px) { .rescue-layout { grid-template-columns: 1fr !important; } }
      `}</style>

      {/* Navbar */}
      <nav className="navbar">
        <div className="brand" onClick={() => navigate("/")}>StrayHaven 🐾</div>
        <div className="nav-links" style={{ display: "flex" }}>
          {[["Home","/"],["Adopt","/adopt"],["Rescue","/rescue"],["Volunteer","/volunteer"],["Donate","/donate"]].map(([l,p]) => (
            <button key={l} className={p === "/rescue" ? "nav-active" : ""} onClick={() => navigate(p)}>{l}</button>
          ))}
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #fff1f2 0%, #f8fafc 50%, #ffe4e6 100%)", padding: "60px 8% 50px", textAlign: "center" }}>
        <span style={{ background: "#fee2e2", color: "#dc2626", fontWeight: 700, fontSize: "0.78rem", letterSpacing: "0.08em", textTransform: "uppercase", padding: "6px 16px", borderRadius: "50px", border: "1px solid #fca5a5" }}>
          Emergency Response
        </span>
        <h1 style={{ fontSize: "3rem", fontWeight: 800, margin: "20px 0 14px", lineHeight: 1.15 }}>
          Report a <span style={{ color: "#dc2626" }}>Stray Emergency</span> 🆘
        </h1>
        <p style={{ fontSize: "1.1rem", color: "#64748b", maxWidth: "580px", margin: "0 auto", lineHeight: 1.7 }}>
          Spotted an injured or abandoned animal? Report it in under 2 minutes. Our rescue team will be dispatched immediately.
        </p>
      </div>

      {/* Main Layout */}
      <div style={{ padding: "50px 8%", maxWidth: "1300px", margin: "0 auto" }}>
        <div className="rescue-layout" style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "32px", alignItems: "start" }}>

          {/* ── LEFT: Report Form ── */}
          <div>
            {submitted ? (
              /* Success State */
              <div className="card" style={{ padding: "60px 40px", textAlign: "center" }}>
                <div style={{ fontSize: "4rem", marginBottom: "16px" }}>🚀</div>
                <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "10px" }}>Rescue Dispatched!</h2>
                <p style={{ color: "#64748b", lineHeight: 1.7, maxWidth: "420px", margin: "0 auto 12px" }}>
                  Your report has been sent to our nearest rescue team. They are heading to the location now.
                </p>
                <div style={{ background: "#dcfce7", border: "1px solid #bbf7d0", borderRadius: "14px", padding: "16px 24px", margin: "24px auto", maxWidth: "360px" }}>
                  <p style={{ color: "#166534", fontWeight: 700, margin: 0, fontSize: "0.95rem" }}>
                    🕐 Estimated arrival: <strong>12–18 minutes</strong>
                  </p>
                </div>
                <p style={{ color: "#94a3b8", fontSize: "0.88rem", marginBottom: "28px" }}>
                  Please stay nearby if it's safe to do so. You'll receive a status update via the live feed.
                </p>
                <button className="btn btn-primary" onClick={reset}>Report Another Animal</button>
              </div>
            ) : (
              <div className="card" style={{ padding: "36px" }}>
                {/* Step indicator */}
                <div style={{ display: "flex", gap: "0", marginBottom: "36px", borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" }}>
                  {[["1", "Location"], ["2", "Details"], ["3", "Confirm"]].map(([num, label], i) => (
                    <div key={num} style={{ flex: 1, padding: "12px", textAlign: "center", background: step > i + 1 ? "#dcfce7" : step === i + 1 ? "#2563eb" : "white", transition: "0.3s" }}>
                      <div style={{ fontWeight: 800, fontSize: "0.85rem", color: step > i + 1 ? "#16a34a" : step === i + 1 ? "white" : "#94a3b8" }}>
                        {step > i + 1 ? "✓" : num}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: step > i + 1 ? "#16a34a" : step === i + 1 ? "rgba(255,255,255,0.85)" : "#94a3b8", fontWeight: 600 }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Step 1: Location */}
                {step === 1 && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "6px" }}>📍 Where is the animal?</h3>
                    <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "24px" }}>Drop a pin on the map or enter the location manually.</p>

                    {/* Map placeholder — replace with your MapComponent */}
                    <div
                      onClick={() => setPinSet(true)}
                      style={{
                        height: "260px", borderRadius: "16px", border: `2px dashed ${pinSet ? "#2563eb" : "#e2e8f0"}`,
                        background: pinSet ? "#eff6ff" : "#f8fafc", display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", cursor: "pointer",
                        marginBottom: "20px", transition: "0.3s", gap: "10px"
                      }}
                    >
                      {pinSet ? (
                        <>
                          <div style={{ fontSize: "2.5rem" }}>📍</div>
                          <p style={{ color: "#2563eb", fontWeight: 700, margin: 0 }}>Location pinned — Kathmandu, Nepal</p>
                          <p style={{ color: "#64748b", fontSize: "0.82rem", margin: 0 }}>Click to adjust pin</p>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: "2.5rem" }}>🗺️</div>
                          <p style={{ color: "#64748b", fontWeight: 600, margin: 0 }}>Click to drop a pin</p>
                          <p style={{ color: "#94a3b8", fontSize: "0.82rem", margin: 0 }}>Tap anywhere on the map</p>
                        </>
                      )}
                    </div>

                    <p className="section-label">Or enter address manually</p>
                    <input className="input-field" placeholder="e.g. Near Thamel chowk, Kathmandu" style={{ marginBottom: "24px" }} />
                    <button className="btn btn-primary" style={{ width: "100%" }} disabled={!pinSet} onClick={() => setStep(2)}>
                      Next: Add Details →
                    </button>
                  </div>
                )}

                {/* Step 2: Details */}
                {step === 2 && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "6px" }}>🐾 Animal Details</h3>
                    <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "24px" }}>The more detail you give, the faster we can help.</p>

                    <p className="section-label">Urgency Level *</p>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
                      {[
                        { key: "emergency", emoji: "🩸", title: "Emergency", desc: "Actively bleeding, hit by vehicle, unconscious" },
                        { key: "general",   emoji: "🕊️", title: "General", desc: "Stray, malnourished, abandoned but stable" },
                      ].map(({ key, emoji, title, desc }) => (
                        <div
                          key={key}
                          onClick={() => setUrgency(key)}
                          style={{
                            padding: "16px", borderRadius: "14px", cursor: "pointer",
                            border: `2px solid ${urgency === key ? (key === "emergency" ? "#dc2626" : "#2563eb") : "#e2e8f0"}`,
                            background: urgency === key ? (key === "emergency" ? "#fff1f2" : "#eff6ff") : "white",
                            transition: "0.2s"
                          }}
                        >
                          <div style={{ fontSize: "1.6rem", marginBottom: "6px" }}>{emoji}</div>
                          <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "4px" }}>{title}</div>
                          <div style={{ fontSize: "0.75rem", color: "#64748b", lineHeight: 1.4 }}>{desc}</div>
                        </div>
                      ))}
                    </div>

                    <p className="section-label">Description *</p>
                    <textarea
                      className="input-field"
                      rows={4}
                      placeholder="e.g. Brown dog, limping on front leg, near the tea shop on main road. Very scared, won't let anyone approach."
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      style={{ resize: "none", marginBottom: "20px" }}
                    />

                    <p className="section-label">Upload Photo (optional but recommended)</p>
                    <label style={{
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      height: photoPreview ? "auto" : "100px", border: "2px dashed #e2e8f0",
                      borderRadius: "14px", cursor: "pointer", marginBottom: "24px",
                      background: "#f8fafc", overflow: "hidden", transition: "0.2s"
                    }}>
                      {photoPreview
                        ? <img src={photoPreview} alt="preview" style={{ width: "100%", maxHeight: "180px", objectFit: "cover" }} />
                        : <><div style={{ fontSize: "1.6rem" }}>📷</div><span style={{ fontSize: "0.82rem", color: "#94a3b8", marginTop: "6px" }}>Click to upload photo</span></>
                      }
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
                    </label>

                    <div style={{ display: "flex", gap: "12px" }}>
                      <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                      <button className="btn btn-primary" style={{ flex: 1 }} disabled={!urgency || !description} onClick={() => setStep(3)}>
                        Next: Confirm →
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Confirm */}
                {step === 3 && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "6px" }}>✅ Confirm & Send</h3>
                    <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "24px" }}>Review your report before sending to our rescue team.</p>

                    <div style={{ background: "#f8fafc", borderRadius: "16px", padding: "20px", marginBottom: "20px", border: "1px solid #e2e8f0" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <Row label="📍 Location" value="Thamel area, Kathmandu" />
                        <Row label="🚨 Urgency" value={urgency === "emergency" ? "🩸 Emergency" : "🕊️ General"} accent={urgency === "emergency" ? "#dc2626" : "#2563eb"} />
                        <Row label="📝 Description" value={description} />
                        {photoPreview && <Row label="📷 Photo" value="1 photo attached ✓" />}
                      </div>
                    </div>

                    <div style={{ background: urgency === "emergency" ? "#fff1f2" : "#eff6ff", border: `1px solid ${urgency === "emergency" ? "#fca5a5" : "#bfdbfe"}`, borderRadius: "14px", padding: "14px 18px", marginBottom: "24px" }}>
                      <p style={{ margin: 0, fontSize: "0.88rem", color: urgency === "emergency" ? "#dc2626" : "#2563eb", fontWeight: 600 }}>
                        {urgency === "emergency"
                          ? "🩸 Emergency alert — our nearest team will be dispatched within 5 minutes."
                          : "🕊️ General report — our team will reach within 30–60 minutes."}
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: "12px" }}>
                      <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                      <button
                        className={`btn ${urgency === "emergency" ? "btn-danger" : "btn-primary"}`}
                        style={{ flex: 1 }}
                        disabled={isSubmitting}
                        onClick={handleSubmit}
                      >
                        {isSubmitting ? "Sending report..." : "🚀 Send Rescue Request"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── RIGHT: Live Feed ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="card" style={{ padding: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 800 }}>🔴 Live Rescue Feed</h3>
                <span style={{ background: "#fee2e2", color: "#dc2626", fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: "50px", border: "1px solid #fca5a5", animation: "pulse 2s infinite" }}>
                  LIVE
                </span>
              </div>
              <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {LIVE_FEED.map(item => {
                  const s = STATUS_CONFIG[item.status];
                  return (
                    <div key={item.id} style={{ padding: "14px", borderRadius: "12px", border: "1px solid #f1f5f9", background: "#fafafa" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                        <span style={{ fontWeight: 700, fontSize: "0.88rem" }}>{item.name}</span>
                        <span style={{ background: s.bg, color: s.color, fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: "50px", whiteSpace: "nowrap" }}>{s.label}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: "0.78rem", color: "#64748b" }}>📍 {item.location}</p>
                      <p style={{ margin: "4px 0 0", fontSize: "0.72rem", color: "#94a3b8" }}>Reported by {item.reporter} · {item.time}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Rescue tip card */}
            <div className="card" style={{ padding: "24px", background: "linear-gradient(135deg, #eff6ff, #f0fdf4)" }}>
              <h4 style={{ margin: "0 0 12px", fontSize: "0.9rem", fontWeight: 800 }}>💡 While You Wait</h4>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.82rem", color: "#475569", lineHeight: 2 }}>
                <li>Stay at a safe distance from the animal</li>
                <li>Don't try to move an injured animal</li>
                <li>Keep bystanders calm and away</li>
                <li>If possible, keep the animal in sight</li>
                <li>Call <strong>+977-1-4411950</strong> for emergencies</li>
              </ul>
            </div>
          </div>

        </div>
      </div>

      <footer className="footer">
        <h2 style={{ color: "white", marginBottom: "10px" }}>StrayHaven</h2>
        <p>A global network for street animal welfare and emergency response.</p>
        <div style={{ marginTop: "30px", paddingTop: "20px", borderTop: "1px solid #1e293b", fontSize: "0.85rem" }}>© 2026 StrayHaven | Kathmandu, Nepal</div>
      </footer>
    </div>
  );
}

function Row({ label, value, accent }) {
  return (
    <div style={{ display: "flex", gap: "12px" }}>
      <span style={{ fontSize: "0.78rem", color: "#94a3b8", fontWeight: 700, minWidth: "100px" }}>{label}</span>
      <span style={{ fontSize: "0.88rem", color: accent || "#0f172a", fontWeight: accent ? 700 : 400, lineHeight: 1.5 }}>{value}</span>
    </div>
  );
}