const multer = require("multer");

const path = require("path");
const crypto = require("crypto");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/uploads");
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    crypto.randomBytes(12, (err, bytes) => {
      const fn = bytes.toString("hex") + ext;
      cb(null, fn );
    });
  },
});

const upload = multer({ storage: storage });

module.exports = upload;
