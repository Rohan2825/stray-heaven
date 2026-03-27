import { Router } from "express";
import { authMiddleware, requireRole } from "../services/authService.js";
import upload from "../middlewares/upload.js";
import {
  createAdoption,
  createAnimal,
  createDonation,
  createMedicalRecord,
  createRescue,
  createRescueLog,
  createVet,
  updateAdoptionStatus,
  updateRescueStatus,
  createShelter,
  createVolunteerTask,
  getAdoptions,
  getAnimals,
  getDonations,
  getMedicalRecords,
  getRescueLogs,
  getRescues,
  getShelters,
  getVets,
  getVolunteerTasks,
} from "../controllers/resourceController.js";

const router = Router();

router.get("/animals", getAnimals);
router.post(
  "/animals",
  authMiddleware,
  requireRole(["admin", "volunteer"]),
  upload.single("photo"),
  createAnimal,
);

router.get("/shelters", getShelters);
router.post("/shelters", authMiddleware, createShelter);

router.get("/rescues", getRescues);
router.post(
  "/rescues",
  authMiddleware,
  upload.single("photo"),
  createRescue,
);
router.get("/rescues/:id/logs", getRescueLogs);
router.post("/rescues/:id/logs", authMiddleware, createRescueLog);
router.patch(
  "/rescues/:id/report-status",
  authMiddleware,
  requireRole(["admin", "volunteer", "vet"]),
  updateRescueStatus,
);

router.get("/medical-records", getMedicalRecords);
router.post("/medical-records", authMiddleware, createMedicalRecord);

router.get("/adoptions", getAdoptions);
router.post("/adoptions", authMiddleware, createAdoption);
router.patch(
  "/adoptions/:id/status",
  authMiddleware,
  requireRole(["admin"]),
  updateAdoptionStatus,
);

router.get("/donations", getDonations);
router.post("/donations", authMiddleware, createDonation);

router.get("/volunteer-tasks", getVolunteerTasks);
router.post("/volunteer-tasks", authMiddleware, createVolunteerTask);

router.get("/vets", getVets);
router.post(
  "/vets",
  authMiddleware,
  requireRole(["admin"]),
  upload.single("photo"),
  createVet,
);

export default router;
