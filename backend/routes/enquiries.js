const router = require('express').Router();
const ctrl = require('../controllers/enquiryController');
const { authenticate, requireRole } = require('../middleware/auth');

const adminOnly = [authenticate, requireRole('admin', 'superadmin')];

router.post('/',                   ctrl.submit);                   // public — customer submits
router.get('/',                    ...adminOnly, ctrl.getAll);
router.get('/:id',                 ...adminOnly, ctrl.getOne);
router.put('/:id/status',          ...adminOnly, ctrl.updateStatus);
router.post('/:id/notes',          ...adminOnly, ctrl.addNote);
router.delete('/:id',              ...adminOnly, ctrl.remove);

module.exports = router;
