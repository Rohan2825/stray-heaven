import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

const ANIMALS = [
  { id: 1, name: "Rocky", emoji: "🐕", need: "Surgery — broken leg", goal: 15000, raised: 9800, color: "#f97316", story: "Hit by a vehicle near Bhaktapur. Needs leg surgery to walk again.", urgent: true },
  { id: 2, name: "Luna",  emoji: "🐈", need: "Eye infection treatment", goal: 6000, raised: 5100, color: "#8b5cf6", story: "Found with a severe eye infection. Treatment is working but needs 2 more weeks.", urgent: false },
  { id: 3, name: "Biscuit", emoji: "🐕", need: "Malnutrition recovery", goal: 8000, raised: 3200, color: "#84cc16", story: "Severely malnourished puppy rescued from a garbage dump. On special diet now.", urgent: true },
  { id: 4, name: "Cleo",  emoji: "🐈", need: "Spay + vaccination", goal: 4000, raised: 4000, color: "#06b6d4", story: "Fully funded! Cleo had her procedure and is recovering beautifully. 🎉", urgent: false },
];

const PAYMENT_METHODS = [
  { id: "esewa",  label: "eSewa",  emoji: "🟢", color: "#16a34a" },
  { id: "khalti", label: "Khalti", emoji: "🟣", color: "#7c3aed" },
  { id: "card",   label: "Card",   emoji: "💳", color: "#2563eb" },
];

const AMOUNTS = [500, 1000, 2000, 5000];

const IMPACT = [
  { emoji: "🍖", amount: "₹200", desc: "Feeds a stray for 1 week" },
  { emoji: "💉", amount: "₹500", desc: "Covers basic vaccination" },
  { emoji: "🏥", amount: "₹2,000", desc: "Funds emergency vet visit" },
  { emoji: "🏠", amount: "₹5,000", desc: "Sponsors 1 month of shelter" },
];

function ProgressBar({ raised, goal, color }) {
  const pct = Math.min(100, Math.round((raised / goal) * 100));
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "6px" }}>
        <span style={{ fontWeight: 700, color }}>₹{raised.toLocaleString()} raised</span>
        <span style={{ color: "#94a3b8" }}>Goal: ₹{goal.toLocaleString()}</span>
      </div>
      <div style={{ height: "8px", background: "#f1f5f9", borderRadius: "50px", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: "50px", transition: "width 0.8s ease" }} />
      </div>
      <div style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "4px", textAlign: "right" }}>{pct}% funded</div>
    </div>
  );
}

