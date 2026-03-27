import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import MapComponent from "../components/MapComponent";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const DEFAULT_CENTER = { lat: 27.7172, lng: 85.3240 };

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

function StatusBadge({ status }) {
  const map = {
    new: { bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" },
    dispatched: { bg: "#fef3c7", color: "#b45309", border: "#fde68a" },
    rescued: { bg: "#dcfce7", color: "#166534", border: "#bbf7d0" },
    closed: { bg: "#f8fafc", color: "#475569", border: "#e2e8f0" },
  };
  const s = map[status] || map.new;
  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        fontSize: 12,
        fontWeight: 1000,
        border: `1px solid ${s.border}`,
        padding: "4px 10px",
        borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
      {status}
    </span>
  );
}

export default function VolunteerPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [rescues, setRescues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!cancelled) setError("");
      try {
        const data = await api.getRescues();
        if (!cancelled) setRescues(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) {
          setRescues([]);
          setError(err?.message || "Failed to load rescue requests.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    const t = setInterval(load, 7000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  const openRescues = useMemo(() => {
    return (rescues || []).filter((r) => ["new", "dispatched"].includes(r.report_status));
  }, [rescues]);

  const markers = useMemo(() => {
    return openRescues
      .filter((r) => Number.isFinite(Number(r.latitude)) && Number.isFinite(Number(r.longitude)))
      .map((r) => ({
        id: r.id,
        lat: Number(r.latitude),
        lng: Number(r.longitude),
        popup: `#${r.id} • ${r.urgency}\n${r.location_text || ""}`,
      }));
  }, [openRescues]);

  const updateStatus = async (id, nextStatus) => {
    setUpdatingId(id);
    setError("");
    try {
      await api.updateRescueStatus(id, { report_status: nextStatus });
      // refresh quickly
      const data = await api.getRescues();
      setRescues(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || "Failed to update rescue status.");
    } finally {
      setUpdatingId(null);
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
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/rescue")}>
            Rescue
          </span>
          <span style={{ cursor: "pointer", color: "#2563eb" }} onClick={() => navigate("/volunteer")}>
            Volunteer
          </span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/vet-directory")}>
            Vet Directory
          </span>
        </div>
      </nav>

      <div className="responsive-page-padding" style={{ padding: "34px 8%", maxWidth: 1300, margin: "0 auto" }}>
        <header style={{ marginBottom: 18 }}>
          <h1 style={{ margin: 0, fontWeight: 1000 }}>Volunteer Dashboard</h1>
          <p style={{ margin: "10px 0 0", color: "#64748b", fontWeight: 900, lineHeight: 1.7 }}>
            Welcome, {user?.name || "volunteer"} — manage rescue dispatch and close completed cases.
          </p>
        </header>

        <div className="responsive-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 22, alignItems: "start" }}>
          {/* Left list */}
          <div>
            <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h2 style={{ margin: 0, fontWeight: 1000 }}>Open Rescue Requests</h2>
                <div style={{ color: "#64748b", fontWeight: 1000, fontSize: 13 }}>{loading ? "Loading..." : `${openRescues.length} open`}</div>
              </div>
              {error ? (
                <div
                  style={{
                    marginBottom: 10,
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

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {openRescues.map((r) => (
                  <div key={r.id} style={{ border: "1px solid #f1f5f9", background: "#fafafa", borderRadius: 18, padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontWeight: 1000 }}>
                          Urgency: <span style={{ color: "#0f172a" }}>{r.urgency}</span>
                        </div>
                        <div style={{ marginTop: 4, fontWeight: 900, color: "#0f172a" }}>
                          📍 {r.location_text || "Unknown location"}
                        </div>
                        <div style={{ marginTop: 4, fontWeight: 900, color: "#64748b", fontSize: 12 }}>
                          Reported by {r.reporter_name || "Citizen"} · {formatTime(r.created_at)}
                        </div>
                      </div>
                      <StatusBadge status={r.report_status} />
                    </div>

                    {r.description ? (
                      <p style={{ margin: "10px 0 0", color: "#0f172a", fontWeight: 800, lineHeight: 1.6 }}>
                        {r.description}
                      </p>
                    ) : null}

                    {r.photo_url ? (
                      <img
                        src={r.photo_url}
                        alt="rescue"
                        style={{ marginTop: 10, width: "100%", height: 140, objectFit: "cover", borderRadius: 14, border: "1px solid #e2e8f0" }}
                      />
                    ) : null}

                    <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                      {r.report_status === "new" ? (
                        <button
                          type="button"
                          onClick={() => updateStatus(r.id, "dispatched")}
                          disabled={updatingId === r.id}
                          style={{ padding: "10px 14px", borderRadius: 14, border: "none", background: "#2563eb", color: "white", fontWeight: 1000, cursor: updatingId === r.id ? "not-allowed" : "pointer" }}
                        >
                          {updatingId === r.id ? "Updating..." : "Dispatch"}
                        </button>
                      ) : null}
                      {r.report_status === "dispatched" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(r.id, "rescued")}
                            disabled={updatingId === r.id}
                            style={{ padding: "10px 14px", borderRadius: 14, border: "none", background: "#10b981", color: "white", fontWeight: 1000, cursor: updatingId === r.id ? "not-allowed" : "pointer" }}
                          >
                            {updatingId === r.id ? "Updating..." : "Mark Rescued"}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(r.id, "closed")}
                            disabled={updatingId === r.id}
                            style={{ padding: "10px 14px", borderRadius: 14, border: "none", background: "#475569", color: "white", fontWeight: 1000, cursor: updatingId === r.id ? "not-allowed" : "pointer" }}
                          >
                            Close Case
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}

                {!openRescues.length && !loading ? (
                  <div style={{ textAlign: "center", color: "#64748b", fontWeight: 1000, padding: 30 }}>
                    No open rescue requests right now.
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right map */}
          <div>
            <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 22, padding: 14 }}>
              <h2 style={{ margin: "0 0 10px", fontWeight: 1000 }}>Map (Open cases)</h2>
              <div className="responsive-map-panel" style={{ height: 520, borderRadius: 18, overflow: "hidden", border: "1px solid #e2e8f0" }}>
                <MapComponent
                  selectedLocation={null}
                  targetLocation={markers.length ? { lat: markers[0].lat, lng: markers[0].lng } : DEFAULT_CENTER}
                  markers={markers}
                  enableClick={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Legacy mock UI (kept for reference, not used)

const TASKS = [
  { id: 1, type: "rescue",    emoji: "🆘", title: "Injured dog near Thamel",     location: "Thamel, KTM",     distance: "1.2 km", urgency: "urgent",  points: 50, time: "ASAP",    desc: "Brown dog, limping. Needs transport to vet clinic." },
  { id: 2, type: "foster",    emoji: "🏠", title: "Foster 2 kittens (3 weeks)",  location: "Lalitpur",         distance: "3.4 km", urgency: "normal",  points: 80, time: "Flexible", desc: "Two tabby kittens need a safe home for 3 weeks post-treatment." },
  { id: 3, type: "feeding",   emoji: "🍖", title: "Evening feeding round",       location: "Swayambhu",        distance: "2.1 km", urgency: "normal",  points: 20, time: "5–7 PM",  desc: "Feeding 12 regular strays on the Swayambhu trail route." },
  { id: 4, type: "transport", emoji: "🚗", title: "Vet transport for Luna",      location: "Baneshwor → SPCA", distance: "5.0 km", urgency: "urgent",  points: 40, time: "10 AM",   desc: "Transport post-op cat from foster home to SPCA for checkup." },
  { id: 5, type: "rescue",    emoji: "🆘", title: "Abandoned pups — 3 found",    location: "Bhaktapur",        distance: "8.2 km", urgency: "urgent",  points: 60, time: "ASAP",    desc: "3 newborn pups found in a drain. Need pickup and warmth urgently." },
  { id: 6, type: "feeding",   emoji: "🍖", title: "Morning colony feeding",      location: "Patan",            distance: "4.1 km", urgency: "normal",  points: 20, time: "7–9 AM",  desc: "Feeding colony of 8 cats near Patan Durbar Square." },
];

const LEADERBOARD = [
  { rank: 1, name: "Priya Sharma",  rescues: 38, badge: "🏆", points: 1240 },
  { rank: 2, name: "Bikash Thapa",  rescues: 31, badge: "🥈", points: 980 },
  { rank: 3, name: "Anita KC",      rescues: 27, badge: "🥉", points: 870 },
  { rank: 4, name: "Rohan Sthapit", rescues: 19, badge: "⭐", points: 620 },
  { rank: 5, name: "Sita Magar",    rescues: 15, badge: "⭐", points: 490 },
];

const BADGES = [
  { emoji: "🦸", title: "First Rescue", earned: true },
  { emoji: "🌟", title: "5 Rescues", earned: true },
  { emoji: "🔥", title: "10 Rescues", earned: false },
  { emoji: "💎", title: "Top Rescuer", earned: false },
];

const TYPE_COLORS = {
  rescue:    { bg: "#fee2e2", color: "#dc2626", border: "#fca5a5" },
  foster:    { bg: "#f5f3ff", color: "#7c3aed", border: "#c4b5fd" },
  feeding:   { bg: "#f0fdf4", color: "#16a34a", border: "#86efac" },
  transport: { bg: "#eff6ff", color: "#2563eb", border: "#93c5fd" },
};

function LegacyVolunteerPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [accepted, setAccepted] = useState([]);
  const [registered, setRegistered] = useState(false);
  const [regForm, setRegForm] = useState({ name: "", phone: "", area: "" });

  const filtered = TASKS.filter(t => filter === "all" || t.type === filter);
  const totalPoints = accepted.length * 40;

  const acceptTask = (id) => {
    if (!accepted.includes(id)) setAccepted([...accepted, id]);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Plus Jakarta Sans', sans-serif", color: "#0f172a" }}>
      <style>{`
        * { box-sizing: border-box; }
        .navbar { background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); display: flex; justify-content: space-between; align-items: center; padding: 1rem 8%; position: sticky; top: 0; z-index: 1000; border-bottom: 1px solid #e2e8f0; }
        .brand { font-size: 1.6rem; font-weight: 800; color: #2563eb; letter-spacing: -1px; cursor: pointer; }
        .nav-links button { background: none; border: none; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 0.95rem; color: #0f172a; padding: 6px 14px; border-radius: 8px; transition: color 0.2s; }
        .nav-links button:hover, .nav-active { color: #2563eb !important; }
        .card { background: white; border-radius: 20px; border: 1px solid #f1f5f9; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
        .btn { padding: 11px 24px; border-radius: 50px; font-weight: 700; cursor: pointer; border: none; font-family: inherit; font-size: 0.88rem; transition: all 0.2s; }
        .btn-primary { background: #2563eb; color: white; }
        .btn-primary:hover { background: #1e40af; }
        .btn-success { background: #10b981; color: white; }
        .btn-success:hover { background: #059669; }
        .pill { padding: 8px 18px; border-radius: 50px; border: 1.5px solid #e2e8f0; background: white; font-family: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: 0.2s; color: #64748b; }
        .pill:hover { border-color: #2563eb; color: #2563eb; }
        .pill.active { background: #2563eb; color: white; border-color: #2563eb; }
        .input-field { width: 100%; padding: 11px 14px; border: 1.5px solid #e2e8f0; border-radius: 12px; font-family: inherit; font-size: 0.9rem; outline: none; transition: 0.2s; }
        .input-field:focus { border-color: #2563eb; }
        .footer { background: #0f172a; color: #94a3b8; padding: 60px 8% 30px; text-align: center; }
        .task-card { background: white; border-radius: 18px; border: 1px solid #f1f5f9; padding: 20px; transition: 0.25s; cursor: default; }
        .task-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.08); transform: translateY(-3px); }
        @media (max-width: 900px) { .vol-layout { grid-template-columns: 1fr !important; } }
      `}</style>

      {/* Navbar */}
      <nav className="navbar">
        <div className="brand" onClick={() => navigate("/")}>StrayHaven 🐾</div>
        <div className="nav-links" style={{ display: "flex" }}>
          {[["Home","/"],["Adopt","/adopt"],["Rescue","/rescue"],["Volunteer","/volunteer"],["Donate","/donate"]].map(([l,p]) => (
            <button key={l} className={p === "/volunteer" ? "nav-active" : ""} onClick={() => navigate(p)}>{l}</button>
          ))}
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8fafc 60%, #eff6ff 100%)", padding: "60px 8% 50px", textAlign: "center" }}>
        <h1 style={{ fontSize: "3rem", fontWeight: 800, margin: "0 0 14px", lineHeight: 1.15 }}>
          Be a <span style={{ color: "#10b981" }}>Hero</span> for Strays 🙌
        </h1>
        <p style={{ fontSize: "1.1rem", color: "#64748b", maxWidth: "560px", margin: "0 auto 36px", lineHeight: 1.7 }}>
          Pick up rescue tasks, foster animals, run feeding rounds. Earn points and climb the leaderboard.
        </p>
        {/* My Stats Bar */}
        <div style={{ display: "inline-flex", gap: "0", background: "white", borderRadius: "16px", border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}>
          {[
            { label: "Tasks Accepted", val: accepted.length },
            { label: "Points Earned", val: totalPoints },
            { label: "Your Rank", val: accepted.length > 0 ? "#4" : "—" },
          ].map(({ label, val }, i) => (
            <div key={i} style={{ padding: "16px 28px", borderRight: i < 2 ? "1px solid #f1f5f9" : "none", textAlign: "center" }}>
              <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "#2563eb" }}>{val}</div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "50px 8%", maxWidth: "1300px", margin: "0 auto" }}>
        <div className="vol-layout" style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "32px", alignItems: "start" }}>

          {/* ── LEFT: Task List ── */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800 }}>Open Tasks Near You</h2>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {["all","rescue","foster","feeding","transport"].map(t => (
                  <button key={t} className={`pill ${filter === t ? "active" : ""}`} onClick={() => setFilter(t)}>
                    {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {filtered.map(task => {
                const tc = TYPE_COLORS[task.type];
                const isAccepted = accepted.includes(task.id);
                return (
                  <div key={task.id} className="task-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                      <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                        <div style={{ width: 44, height: 44, borderRadius: "12px", background: tc.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", flexShrink: 0 }}>
                          {task.emoji}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: "3px" }}>{task.title}</div>
                          <div style={{ fontSize: "0.78rem", color: "#64748b" }}>📍 {task.location} · {task.distance} · 🕐 {task.time}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0 }}>
                        {task.urgency === "urgent" && (
                          <span style={{ background: "#fee2e2", color: "#dc2626", fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: "50px", border: "1px solid #fca5a5" }}>URGENT</span>
                        )}
                        <span style={{ background: tc.bg, color: tc.color, fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: "50px", border: `1px solid ${tc.border}` }}>
                          +{task.points} pts
                        </span>
                      </div>
                    </div>
                    <p style={{ margin: "0 0 14px", fontSize: "0.82rem", color: "#475569", lineHeight: 1.5, paddingLeft: "56px" }}>{task.desc}</p>
                    <div style={{ paddingLeft: "56px" }}>
                      <button
                        className={`btn ${isAccepted ? "btn-success" : "btn-primary"}`}
                        onClick={() => acceptTask(task.id)}
                      >
                        {isAccepted ? "✓ Accepted" : "Accept Task"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT: Sidebar ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Register Card */}
            {!registered ? (
              <div className="card" style={{ padding: "24px" }}>
                <h3 style={{ margin: "0 0 6px", fontSize: "1rem", fontWeight: 800 }}>🙋 Join as Volunteer</h3>
                <p style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "16px" }}>Register once to accept tasks and earn rewards.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <input className="input-field" placeholder="Your name" value={regForm.name} onChange={e => setRegForm({...regForm, name: e.target.value})} />
                  <input className="input-field" placeholder="Phone number" value={regForm.phone} onChange={e => setRegForm({...regForm, phone: e.target.value})} />
                  <input className="input-field" placeholder="Your area / city" value={regForm.area} onChange={e => setRegForm({...regForm, area: e.target.value})} />
                  <button className="btn btn-primary" style={{ width: "100%" }} disabled={!regForm.name || !regForm.phone} onClick={() => setRegistered(true)}>
                    Register as Volunteer
                  </button>
                </div>
              </div>
            ) : (
              <div className="card" style={{ padding: "20px", background: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "1px solid #bbf7d0" }}>
                <p style={{ margin: 0, fontWeight: 700, color: "#16a34a", fontSize: "0.9rem" }}>✅ Registered as Volunteer</p>
                <p style={{ margin: "4px 0 0", fontSize: "0.78rem", color: "#166534" }}>Welcome, {regForm.name}! You can now accept tasks.</p>
              </div>
            )}

            {/* Badges */}
            <div className="card" style={{ padding: "24px" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: "1rem", fontWeight: 800 }}>🏅 Your Badges</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                {BADGES.map(b => (
                  <div key={b.title} style={{
                    padding: "12px", borderRadius: "12px", textAlign: "center",
                    background: b.earned ? "#fef9c3" : "#f8fafc",
                    border: `1px solid ${b.earned ? "#fde047" : "#e2e8f0"}`,
                    opacity: b.earned ? 1 : 0.5
                  }}>
                    <div style={{ fontSize: "1.6rem" }}>{b.emoji}</div>
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: b.earned ? "#713f12" : "#94a3b8", marginTop: "4px" }}>{b.title}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Leaderboard */}
            <div className="card" style={{ padding: "24px" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: "1rem", fontWeight: 800 }}>🏆 Top Rescuers</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {LEADERBOARD.map(v => (
                  <div key={v.rank} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 12px", borderRadius: "10px", background: v.rank === 1 ? "#fef9c3" : "#f8fafc", border: `1px solid ${v.rank === 1 ? "#fde047" : "#f1f5f9"}` }}>
                    <span style={{ fontSize: "1.2rem", width: "24px", textAlign: "center" }}>{v.badge}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.85rem" }}>{v.name}</div>
                      <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>{v.rescues} rescues · {v.points} pts</div>
                    </div>
                  </div>
                ))}
              </div>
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