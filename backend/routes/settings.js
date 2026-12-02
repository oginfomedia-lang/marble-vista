const router = require('express').Router();
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const aboutFields = [1, 2, 3, 4].map((n) => ({ name: `about_img_${n}`, maxCount: 1 }));

router.get('/', getSettings);
router.put('/', authenticate, requireRole('admin', 'superadmin'), upload.fields(aboutFields), updateSettings);

module.exports = router;
