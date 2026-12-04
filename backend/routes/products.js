const router = require('express').Router();
const ctrl = require('../controllers/productController');
const { authenticate, requireRole, optionalAuthenticate } = require('../middleware/auth');
const { upload, uploadImport } = require('../middleware/upload');

const adminOnly = [authenticate, requireRole('admin', 'superadmin')];
const uploadImages = upload.array('images', 10); // up to 10 images

// Static routes must come before /:id to avoid param collision
router.get('/import-template', ...adminOnly, ctrl.downloadTemplate);
router.post('/bulk-import',    ...adminOnly, uploadImport.single('importFile'), ctrl.bulkImport);

router.get('/',       optionalAuthenticate, ctrl.getAll);
router.get('/:id',    optionalAuthenticate, ctrl.getOne);
router.post('/',      ...adminOnly, uploadImages, ctrl.create);
router.put('/:id',    ...adminOnly, uploadImages, ctrl.update);
router.patch('/:id/status', ...adminOnly, ctrl.toggleStatus);
router.delete('/:id',              ...adminOnly, ctrl.remove);
router.delete('/:id/images/:imgId', ...adminOnly, ctrl.removeImage);

module.exports = router;
