import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// backend/src/middlewares/upload.js -> backend/uploads
const uploadDir = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

function isImage(file) {
  return /^image\/(png|jpe?g|gif|webp)$/i.test(file.mimetype);
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "");
    const safeExt = ext || `.${String(file.mimetype || "").split("/").pop() || "img"}`;
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `strayhaven-${unique}${safeExt}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (!isImage(file)) return cb(new Error("Only image uploads are allowed"), false);
    return cb(null, true);
  },
  limits: { fileSize: 6 * 1024 * 1024 }, // 6MB
});

export default upload;

