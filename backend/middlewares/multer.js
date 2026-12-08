
import multer from "multer";

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

// For profile photo
export const singleUpload = upload.single("profilePhoto");

// For multiple product images
export default upload;
