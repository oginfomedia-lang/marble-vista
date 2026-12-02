const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      include: [{ model: Role, attributes: ['name'] }],
      attributes: { exclude: ['password_hash'] },
    });
    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'Account inactive or not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.Role?.name)) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  next();
};

// Does not block request if no token — just sets req.user if token is valid
const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return next();
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      include: [{ model: Role, attributes: ['name'] }],
      attributes: { exclude: ['password_hash'] },
    });
    if (user && user.is_active) req.user = user;
  } catch { /* invalid token — treat as guest */ }
  next();
};

module.exports = { authenticate, requireRole, optionalAuthenticate };
