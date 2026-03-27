import { healthcheck, query } from "../db.js";

export async function health(_req, res) {
  try {
    await healthcheck();
    res.json({ ok: true, db: "connected" });
  } catch {
    res.status(500).json({ ok: false, db: "disconnected" });
  }
}

export async function getAnimals(_req, res) {
  const { city, species, rescue_status, q } = _req.query || {};

  const where = [];
  const params = [];

  if (species && species !== "all") {
    where.push("a.species = ?");
    params.push(species);
  }
  if (rescue_status && rescue_status !== "all") {
    where.push("a.rescue_status = ?");
    params.push(rescue_status);
  }
  if (city && city !== "all") {
    where.push("s.city = ?");
    params.push(city);
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim()}%`;
    where.push("(a.name LIKE ? OR a.color LIKE ? OR a.condition_status LIKE ?)");
    params.push(like, like, like);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await query(
    `SELECT
      a.*,
      s.city,
      s.address
     FROM animals a
     LEFT JOIN shelters s ON a.shelter_id = s.id
     ${whereSql}
     ORDER BY a.created_at DESC`,
    params,
  );
  res.json(rows);
}

export async function createAnimal(req, res) {
  const { name, species, sex, approx_age_months, color, condition_status, rescue_status, shelter_id } = req.body;
  const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const result = await query(
    `INSERT INTO animals
    (name, species, sex, approx_age_months, color, condition_status, rescue_status, shelter_id, photo_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name || null,
      species || "other",
      sex || "unknown",
      approx_age_months || null,
      color || null,
      condition_status || null,
      rescue_status || "reported",
      shelter_id || null,
      photoUrl,
    ],
  );
  res.status(201).json({ id: result.insertId });
}

export async function getShelters(_req, res) {
  const rows = await query("SELECT * FROM shelters ORDER BY created_at DESC");
  res.json(rows);
}

export async function createShelter(req, res) {
  const { name, shelter_type, address, city, phone, latitude, longitude } = req.body;
  if (!name || !address) return res.status(400).json({ message: "Name and address are required" });
  const result = await query(
    "INSERT INTO shelters (name, shelter_type, address, city, phone, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [name, shelter_type || "shelter", address, city || null, phone || null, latitude || null, longitude || null],
  );
  res.status(201).json({ id: result.insertId });
}

export async function getRescues(_req, res) {
  const rows = await query(
    `SELECT
      rr.*,
      u.full_name AS reporter_name,
      a.name AS animal_name,
      a.species AS animal_species,
      a.photo_url AS animal_photo_url
     FROM rescue_reports rr
     LEFT JOIN users u ON rr.reporter_id = u.id
     LEFT JOIN animals a ON rr.animal_id = a.id
     ORDER BY rr.created_at DESC`,
  );
  res.json(rows);
}

