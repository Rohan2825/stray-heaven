import express from "express";
import { query } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const rows = await query("SELECT * FROM shelters");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching shelters" });
  }
});

export default router;