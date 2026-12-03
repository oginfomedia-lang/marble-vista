const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { login, getProfile, updateProfile, changePassword, logout, forgotPassword, resetPassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
});
const forgotLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many reset requests. Try again in an hour.' },
});

router.post('/login',            loginLimiter,  login);
router.post('/forgot-password',  forgotLimiter, forgotPassword);
router.post('/reset-password',   resetPassword);
router.get('/profile',           authenticate, getProfile);
router.put('/profile',           authenticate, updateProfile);
router.put('/password',          authenticate, changePassword);
router.post('/logout',           authenticate, logout);

module.exports = router;
