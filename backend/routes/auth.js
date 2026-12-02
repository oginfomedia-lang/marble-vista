const router = require('express').Router();
const { login, getProfile, updateProfile, changePassword, logout, forgotPassword, resetPassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/login',            login);
router.post('/forgot-password',  forgotPassword);
router.post('/reset-password',   resetPassword);
router.get('/profile',           authenticate, getProfile);
router.put('/profile',           authenticate, updateProfile);
router.put('/password',          authenticate, changePassword);
router.post('/logout',           authenticate, logout);

module.exports = router;
