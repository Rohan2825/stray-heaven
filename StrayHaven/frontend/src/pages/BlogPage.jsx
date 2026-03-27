import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const POSTS = [
  {
    id: 1, category: "rescue", tag: "Rescue Story",
    title: "How Bruno Was Saved in Under 20 Minutes",
    excerpt: "A resident's quick report through StrayHaven led to a same-day rescue of an injured street dog near Thamel. This is his story.",
    author: "Priya Sharma", date: "Mar 18, 2026", readTime: "4 min read",
    emoji: "🐕", color: "#f97316", featured: true,
  },
  {
    id: 2, category: "guide", tag: "First Aid Guide",
    title: "What To Do When You Find an Injured Stray",
    excerpt: "A step-by-step guide on approaching, assessing, and staying safe with an injured animal while waiting for rescue.",
    author: "Dr. Sunita Rai", date: "Mar 14, 2026", readTime: "6 min read",
    emoji: "🏥", color: "#2563eb", featured: false,
  },
  {
    id: 3, category: "adoption", tag: "Adoption Story",
    title: "Luna Found Her Forever Home After 3 Months",
    excerpt: "After surviving a construction site and two surgeries, Luna the tabby cat was finally adopted by a family in Lalitpur.",
    author: "StrayHaven Team", date: "Mar 10, 2026", readTime: "3 min read",
    emoji: "🐈", color: "#8b5cf6", featured: false,
  },
  {
    id: 4, category: "guide", tag: "Volunteer Guide",
    title: "Your First Rescue Task: What to Expect",
    excerpt: "New to volunteering? Here's a practical walkthrough of what happens from the moment you accept a rescue task to completion.",
    author: "Bikash Thapa", date: "Mar 7, 2026", readTime: "5 min read",
    emoji: "🙌", color: "#10b981", featured: false,
  },
  {
    id: 5, category: "news", tag: "Community News",
    title: "StrayHaven Reaches 100 Successful Rescues",
    excerpt: "We hit a major milestone this week — 100 animals rescued, treated, and either rehomed or returned to the wild since our launch.",
    author: "StrayHaven Team", date: "Mar 3, 2026", readTime: "2 min read",
    emoji: "🎉", color: "#ec4899", featured: false,
  },
  {
    id: 6, category: "rescue", tag: "Rescue Story",
    title: "The Puppy Found in a Storm Drain",
    excerpt: "Three newborn pups were spotted in a blocked drain during monsoon rains. Volunteers responded within 8 minutes.",
    author: "Anita KC", date: "Feb 28, 2026", readTime: "4 min read",
    emoji: "🌧️", color: "#06b6d4", featured: false,
  },
];

const CATEGORIES = ["all", "rescue", "adoption", "guide", "news"];

