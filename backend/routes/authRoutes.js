import express from "express";
import { loginAdmin, requestPasswordReset, resetPassword } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

export default router;