export async function createRescue(req, res) {
  const { animal_id, urgency, description, location, location_text, latitude, longitude } = req.body;
  const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const result = await query(
    `INSERT INTO rescue_reports
    (reporter_id, animal_id, urgency, description, location_text, latitude, longitude, photo_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      animal_id || null,
      urgency || "medium",
      description || null,
      location || location_text || null,
      latitude || null,
      longitude || null,
      photoUrl,
    ],
  );
  await query(
    "INSERT INTO rescue_logs (rescue_report_id, actor_user_id, action, note) VALUES (?, ?, ?, ?)",
    [result.insertId, req.user.id, "report_created", "Rescue report submitted"],
  );
  res.status(201).json({ id: result.insertId });
}

export async function getRescueLogs(req, res) {
  const rows = await query(
    "SELECT * FROM rescue_logs WHERE rescue_report_id = ? ORDER BY created_at DESC",
    [req.params.id],
  );
  res.json(rows);
}

export async function createRescueLog(req, res) {
  const { action, note } = req.body;
  if (!action) return res.status(400).json({ message: "Action is required" });
  const result = await query(
    "INSERT INTO rescue_logs (rescue_report_id, actor_user_id, action, note) VALUES (?, ?, ?, ?)",
    [req.params.id, req.user.id, action, note || null],
  );
  res.status(201).json({ id: result.insertId });
}

export async function getMedicalRecords(_req, res) {
  const rows = await query("SELECT * FROM medical_records ORDER BY created_at DESC");
  res.json(rows);
}

export async function createMedicalRecord(req, res) {
  const { animal_id, diagnosis, treatment, medications, visit_date, next_followup_date } = req.body;
  if (!animal_id) return res.status(400).json({ message: "animal_id is required" });
  const result = await query(
    `INSERT INTO medical_records
    (animal_id, vet_user_id, diagnosis, treatment, medications, visit_date, next_followup_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [animal_id, req.user.id, diagnosis || null, treatment || null, medications || null, visit_date || null, next_followup_date || null],
  );
  res.status(201).json({ id: result.insertId });
}

export async function getAdoptions(_req, res) {
  const rows = await query(
    `SELECT
      ad.*,
      u.full_name AS adopter_name,
      an.name AS animal_name,
      an.species AS animal_species,
      an.photo_url AS animal_photo_url,
      s.city AS animal_city
     FROM adoptions ad
     JOIN users u ON ad.user_id = u.id
     JOIN animals an ON ad.animal_id = an.id
     LEFT JOIN shelters s ON an.shelter_id = s.id
     ORDER BY ad.created_at DESC`,
  );
  res.json(rows);
}

export async function createAdoption(req, res) {
  const { animalId, animal_id, message } = req.body;
  const finalAnimalId = animalId || animal_id;
  if (!finalAnimalId) return res.status(400).json({ message: "animalId (or animal_id) is required" });
  const result = await query(
    "INSERT INTO adoptions (user_id, animal_id, message) VALUES (?, ?, ?)",
    [req.user.id, finalAnimalId, message || null],
  );
  res.status(201).json({ id: result.insertId });
}

export async function getDonations(_req, res) {
  const rows = await query("SELECT * FROM donations ORDER BY created_at DESC");
  res.json(rows);
}

export async function createDonation(req, res) {
  const { amount, paymentMethod, payment_method, animalId, animal_id, referenceCode, reference_code } = req.body;
  if (!amount || Number(amount) <= 0) {
    return res.status(400).json({ message: "A valid donation amount is required" });
  }
  const result = await query(
    "INSERT INTO donations (user_id, animal_id, amount, payment_method, reference_code) VALUES (?, ?, ?, ?, ?)",
    [
      req.user.id,
      animalId || animal_id || null,
      Number(amount),
      paymentMethod || payment_method || "unknown",
      referenceCode || reference_code || null,
    ],
  );
  res.status(201).json({ id: result.insertId });
}

export async function getVolunteerTasks(_req, res) {
  const rows = await query("SELECT * FROM volunteer_tasks ORDER BY created_at DESC");
  res.json(rows);
}

export async function createVolunteerTask(req, res) {
  const { title, description, location_text } = req.body;
  if (!title) return res.status(400).json({ message: "Task title is required" });
  const result = await query(
    "INSERT INTO volunteer_tasks (title, description, location_text) VALUES (?, ?, ?)",
    [title, description || null, location_text || null],
  );
  res.status(201).json({ id: result.insertId });
}

export async function updateRescueStatus(req, res) {
  const { report_status, note } = req.body || {};
  const allowed = ["new", "dispatched", "rescued", "closed"];
  if (!report_status || !allowed.includes(report_status)) {
    return res.status(400).json({ message: "Invalid report_status" });
  }

  await query("UPDATE rescue_reports SET report_status = ? WHERE id = ?", [
    report_status,
    req.params.id,
  ]);

  await query(
    "INSERT INTO rescue_logs (rescue_report_id, actor_user_id, action, note) VALUES (?, ?, ?, ?)",
    [req.params.id, req.user.id, "report_status_updated", note || null],
  );

  res.json({ ok: true });
}

export async function updateAdoptionStatus(req, res) {
  const { status, note } = req.body || {};
  const allowed = ["pending", "approved", "rejected"];
  if (!status || !allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  await query("UPDATE adoptions SET status = ? WHERE id = ?", [status, req.params.id]);

  // Adoption log is not modeled in schema; `note` is stored as a rescue_log-like pattern for now.
  // (If you want full adoption logging, add an `adoption_logs` table.)
  if (note) {
    await query("UPDATE adoptions SET message = CONCAT(message, ?) WHERE id = ?", [
      `\nAdmin note: ${note}`,
      req.params.id,
    ]);
  }

  res.json({ ok: true });
}

export async function getVets(req, res) {
  const { city, q } = req.query || {};

  const where = [];
  const params = [];

  if (city && city !== "all") {
    where.push("city = ?");
    params.push(city);
  }

  if (q && String(q).trim()) {
    const like = `%${String(q).trim()}%`;
    where.push("(name LIKE ? OR address LIKE ? OR phone LIKE ?)");
    params.push(like, like, like);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await query(`SELECT * FROM vets ${whereSql} ORDER BY created_at DESC`, params);
  res.json(rows);
}

export async function createVet(req, res) {
  const { name, vet_type, address, city, phone, latitude, longitude } = req.body || {};
  if (!name || !address) return res.status(400).json({ message: "Name and address are required" });

  const result = await query(
    `INSERT INTO vets
      (name, vet_type, address, city, phone, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      vet_type || "vet_clinic",
      address,
      city || null,
      phone || null,
      latitude || null,
      longitude || null,
    ],
  );

  res.status(201).json({ id: result.insertId });
}
