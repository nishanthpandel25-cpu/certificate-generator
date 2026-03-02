import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import {
  generateCertificates,
  getCertificateById,
  getCertificates,
  sendCertificateEmail,
} from "../controllers/certificateController.js";

const router = express.Router();

router.post("/generate", authMiddleware, upload.single("file"), generateCertificates);
router.post("/send-email", authMiddleware, sendCertificateEmail);
router.get("/", authMiddleware, getCertificates);
router.get("/:certificateId", getCertificateById);

export default router;
