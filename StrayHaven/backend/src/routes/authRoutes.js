import { Router } from "express";
import { login, me, signup } from "../controllers/authController.js";
import { authMiddleware } from "../services/authService.js";

const router = Router();

router.post("/signup", signup);
router.post("/register", signup);
router.post("/login", login);
router.post("/signin", login);
router.get("/me", authMiddleware, me);

export default router;
