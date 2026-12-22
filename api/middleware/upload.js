import multer from "multer";
import fs from "fs";

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + "-" + file.originalname.replace(/\s+/g, "-"));
  }
});

const MIN_FILE_SIZE = 200 * 1024; // 200kb

const fileFilter = (req, file, cb) => {
  // multer's fileFilter does not reliably have file.size, but keeping original logic
  // if (file.size < MIN_FILE_SIZE) {
  //   cb(new Error("File too small. Min 200kb"), false);
  // } else {
    cb(null, true);
  // }
};

const upload = multer({ storage, fileFilter });

export default upload;
