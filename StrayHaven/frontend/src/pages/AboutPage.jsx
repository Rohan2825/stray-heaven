import React from "react";
import { useNavigate } from "react-router-dom";

const TEAM = [
  { name: "Priya Sharma",   role: "Founder & Rescue Lead",  emoji: "👩‍⚕️", bio: "Vet turned activist. Started StrayHaven after witnessing Kathmandu's stray crisis firsthand." },
  { name: "Bikash Thapa",   role: "Tech & Platform",         emoji: "👨‍💻", bio: "Built the platform from the ground up. Manages volunteer systems and the rescue dispatch tech." },
  { name: "Dr. Sunita Rai", role: "Chief Veterinarian",      emoji: "🩺",  bio: "10 years of street animal care. Oversees all medical decisions and vet partner relationships." },
  { name: "Anita KC",       role: "Volunteer Coordinator",   emoji: "🙌",  bio: "Manages our 200+ volunteer network across Kathmandu Valley. Former NGO program manager." },
];

const MILESTONES = [
  { year: "2023", event: "StrayHaven founded in Kathmandu", emoji: "🌱" },
  { year: "2024", event: "First 50 rescues completed", emoji: "🏆" },
  { year: "2024", event: "Partner network grows to 12 vet clinics", emoji: "🏥" },
  { year: "2025", event: "Volunteer dashboard launched", emoji: "💻" },
  { year: "2026", event: "100+ rescues milestone reached", emoji: "🎉" },
];

const VALUES = [
  { emoji: "🐾", title: "Animal First", desc: "Every decision starts with what's best for the animal. Always." },
  { emoji: "🤝", title: "Community Powered", desc: "Our strength comes from citizens, vets, and volunteers acting together." },
  { emoji: "🔍", title: "Transparent", desc: "Every donation is tracked and reported. No exceptions." },
  { emoji: "⚡", title: "Fast Response", desc: "Emergencies get a sub-5-minute dispatch. Speed saves lives." },
];

