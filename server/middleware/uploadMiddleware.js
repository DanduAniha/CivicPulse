const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'complaints');

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function ensureUploadDir() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Magic-byte sniffing — never trust the client-supplied MIME type alone.
function sniffImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
  ) return 'image/png';
  // WebP: RIFF .... WEBP
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) return 'image/webp';
  return null;
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    ensureUploadDir();
    cb(null, UPLOAD_DIR);
  },
  filename(req, file, cb) {
    // Safe generated name — the original filename is never used on disk.
    const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
    const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, name);
  },
});

const uploadComplaintPhotos = multer({
  storage,
  limits: { files: MAX_FILES, fileSize: MAX_FILE_SIZE },
  fileFilter(req, file, cb) {
    if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
      const err = new Error('Only JPEG, PNG or WebP images are allowed');
      err.status = 415;
      return cb(err);
    }
    cb(null, true);
  },
}).array('photos', MAX_FILES);

// Wrapper that normalizes multer errors into the API's { message } shape and
// verifies magic bytes after upload, deleting anything that fails.
function uploadComplaintPhotosMiddleware(req, res, next) {
  uploadComplaintPhotos(req, res, (err) => {
    if (err) {
      cleanupFiles(req.files);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ message: 'Each photo must be 5 MB or smaller' });
      }
      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({ message: `You can upload at most ${MAX_FILES} photos` });
      }
      return res.status(err.status || 400).json({ message: err.message || 'Photo upload failed' });
    }

    const files = req.files || [];
    for (const file of files) {
      let head;
      try {
        const fd = fs.openSync(file.path, 'r');
        head = Buffer.alloc(12);
        fs.readSync(fd, head, 0, 12, 0);
        fs.closeSync(fd);
      } catch {
        head = null;
      }
      const detected = head ? sniffImageType(head) : null;
      if (!detected || detected !== file.mimetype) {
        cleanupFiles(files);
        return res.status(415).json({
          message: 'Uploaded file content does not match an allowed image type (JPEG, PNG or WebP)',
        });
      }
      // Normalize extension to the detected type.
      const ext = ALLOWED_MIME_TO_EXT[detected];
      if (!file.filename.endsWith(ext)) {
        const base = file.filename.replace(/\.[^.]*$/, '');
        const newName = `${base}${ext}`;
        try {
          fs.renameSync(file.path, path.join(UPLOAD_DIR, newName));
          file.filename = newName;
          file.path = path.join(UPLOAD_DIR, newName);
        } catch {
          /* keep original name; failure is non-fatal */
        }
      }
    }
    next();
  });
}

async function storeComplaintPhotos(files = []) {
  if (!files.length) return [];

  if ((process.env.UPLOAD_STORAGE || 'local') === 'local') {
    return files.map(
      file => `/uploads/complaints/${file.filename}`
    );
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error('Cloudinary configuration is missing');
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  for (const file of files) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'civicpulse/complaints',
      resource_type: 'image',
      public_id: path.parse(file.filename).name,
      overwrite: false,
    });

    file.cloudPublicId = result.public_id;
    file.cloudUrl = result.secure_url;
  }

  for (const file of files) {
    fs.unlink(file.path, () => {});
  }

  return files.map(file => file.cloudUrl);
}

function cleanupFiles(files = []) {
  for (const file of files || []) {
    if (file?.cloudPublicId) {
      Promise.resolve()
        .then(() => cloudinary.uploader.destroy(
          file.cloudPublicId,
          { resource_type: 'image', invalidate: true }
        ))
        .catch(() => console.error('Cloud image cleanup failed'));
    }

    if (file && file.path) {
      fs.unlink(file.path, () => {});
    }
  }
}

module.exports = {
  uploadComplaintPhotos: uploadComplaintPhotosMiddleware,
  cleanupFiles,
  storeComplaintPhotos,
  sniffImageType,
  UPLOAD_DIR,
  MAX_FILES,
  MAX_FILE_SIZE,
};
