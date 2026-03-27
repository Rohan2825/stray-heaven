import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const STATS = [
  { num: "127+", label: "Animals Rescued" },
  { num: "84",   label: "Adopted This Year" },
  { num: "200+", label: "Volunteers" },
];

const RECENT_RESCUES = [
  { emoji: "🐕", name: "Bruno", action: "Just adopted", time: "2m ago", color: "#f59e0b" },
  { emoji: "🐈", name: "Luna",  action: "Rescue dispatched", time: "8m ago", color: "#8b5cf6" },
  { emoji: "🐕", name: "Rocky", action: "Treatment funded", time: "15m ago", color: "#f97316" },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, signup } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("login"); // login | signup
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      if (activeTab === "login") {
        await login({ email, password });
      } else {
        await signup({ name, email, password });
      }
      const from = location.state?.from || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#f8fafc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        /* ── Left Panel ── */
        .login-left {
          width: 52%;
          background: linear-gradient(160deg, #0f172a 0%, #1e3a5f 50%, #1e40af 100%);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px 52px;
          position: relative;
          overflow: hidden;
        }

        /* Decorative background circles */
        .login-left::before {
          content: '';
          position: absolute;
          width: 500px; height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%);
          top: -120px; right: -120px;
          pointer-events: none;
        }

        .login-left::after {
          content: '';
          position: absolute;
          width: 350px; height: 350px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%);
          bottom: -80px; left: -60px;
          pointer-events: none;
        }

        .left-brand {
          font-size: 1.7rem;
          font-weight: 800;
          color: white;
          letter-spacing: -1px;
          cursor: pointer;
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
        }

        .left-content {
          position: relative;
          z-index: 1;
        }

        .left-tagline {
          font-size: 2.8rem;
          font-weight: 800;
          color: white;
          line-height: 1.15;
          margin-bottom: 20px;
          letter-spacing: -1px;
        }

        .left-tagline span {
          color: #60a5fa;
        }

        .left-desc {
          font-size: 1rem;
          color: rgba(255,255,255,0.65);
          line-height: 1.7;
          max-width: 360px;
          margin-bottom: 36px;
        }

        /* Stats row */
        .left-stats {
          display: flex;
          gap: 0;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 36px;
          backdrop-filter: blur(8px);
        }

        .left-stat {
          flex: 1;
          padding: 18px 16px;
          text-align: center;
          border-right: 1px solid rgba(255,255,255,0.1);
        }

        .left-stat:last-child { border-right: none; }

        .left-stat .num {
          font-size: 1.5rem;
          font-weight: 800;
          color: #60a5fa;
          display: block;
          margin-bottom: 3px;
        }

        .left-stat .label {
          font-size: 0.7rem;
          color: rgba(255,255,255,0.5);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        /* Live feed */
        .live-feed {
          position: relative;
          z-index: 1;
        }

        .live-feed-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .live-dot {
          width: 8px; height: 8px;
          background: #10b981;
          border-radius: 50%;
          animation: livePulse 1.5s ease-in-out infinite;
        }

        @keyframes livePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }

        .live-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: rgba(255,255,255,0.5);
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .feed-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          margin-bottom: 8px;
          backdrop-filter: blur(4px);
          animation: feedSlideIn 0.4s ease both;
        }

        @keyframes feedSlideIn {
          from { opacity: 0; transform: translateX(-12px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .feed-avatar {
          width: 36px; height: 36px;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.1rem;
          flex-shrink: 0;
        }

        .feed-name { font-size: 0.85rem; font-weight: 700; color: white; }
        .feed-action { font-size: 0.75rem; color: rgba(255,255,255,0.5); }
        .feed-time { font-size: 0.7rem; color: rgba(255,255,255,0.35); margin-left: auto; white-space: nowrap; }

        /* ── Right Panel ── */
        .login-right {
          width: 48%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 52px;
          background: white;
        }

        .login-form-wrapper {
          width: 100%;
          max-width: 400px;
        }

        /* Tabs */
        .auth-tabs {
          display: flex;
          background: #f1f5f9;
          border-radius: 14px;
          padding: 4px;
          margin-bottom: 36px;
          gap: 4px;
        }

        .auth-tab {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 10px;
          font-family: inherit;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          background: transparent;
          color: #94a3b8;
        }

        .auth-tab.active {
          background: white;
          color: #0f172a;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }

        .form-heading {
          font-size: 1.6rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 6px;
          letter-spacing: -0.5px;
        }

        .form-subheading {
          font-size: 0.9rem;
          color: #64748b;
          margin-bottom: 32px;
          line-height: 1.5;
        }

        /* Input group */
        .input-group {
          margin-bottom: 18px;
        }

        .input-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 700;
          color: #475569;
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .input-wrapper {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
          display: flex;
          align-items: center;
        }

        .form-input {
          width: 100%;
          padding: 13px 44px;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          font-family: inherit;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.2s;
          background: #fcfdfe;
          color: #0f172a;
        }

        .form-input:focus {
          border-color: #2563eb;
          background: white;
          box-shadow: 0 0 0 3px rgba(37,99,235,0.08);
        }

        .form-input::placeholder { color: #cbd5e1; }

        .password-toggle {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #94a3b8;
          padding: 0;
          display: flex;
          align-items: center;
          transition: color 0.2s;
        }

        .password-toggle:hover { color: #475569; }

        /* Row util */
        .form-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .remember-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.83rem;
          color: #64748b;
          cursor: pointer;
          font-weight: 600;
        }

        .remember-label input[type="checkbox"] {
          width: 16px; height: 16px;
          accent-color: #2563eb;
          cursor: pointer;
        }

        .forgot-link {
          font-size: 0.83rem;
          font-weight: 700;
          color: #2563eb;
          text-decoration: none;
          transition: color 0.2s;
        }

        .forgot-link:hover { color: #1e40af; text-decoration: underline; }

        /* Submit button */
        .submit-btn {
          width: 100%;
          padding: 14px;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 14px;
          font-family: inherit;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 20px;
        }

        .submit-btn:hover:not(:disabled) {
          background: #1e40af;
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(37,99,235,0.3);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        /* Divider */
        .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }

        .divider-text {
          font-size: 0.75rem;
          color: #94a3b8;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        /* Google button */
        .google-btn {
          width: 100%;
          padding: 12px;
          background: white;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          font-family: inherit;
          font-size: 0.9rem;
          font-weight: 700;
          color: #0f172a;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.2s;
          margin-bottom: 28px;
        }

        .google-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          transform: translateY(-1px);
        }

        .switch-auth {
          text-align: center;
          font-size: 0.85rem;
          color: #64748b;
        }

        .switch-auth a {
          color: #2563eb;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
        }

        .switch-auth a:hover { text-decoration: underline; }

        /* Back to home */
        .back-home {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.82rem;
          font-weight: 600;
          color: #94a3b8;
          cursor: pointer;
          transition: color 0.2s;
          background: none;
          border: none;
          font-family: inherit;
          padding: 0;
          margin-top: 24px;
        }

        .back-home:hover { color: #2563eb; }

        /* Loading spinner */
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        /* Page load animation */
        .login-right { animation: fadeIn 0.4s ease; }
        .login-left .left-content { animation: fadeIn 0.4s ease 0.1s both; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        /* Responsive */
        @media (max-width: 900px) {
          .login-left { display: none; }
          .login-right { width: 100%; padding: 40px 24px; }
        }
      `}</style>

      {/* ── LEFT PANEL ── */}
      <div className="login-left">
        {/* Brand */}
        <div className="left-brand" onClick={() => navigate("/")}>
          StrayHaven 🐾
        </div>

        {/* Main content */}
        <div className="left-content">
          <h1 className="left-tagline">
            Every stray deserves<br />
            <span>a second chance.</span>
          </h1>
          <p className="left-desc">
            Join Nepal's largest stray animal rescue network. Report emergencies,
            adopt animals, volunteer for rescues, and make a real difference.
          </p>

          {/* Stats */}
          <div className="left-stats">
            {STATS.map(({ num, label }) => (
              <div key={label} className="left-stat">
                <span className="num">{num}</span>
                <span className="label">{label}</span>
              </div>
            ))}
          </div>

          {/* Live feed */}
          <div className="live-feed">
            <div className="live-feed-header">
              <div className="live-dot" />
              <span className="live-label">Live Activity</span>
            </div>
            {RECENT_RESCUES.map((item, i) => (
              <div key={i} className="feed-item" style={{ animationDelay: `${i * 0.12}s` }}>
                <div className="feed-avatar" style={{ background: item.color + "25" }}>
                  {item.emoji}
                </div>
                <div>
                  <div className="feed-name">{item.name}</div>
                  <div className="feed-action">{item.action}</div>
                </div>
                <div className="feed-time">{item.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="login-right">
        <div className="login-form-wrapper">

          {/* Tab switcher */}
          <div className="auth-tabs">
            <button className={`auth-tab ${activeTab === "login" ? "active" : ""}`} onClick={() => setActiveTab("login")}>
              Sign In
            </button>
            <button className={`auth-tab ${activeTab === "signup" ? "active" : ""}`} onClick={() => setActiveTab("signup")}>
              Create Account
            </button>
          </div>

          {/* Heading */}
          {activeTab === "login" ? (
            <>
              <h2 className="form-heading">Welcome back 👋</h2>
              <p className="form-subheading">Sign in to manage rescues, track adoptions, and help strays.</p>
            </>
          ) : (
            <>
              <h2 className="form-heading">Join StrayHaven 🐾</h2>
              <p className="form-subheading">Create your account and start making a difference today.</p>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>

            {/* Name field — signup only */}
            {activeTab === "signup" && (
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                    </svg>
                  </span>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingRight: "16px" }}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <div className="input-wrapper">
                <span className="input-icon"><Mail size={16} /></span>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingRight: "16px" }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="input-group">
              <label className="input-label">Password</label>
              <div className="input-wrapper">
                <span className="input-icon"><Lock size={16} /></span>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember / Forgot */}
            {activeTab === "login" && (
              <div className="form-row">
                <label className="remember-label">
                  <input type="checkbox" />
                  Remember me for 30 days
                </label>
                <a href="#" className="forgot-link" onClick={(e) => e.preventDefault()}>
                  Forgot password?
                </a>
              </div>
            )}

            {/* Submit */}
            {error && (
              <p style={{ color: "#dc2626", fontSize: "0.84rem", marginBottom: "12px" }}>{error}</p>
            )}
            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? (
                <><div className="spinner" /> {activeTab === "login" ? "Signing in..." : "Creating account..."}</>
              ) : (
                <>{activeTab === "login" ? "Sign In" : "Create Account"} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="divider">
            <div className="divider-line" />
            <span className="divider-text">or continue with</span>
            <div className="divider-line" />
          </div>

          {/* Google */}
          <button className="google-btn">
            <img src="https://www.svgrepo.com/show/355037/google.svg" width="18" height="18" alt="Google" />
            Continue with Google
          </button>

          {/* Switch tab */}
          <div className="switch-auth">
            {activeTab === "login" ? (
              <>Don't have an account?{" "}
                <a onClick={() => navigate("/register")}>Sign up free</a>
              </>
            ) : (
              <>Already have an account?{" "}
                <a onClick={() => setActiveTab("login")}>Sign in</a>
              </>
            )}
          </div>

          {/* Back to home */}
          <div style={{ textAlign: "center" }}>
            <button className="back-home" onClick={() => navigate("/")}>
              ← Back to StrayHaven
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}