import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { label: "Home",      path: "/" },
    { label: "Adopt",     path: "/adopt" },
    { label: "Rescue",    path: "/rescue" },
    { label: "Volunteer", path: "/volunteer" },
    { label: "Donate",    path: "/donate" },
    { label: "Vet Directory", path: "/vet-directory" },
    { label: "Blog",      path: "/blog" },
    { label: "About",     path: "/about" },
  ];

  return (
    <>
      <style>{`
        .navbar {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(14px);
          position: sticky;
          top: 0;
          z-index: 1000;
          border-bottom: 1px solid #dbeafe;
          box-shadow: 0 8px 30px rgba(15, 23, 42, 0.06);
        }
        .navbar-inner {
          width: min(1200px, calc(100% - 32px));
          margin: 0 auto;
          min-height: 76px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
        }
        .navbar-brand {
          font-size: 1.45rem;
          font-weight: 800;
          color: #1d4ed8;
          letter-spacing: -0.6px;
          cursor: pointer;
          text-decoration: none;
          white-space: nowrap;
        }
        .navbar-links {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .navbar-toggle {
          display: none;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          border-radius: 10px;
          padding: 6px 10px;
          font-size: 1.1rem;
          cursor: pointer;
        }
        .navbar-links a {
          padding: 8px 14px;
          border-radius: 10px;
          text-decoration: none;
          font-weight: 600;
          font-size: 0.9rem;
          color: #0f172a;
          transition: color 0.2s, background 0.2s, transform 0.2s;
        }
        .navbar-links a:hover {
          color: #2563eb;
          background: #eff6ff;
          transform: translateY(-1px);
        }
        .navbar-links a.active {
          color: #1d4ed8;
          background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%);
          font-weight: 700;
        }
        .navbar-login {
          margin-left: 8px;
          padding: 9px 20px;
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          color: white !important;
          border-radius: 50px;
          font-weight: 700 !important;
          box-shadow: 0 10px 20px rgba(37, 99, 235, 0.22);
        }
        .navbar-login:hover {
          background: linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%) !important;
          color: white !important;
          transform: translateY(-1px);
        }
        @media (max-width: 768px) {
          .navbar-inner {
            width: min(1200px, calc(100% - 20px));
            min-height: 68px;
          }
          .navbar-toggle { display: inline-flex; }
          .navbar-links {
            position: absolute;
            top: calc(100% + 8px);
            right: 10px;
            left: 10px;
            background: #ffffff;
            border: 1px solid #dbeafe;
            border-radius: 14px;
            box-shadow: 0 18px 40px rgba(2, 6, 23, 0.12);
            flex-direction: column;
            align-items: stretch;
            gap: 4px;
            padding: 10px;
            display: none;
          }
          .navbar-links.open { display: flex; }
          .navbar-links a { padding: 10px; font-size: 0.9rem; }
          .navbar-login { margin-left: 0; text-align: center; }
        }
      `}</style>

      <nav className="navbar">
        <div className="navbar-inner">
          <div className="navbar-brand" onClick={() => navigate("/")}>
            StrayHaven 🐾
          </div>
          <button className="navbar-toggle" onClick={() => setIsOpen((prev) => !prev)} aria-label="Toggle navigation">
            {isOpen ? "✕" : "☰"}
          </button>
          <div className={`navbar-links ${isOpen ? "open" : ""}`}>
            {links.map(({ label, path }) => (
              <a
                key={path}
                href={path}
                className={location.pathname === path ? "active" : ""}
                onClick={(e) => { e.preventDefault(); setIsOpen(false); navigate(path); }}
              >
                {label}
              </a>
            ))}
            {isAuthenticated ? (
              <a
                href="/"
                className="navbar-login"
                onClick={(e) => {
                  e.preventDefault();
                  logout();
                  setIsOpen(false);
                  navigate("/");
                }}
              >
                Logout
              </a>
            ) : (
              <a
                href="/login"
                className="navbar-login"
                onClick={(e) => { e.preventDefault(); setIsOpen(false); navigate("/login"); }}
              >
                Login
              </a>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}