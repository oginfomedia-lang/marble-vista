const router = require('express').Router();
const ctrl = require('../controllers/categoryController');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const adminOnly = [authenticate, requireRole('admin', 'superadmin')];

router.get('/',       ctrl.getAll);
router.get('/:id',    ctrl.getOne);
router.post('/',      ...adminOnly, upload.single('image'), ctrl.create);
router.put('/:id',    ...adminOnly, upload.single('image'), ctrl.update);
router.delete('/:id', ...adminOnly, ctrl.remove);

module.exports = router;