export default function AboutPage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Plus Jakarta Sans', sans-serif", color: "#0f172a" }}>
      <style>{`
        * { box-sizing: border-box; }
        .navbar { background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); display: flex; justify-content: space-between; align-items: center; padding: 1rem 8%; position: sticky; top: 0; z-index: 1000; border-bottom: 1px solid #e2e8f0; }
        .brand { font-size: 1.6rem; font-weight: 800; color: #2563eb; letter-spacing: -1px; cursor: pointer; }
        .nav-links button { background: none; border: none; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 0.95rem; color: #0f172a; padding: 6px 14px; border-radius: 8px; transition: color 0.2s; }
        .nav-links button:hover { color: #2563eb; }
        .section { padding: 70px 8%; max-width: 1200px; margin: 0 auto; }
        .card { background: white; border-radius: 20px; border: 1px solid #f1f5f9; }
        .footer { background: #0f172a; color: #94a3b8; padding: 60px 8% 30px; text-align: center; }
        @media(max-width:768px){ .team-grid { grid-template-columns: 1fr 1fr !important; } .values-grid { grid-template-columns: 1fr 1fr !important; } }
        @media(max-width:480px){ .team-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      <nav className="navbar">
        <div className="brand" onClick={() => navigate("/")}>StrayHaven 🐾</div>
        <div className="nav-links" style={{ display: "flex" }}>
          {[["Home","/"],["Adopt","/adopt"],["Rescue","/rescue"],["Volunteer","/volunteer"],["Donate","/donate"]].map(([l,p]) => (
            <button key={l} onClick={() => navigate(p)}>{l}</button>
          ))}
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #eff6ff 0%, #f8fafc 50%, #f0fdf4 100%)", padding: "80px 8% 70px", textAlign: "center" }}>
        <div style={{ fontSize: "4rem", marginBottom: "20px" }}>🌍</div>
        <h1 style={{ fontSize: "3.2rem", fontWeight: 800, margin: "0 0 16px", lineHeight: 1.15 }}>
          About <span style={{ color: "#2563eb" }}>StrayHaven</span>
        </h1>
        <p style={{ fontSize: "1.15rem", color: "#475569", maxWidth: "640px", margin: "0 auto 40px", lineHeight: 1.8 }}>
          We're a Kathmandu-based platform connecting citizens, vets, volunteers, and shelters to rescue, heal, and rehome Nepal's stray animals — one report at a time.
        </p>
        {/* Stats */}
        <div style={{ display: "inline-flex", gap: "0", background: "white", borderRadius: "18px", border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          {[["127", "Animals Rescued"],["84", "Adopted"],["200+", "Volunteers"],["12", "Vet Partners"]].map(([num, label], i) => (
            <div key={i} style={{ padding: "20px 28px", borderRight: i < 3 ? "1px solid #f1f5f9" : "none", textAlign: "center" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#2563eb" }}>{num}</div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div className="section">
        <div className="card" style={{ padding: "48px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", alignItems: "center" }}>
          <div>
            <span style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 700, fontSize: "0.72rem", letterSpacing: "0.08em", textTransform: "uppercase", padding: "5px 14px", borderRadius: "50px", border: "1px solid #bfdbfe" }}>Our Mission</span>
            <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: "16px 0 14px", lineHeight: 1.2 }}>
              No stray should suffer from lack of <span style={{ color: "#2563eb" }}>a single phone call</span>
            </h2>
            <p style={{ color: "#475569", lineHeight: 1.8, fontSize: "0.95rem", marginBottom: "16px" }}>
              Nepal has an estimated 30,000 stray animals on its streets. Most suffer alone — not because people don't care, but because there's no fast, reliable way to connect those who spot them with those who can help.
            </p>
            <p style={{ color: "#475569", lineHeight: 1.8, fontSize: "0.95rem" }}>
              StrayHaven is that connection. We built a platform that makes reporting, rescuing, treating, and rehoming strays as simple as dropping a pin on a map.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            {["🐕 Report in 60 sec", "🚀 Rescue dispatched", "🏥 Vet treatment", "🏠 Find a home"].map((step, i) => (
              <div key={i} style={{ padding: "20px", background: "#f8fafc", borderRadius: "14px", border: "1px solid #f1f5f9", textAlign: "center" }}>
                <div style={{ fontSize: "1.4rem", marginBottom: "6px" }}>{step.slice(0,2)}</div>
                <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#475569" }}>{step.slice(3)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Values */}
      <div style={{ padding: "0 8% 70px", maxWidth: "1200px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "28px" }}>What We Stand For</h2>
        <div className="values-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
          {VALUES.map(v => (
            <div key={v.title} className="card" style={{ padding: "24px" }}>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>{v.emoji}</div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: "8px" }}>{v.title}</div>
              <p style={{ fontSize: "0.82rem", color: "#64748b", lineHeight: 1.6, margin: 0 }}>{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Team */}
      <div style={{ background: "white", padding: "70px 8%", borderTop: "1px solid #f1f5f9", borderBottom: "1px solid #f1f5f9" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "8px" }}>The Team</h2>
          <p style={{ color: "#64748b", marginBottom: "36px" }}>The people behind every rescue.</p>
          <div className="team-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px" }}>
            {TEAM.map(member => (
              <div key={member.name} style={{ background: "#f8fafc", borderRadius: "18px", padding: "24px", textAlign: "center", border: "1px solid #f1f5f9", transition: "0.25s" }}
                onMouseOver={e => e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.08)"}
                onMouseOut={e => e.currentTarget.style.boxShadow = "none"}
              >
                <div style={{ width: 64, height: 64, borderRadius: "18px", background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", margin: "0 auto 14px" }}>
                  {member.emoji}
                </div>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: "4px" }}>{member.name}</div>
                <div style={{ color: "#2563eb", fontSize: "0.75rem", fontWeight: 700, marginBottom: "10px" }}>{member.role}</div>
                <p style={{ color: "#64748b", fontSize: "0.78rem", lineHeight: 1.6, margin: 0 }}>{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="section">
        <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "36px" }}>Our Journey</h2>
        <div style={{ position: "relative", paddingLeft: "32px", borderLeft: "2px solid #e2e8f0" }}>
          {MILESTONES.map((m, i) => (
            <div key={i} style={{ position: "relative", marginBottom: "28px" }}>
              <div style={{ position: "absolute", left: "-41px", top: "4px", width: "18px", height: "18px", borderRadius: "50%", background: "#2563eb", border: "3px solid white", boxShadow: "0 0 0 2px #2563eb" }} />
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <span style={{ fontSize: "1.4rem" }}>{m.emoji}</span>
                <div>
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#2563eb", textTransform: "uppercase", letterSpacing: "0.06em" }}>{m.year}</span>
                  <p style={{ margin: "2px 0 0", fontWeight: 600, fontSize: "0.92rem" }}>{m.event}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ background: "linear-gradient(135deg, #1e40af, #2563eb)", padding: "70px 8%", textAlign: "center" }}>
        <h2 style={{ color: "white", fontSize: "2.2rem", fontWeight: 800, marginBottom: "14px" }}>Join Us in This Mission</h2>
        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "1.05rem", marginBottom: "32px", maxWidth: "480px", margin: "0 auto 32px", lineHeight: 1.7 }}>
          Every rescuer, donor, and adopter makes StrayHaven stronger.
        </p>
        <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => navigate("/volunteer")} style={{ padding: "14px 32px", borderRadius: "50px", background: "white", color: "#2563eb", fontFamily: "inherit", fontWeight: 700, fontSize: "0.95rem", border: "none", cursor: "pointer", transition: "0.2s" }}>
            Become a Volunteer 🙌
          </button>
          <button onClick={() => navigate("/donate")} style={{ padding: "14px 32px", borderRadius: "50px", background: "rgba(255,255,255,0.15)", color: "white", fontFamily: "inherit", fontWeight: 700, fontSize: "0.95rem", border: "2px solid rgba(255,255,255,0.4)", cursor: "pointer", transition: "0.2s" }}>
            Donate Now 💸
          </button>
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