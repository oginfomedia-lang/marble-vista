const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { Readable } = require('stream');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Memory storage — files are uploaded directly to Cloudinary, never saved to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per file
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'), false);
  },
});

const IMPORT_MIMETYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  'application/vnd.ms-excel',  // .xls
  'text/csv',
  'application/csv',
  'text/plain', // some browsers send .csv as text/plain
];

// Separate multer instance for spreadsheet/CSV imports
const uploadImport = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const ext = (file.originalname || '').toLowerCase();
    if (IMPORT_MIMETYPES.includes(file.mimetype) || ext.endsWith('.xlsx') || ext.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only .xlsx or .csv files are allowed for import'), false);
    }
  },
});

// Upload a single buffer to Cloudinary and return { url, public_id }
const uploadToCloudinary = (buffer, folder = 'marble_products') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => {
        if (err) reject(err);
        else resolve({ url: result.secure_url, public_id: result.public_id });
      }
    );
    Readable.from(buffer).pipe(stream);
  });
};

// Delete an image from Cloudinary by its public_id
const deleteFromCloudinary = (publicId) =>
  cloudinary.uploader.destroy(publicId).catch(() => {});

module.exports = { upload, uploadImport, uploadToCloudinary, deleteFromCloudinary };
