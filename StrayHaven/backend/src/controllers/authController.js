import bcrypt from "bcryptjs";
import { query } from "../db.js";
import { signToken } from "../services/authService.js";

export async function signup(req, res) {
  const { name, email, password, phone, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  const allowedRoles = ["user", "admin", "volunteer", "vet"];
  const finalRole = role && allowedRoles.includes(role) ? role : "user";

  const existing = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
  if (existing.length) return res.status(409).json({ message: "User already exists" });

  const passwordHash = await bcrypt.hash(password, 10);
  await query(
    "INSERT INTO users (full_name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)",
    [name, email, passwordHash, finalRole, phone || null],
  );
  const rows = await query(
    "SELECT id, full_name, email, role FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  const user = rows[0];
  return res.status(201).json({
    token: signToken(user),
    user: { id: user.id, name: user.full_name, email: user.email, role: user.role },
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

  const rows = await query(
    "SELECT id, full_name, email, role, password_hash FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  if (!rows.length) return res.status(401).json({ message: "Invalid credentials" });

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });

  return res.json({
    token: signToken(user),
    user: { id: user.id, name: user.full_name, email: user.email, role: user.role },
  });
}

export async function me(req, res) {
  const rows = await query(
    "SELECT id, full_name, email, role, phone, created_at FROM users WHERE id = ? LIMIT 1",
    [req.user.id],
  );
  if (!rows.length) return res.status(404).json({ message: "User not found" });
  return res.json(rows[0]);
}
