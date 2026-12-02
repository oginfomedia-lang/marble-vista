const router = require('express').Router();
const ctrl = require('../controllers/inventoryController');
const { authenticate, requireRole } = require('../middleware/auth');

const adminOnly = [authenticate, requireRole('admin', 'superadmin')];

router.get('/',                           ...adminOnly, ctrl.getAll);
router.get('/low-stock',                  ...adminOnly, ctrl.getLowStock);
router.get('/transactions',               ...adminOnly, ctrl.getTransactions);
router.get('/:productId',                 ...adminOnly, ctrl.getByProduct);
router.put('/:productId',                 ...adminOnly, ctrl.updateStock);

module.exports = router;