export default function BlogPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [openPost, setOpenPost] = useState(null);

  const featured = POSTS.find(p => p.featured);
  const rest = POSTS.filter(p => !p.featured && (filter === "all" || p.category === filter));

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Plus Jakarta Sans', sans-serif", color: "#0f172a" }}>
      <style>{`
        * { box-sizing: border-box; }
        .navbar { background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); display: flex; justify-content: space-between; align-items: center; padding: 1rem 8%; position: sticky; top: 0; z-index: 1000; border-bottom: 1px solid #e2e8f0; }
        .brand { font-size: 1.6rem; font-weight: 800; color: #2563eb; letter-spacing: -1px; cursor: pointer; }
        .nav-links button { background: none; border: none; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 0.95rem; color: #0f172a; padding: 6px 14px; border-radius: 8px; transition: color 0.2s; }
        .nav-links button:hover, .nav-active { color: #2563eb !important; }
        .post-card { background: white; border-radius: 20px; border: 1px solid #f1f5f9; overflow: hidden; cursor: pointer; transition: 0.25s; }
        .post-card:hover { box-shadow: 0 12px 32px rgba(0,0,0,0.09); transform: translateY(-5px); }
        .pill { padding: 7px 16px; border-radius: 50px; border: 1.5px solid #e2e8f0; background: white; font-family: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: 0.2s; color: #64748b; }
        .pill:hover { border-color: #2563eb; color: #2563eb; }
        .pill.active { background: #2563eb; color: white; border-color: #2563eb; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.6); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-box { background: white; border-radius: 24px; width: 100%; max-width: 600px; max-height: 85vh; overflow-y: auto; padding: 36px; position: relative; }
        .footer { background: #0f172a; color: #94a3b8; padding: 60px 8% 30px; text-align: center; }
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
      <div style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8fafc 60%, #eff6ff 100%)", padding: "60px 8% 50px" }}>
        <h1 style={{ fontSize: "3rem", fontWeight: 800, margin: "0 0 10px" }}>StrayHaven <span style={{ color: "#2563eb" }}>Stories</span> 📖</h1>
        <p style={{ fontSize: "1.05rem", color: "#64748b", maxWidth: "520px", lineHeight: 1.7, margin: "0 0 28px" }}>
          Rescue stories, adoption updates, first-aid guides, and community news from the field.
        </p>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {CATEGORIES.map(c => (
            <button key={c} className={`pill ${filter === c ? "active" : ""}`} onClick={() => setFilter(c)}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: "50px 8%", maxWidth: "1200px", margin: "0 auto" }}>

        {/* Featured Post */}
        {filter === "all" && featured && (
          <div
            className="post-card"
            onClick={() => setOpenPost(featured)}
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginBottom: "40px", minHeight: "240px" }}
          >
            <div style={{ background: `linear-gradient(135deg, ${featured.color}20, ${featured.color}40)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "6rem", padding: "40px" }}>
              {featured.emoji}
            </div>
            <div style={{ padding: "36px" }}>
              <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
                <span style={{ background: featured.color + "20", color: featured.color, fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: "50px", border: `1px solid ${featured.color}40` }}>{featured.tag}</span>
                <span style={{ background: "#fef9c3", color: "#713f12", fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: "50px", border: "1px solid #fde047" }}>⭐ Featured</span>
              </div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, margin: "0 0 12px", lineHeight: 1.3 }}>{featured.title}</h2>
              <p style={{ color: "#64748b", fontSize: "0.88rem", lineHeight: 1.6, marginBottom: "20px" }}>{featured.excerpt}</p>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>
                <strong style={{ color: "#475569" }}>{featured.author}</strong> · {featured.date} · {featured.readTime}
              </div>
            </div>
          </div>
        )}

        {/* Posts Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "22px" }}>
          {rest.map(post => (
            <div key={post.id} className="post-card" onClick={() => setOpenPost(post)}>
              <div style={{ height: "130px", background: `linear-gradient(135deg, ${post.color}15, ${post.color}30)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3.5rem" }}>
                {post.emoji}
              </div>
              <div style={{ padding: "22px" }}>
                <span style={{ background: post.color + "18", color: post.color, fontSize: "0.68rem", fontWeight: 700, padding: "3px 10px", borderRadius: "50px", border: `1px solid ${post.color}30` }}>
                  {post.tag}
                </span>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, margin: "10px 0 8px", lineHeight: 1.4 }}>{post.title}</h3>
                <p style={{ color: "#64748b", fontSize: "0.8rem", lineHeight: 1.55, marginBottom: "14px" }}>{post.excerpt}</p>
                <div style={{ fontSize: "0.72rem", color: "#94a3b8", borderTop: "1px solid #f1f5f9", paddingTop: "12px" }}>
                  <strong style={{ color: "#64748b" }}>{post.author}</strong> · {post.date} · {post.readTime}
                </div>
              </div>
            </div>
          ))}
        </div>

        {rest.length === 0 && filter !== "all" && (
          <div style={{ textAlign: "center", padding: "60px", color: "#94a3b8" }}>
            <div style={{ fontSize: "3rem", marginBottom: "12px" }}>📭</div>
            <p style={{ fontWeight: 600 }}>No posts in this category yet.</p>
          </div>
        )}
      </div>

      {/* Post Modal */}
      {openPost && (
        <div className="modal-overlay" onClick={() => setOpenPost(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <button onClick={() => setOpenPost(null)} style={{ position: "absolute", top: 14, right: 14, background: "#f1f5f9", border: "none", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontWeight: 700 }}>✕</button>
            <span style={{ background: openPost.color + "20", color: openPost.color, fontSize: "0.72rem", fontWeight: 700, padding: "4px 12px", borderRadius: "50px", border: `1px solid ${openPost.color}30` }}>{openPost.tag}</span>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800, margin: "14px 0 8px", lineHeight: 1.3 }}>{openPost.title}</h2>
            <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginBottom: "22px" }}>
              By <strong style={{ color: "#475569" }}>{openPost.author}</strong> · {openPost.date} · {openPost.readTime}
            </div>
            <div style={{ fontSize: "4rem", textAlign: "center", margin: "20px 0", background: `${openPost.color}15`, borderRadius: "14px", padding: "24px" }}>{openPost.emoji}</div>
            <p style={{ color: "#475569", lineHeight: 1.8, fontSize: "0.95rem", marginBottom: "16px" }}>{openPost.excerpt}</p>
            <p style={{ color: "#64748b", lineHeight: 1.8, fontSize: "0.9rem" }}>
              This is a preview of the full article. In the complete version you'll find detailed accounts, photos from the field, and follow-up updates on the animal's recovery and adoption status. Full content would be stored in a CMS or markdown files in your <code>/blog</code> data folder.
            </p>
          </div>
        </div>
      )}

      <footer className="footer">
        <h2 style={{ color: "white", marginBottom: "10px" }}>StrayHaven</h2>
        <p>A global network for street animal welfare and emergency response.</p>
        <div style={{ marginTop: "30px", paddingTop: "20px", borderTop: "1px solid #1e293b", fontSize: "0.85rem" }}>© 2026 StrayHaven | Kathmandu, Nepal</div>
      </footer>
    </div>
  );
}