export default function DonatePage() {
  const navigate = useNavigate();
  const [selectedAnimal, setSelectedAnimal] = useState(null); // null = general fund
  const [amount, setAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("esewa");
  const [donated, setDonated] = useState(false);
  const [donating, setDonating] = useState(false);
  const [error, setError] = useState("");

  const finalAmount = customAmount ? parseInt(customAmount) || 0 : amount;

  const handleDonate = async () => {
    setDonating(true);
    setError("");
    try {
      await api.createDonation({
        amount: finalAmount,
        paymentMethod,
        animalId: selectedAnimal?.id || null,
      });
      setDonated(true);
    } catch (e) {
      setDonated(false);
      setError(e.message || "Donation failed. Please login and try again.");
    } finally {
      setDonating(false);
    }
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
        .btn { padding: 12px 28px; border-radius: 50px; font-weight: 700; cursor: pointer; border: none; font-family: inherit; font-size: 0.95rem; transition: all 0.2s; }
        .btn-primary { background: #2563eb; color: white; }
        .btn-primary:hover:not(:disabled) { background: #1e40af; }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
        .footer { background: #0f172a; color: #94a3b8; padding: 60px 8% 30px; text-align: center; }
        @media (max-width: 900px) { .donate-layout { grid-template-columns: 1fr !important; } }
      `}</style>

      <nav className="navbar">
        <div className="brand" onClick={() => navigate("/")}>StrayHaven 🐾</div>
        <div className="nav-links" style={{ display: "flex" }}>
          {[["Home","/"],["Adopt","/adopt"],["Rescue","/rescue"],["Volunteer","/volunteer"],["Donate","/donate"]].map(([l,p]) => (
            <button key={l} className={p === "/donate" ? "nav-active" : ""} onClick={() => navigate(p)}>{l}</button>
          ))}
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #fff7ed 0%, #f8fafc 60%, #ffe4e6 100%)", padding: "60px 8% 50px", textAlign: "center" }}>
        <h1 style={{ fontSize: "3rem", fontWeight: 800, margin: "0 0 14px", lineHeight: 1.15 }}>
          Every Rupee <span style={{ color: "#f97316" }}>Saves a Life</span> 💸
        </h1>
        <p style={{ fontSize: "1.1rem", color: "#64748b", maxWidth: "560px", margin: "0 auto 36px", lineHeight: 1.7 }}>
          Sponsor a specific animal's treatment or support our general rescue fund. 100% goes directly to animal care.
        </p>
        {/* Impact row */}
        <div style={{ display: "flex", gap: "0", justifyContent: "center", background: "white", borderRadius: "16px", border: "1px solid #e2e8f0", overflow: "hidden", maxWidth: "700px", margin: "0 auto", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          {IMPACT.map((item, i) => (
            <div key={i} style={{ flex: 1, padding: "16px 12px", textAlign: "center", borderRight: i < 3 ? "1px solid #f1f5f9" : "none" }}>
              <div style={{ fontSize: "1.4rem" }}>{item.emoji}</div>
              <div style={{ fontSize: "0.88rem", fontWeight: 800, color: "#f97316", margin: "4px 0" }}>{item.amount}</div>
              <div style={{ fontSize: "0.7rem", color: "#94a3b8", lineHeight: 1.4 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "50px 8%", maxWidth: "1300px", margin: "0 auto" }}>
        <div className="donate-layout" style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "32px", alignItems: "start" }}>

          {/* ── LEFT: Animal Sponsorship Cards ── */}
          <div>
            <h2 style={{ fontSize: "1.3rem", fontWeight: 800, marginBottom: "20px" }}>🐾 Sponsor a Specific Animal</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "18px" }}>

              {/* General Fund Card */}
              <div
                onClick={() => setSelectedAnimal(null)}
                style={{
                  background: selectedAnimal === null ? "#eff6ff" : "white",
                  border: `2px solid ${selectedAnimal === null ? "#2563eb" : "#f1f5f9"}`,
                  borderRadius: "18px", padding: "20px", cursor: "pointer", transition: "0.25s"
                }}
              >
                <div style={{ fontSize: "2rem", marginBottom: "10px" }}>🌍</div>
                <div style={{ fontWeight: 800, fontSize: "1rem", marginBottom: "4px" }}>General Rescue Fund</div>
                <p style={{ fontSize: "0.8rem", color: "#64748b", lineHeight: 1.5, marginBottom: "12px" }}>
                  Your donation goes wherever it's needed most — food, medicine, shelter, and emergency rescues.
                </p>
                <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#2563eb" }}>
                  {selectedAnimal === null ? "✓ Selected" : "Click to select"}
                </div>
              </div>

              {ANIMALS.map(a => {
                const isFunded = a.raised >= a.goal;
                const isSelected = selectedAnimal?.id === a.id;
                return (
                  <div
                    key={a.id}
                    onClick={() => !isFunded && setSelectedAnimal(a)}
                    style={{
                      background: isSelected ? a.color + "10" : "white",
                      border: `2px solid ${isSelected ? a.color : "#f1f5f9"}`,
                      borderRadius: "18px", padding: "20px",
                      cursor: isFunded ? "default" : "pointer",
                      transition: "0.25s", opacity: isFunded ? 0.85 : 1,
                      position: "relative", overflow: "hidden"
                    }}
                  >
                    {a.urgent && !isFunded && (
                      <span style={{ position: "absolute", top: "12px", right: "12px", background: "#fee2e2", color: "#dc2626", fontSize: "0.65rem", fontWeight: 700, padding: "2px 8px", borderRadius: "50px", border: "1px solid #fca5a5" }}>URGENT</span>
                    )}
                    <div style={{ fontSize: "2rem", marginBottom: "8px" }}>{a.emoji}</div>
                    <div style={{ fontWeight: 800, fontSize: "1rem", marginBottom: "2px" }}>{a.name}</div>
                    <div style={{ fontSize: "0.78rem", color: a.color, fontWeight: 700, marginBottom: "8px" }}>{a.need}</div>
                    <p style={{ fontSize: "0.78rem", color: "#64748b", lineHeight: 1.5, marginBottom: "14px" }}>{a.story}</p>
                    <ProgressBar raised={a.raised} goal={a.goal} color={a.color} />
                    {!isFunded && (
                      <div style={{ marginTop: "10px", fontSize: "0.75rem", fontWeight: 700, color: isSelected ? a.color : "#94a3b8" }}>
                        {isSelected ? "✓ Selected" : "Click to sponsor"}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT: Donation Form ── */}
          <div>
            {donated ? (
              <div className="card" style={{ padding: "40px", textAlign: "center" }}>
                <div style={{ fontSize: "3.5rem", marginBottom: "14px" }}>💝</div>
                <h2 style={{ fontWeight: 800, fontSize: "1.5rem", marginBottom: "10px" }}>Thank You!</h2>
                <p style={{ color: "#64748b", lineHeight: 1.7, marginBottom: "12px" }}>
                  Your donation of <strong>₹{finalAmount.toLocaleString()}</strong> has been received.
                  {selectedAnimal ? ` It will go directly toward ${selectedAnimal.name}'s ${selectedAnimal.need}.` : " It will support our general rescue fund."}
                </p>
                <div style={{ background: "#eff6ff", borderRadius: "12px", padding: "14px", margin: "20px 0", border: "1px solid #bfdbfe" }}>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "#2563eb", fontWeight: 600 }}>🐾 We'll send you updates on how your donation helped!</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setDonated(false); setCustomAmount(""); }}>Donate Again</button>
              </div>
            ) : (
              <div className="card" style={{ padding: "28px", position: "sticky", top: "90px" }}>
                <h3 style={{ margin: "0 0 4px", fontWeight: 800 }}>
                  {selectedAnimal ? `Sponsor ${selectedAnimal.name}` : "General Fund"}
                </h3>
                <p style={{ color: "#64748b", fontSize: "0.82rem", marginBottom: "24px" }}>
                  {selectedAnimal ? selectedAnimal.need : "Support all rescues equally"}
                </p>

                {/* Amount buttons */}
                <p style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.07em", textTransform: "uppercase", color: "#94a3b8", marginBottom: "10px" }}>Choose Amount</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
                  {AMOUNTS.map(a => (
                    <button
                      key={a}
                      onClick={() => { setAmount(a); setCustomAmount(""); }}
                      style={{
                        padding: "12px", borderRadius: "12px", border: `2px solid ${amount === a && !customAmount ? "#2563eb" : "#e2e8f0"}`,
                        background: amount === a && !customAmount ? "#eff6ff" : "white",
                        color: amount === a && !customAmount ? "#2563eb" : "#64748b",
                        fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit", transition: "0.2s"
                      }}
                    >
                      ₹{a.toLocaleString()}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  placeholder="Or enter custom amount..."
                  value={customAmount}
                  onChange={e => setCustomAmount(e.target.value)}
                  style={{ width: "100%", padding: "12px 16px", border: `2px solid ${customAmount ? "#2563eb" : "#e2e8f0"}`, borderRadius: "12px", fontFamily: "inherit", fontSize: "0.9rem", outline: "none", marginBottom: "22px", transition: "0.2s" }}
                />

                {/* Payment method */}
                <p style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.07em", textTransform: "uppercase", color: "#94a3b8", marginBottom: "10px" }}>Payment Method</p>
                <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
                  {PAYMENT_METHODS.map(pm => (
                    <button
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      style={{
                        flex: 1, padding: "11px", borderRadius: "12px",
                        border: `2px solid ${paymentMethod === pm.id ? pm.color : "#e2e8f0"}`,
                        background: paymentMethod === pm.id ? pm.color + "12" : "white",
                        color: paymentMethod === pm.id ? pm.color : "#64748b",
                        fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit", transition: "0.2s"
                      }}
                    >
                      {pm.emoji} {pm.label}
                    </button>
                  ))}
                </div>

                {/* Summary */}
                <div style={{ background: "#f8fafc", borderRadius: "12px", padding: "14px 16px", marginBottom: "18px", border: "1px solid #f1f5f9" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "6px" }}>
                    <span style={{ color: "#64748b" }}>Donating to</span>
                    <span style={{ fontWeight: 700 }}>{selectedAnimal ? selectedAnimal.name : "General Fund"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "6px" }}>
                    <span style={{ color: "#64748b" }}>Payment via</span>
                    <span style={{ fontWeight: 700 }}>{PAYMENT_METHODS.find(p => p.id === paymentMethod)?.label}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1rem", borderTop: "1px solid #e2e8f0", paddingTop: "10px", marginTop: "6px" }}>
                    <span style={{ fontWeight: 700 }}>Total</span>
                    <span style={{ fontWeight: 800, color: "#2563eb", fontSize: "1.1rem" }}>₹{finalAmount.toLocaleString()}</span>
                  </div>
                </div>

                <button className="btn btn-primary" style={{ width: "100%", fontSize: "1rem" }} disabled={!finalAmount || donating} onClick={handleDonate}>
                  {donating ? "Processing..." : `Donate ₹${finalAmount.toLocaleString()} 💝`}
                </button>
                {error ? (
                  <p style={{ textAlign: "center", fontSize: "0.78rem", color: "#dc2626", marginTop: "10px", fontWeight: 700 }}>
                    {error}
                  </p>
                ) : null}
                <p style={{ textAlign: "center", fontSize: "0.72rem", color: "#94a3b8", marginTop: "10px" }}>
                  🔒 Secure payment · 100% goes to animal care
                </p>
              </div>
            )}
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