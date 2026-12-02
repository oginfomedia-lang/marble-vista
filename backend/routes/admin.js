const router = require('express').Router()
const { getDashboardStats } = require('../controllers/adminController')
const { authenticate, requireRole } = require('../middleware/auth')

router.get('/stats', authenticate, requireRole('admin', 'superadmin'), getDashboardStats)

module.exports = router
