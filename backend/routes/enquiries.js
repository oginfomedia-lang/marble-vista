const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/enquiryController');
const { authenticate, requireRole } = require('../middleware/auth');

const adminOnly = [authenticate, requireRole('admin', 'superadmin')];

const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many enquiries submitted. Please try again later.' },
});

router.post('/',                   enquiryLimiter, ctrl.submit);   // public — customer submits
router.get('/',                    ...adminOnly, ctrl.getAll);
router.get('/:id',                 ...adminOnly, ctrl.getOne);
router.put('/:id/status',          ...adminOnly, ctrl.updateStatus);
router.post('/:id/notes',          ...adminOnly, ctrl.addNote);
router.delete('/:id',              ...adminOnly, ctrl.remove);

module.exports = router;
