import express from "express";
import { query } from "../db.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { animalId, message } = req.body;

  try {
    await query(
      "INSERT INTO adoptions (animal_id, message) VALUES (?, ?)",
      [animalId, message]
    );

    res.json({ message: "Adoption request sent" });
  } catch (err) {
    res.status(500).json({ message: "Error creating adoption" });
  }
});

export default router;