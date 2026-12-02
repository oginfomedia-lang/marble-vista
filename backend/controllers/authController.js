const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User, Role, PasswordResetToken } = require('../models');
const { success, error } = require('../utils/apiResponse');
const { sendMail } = require('../services/mailer');

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return error(res, 'Email and password are required', 400);
    }

    const user = await User.findOne({
      where: { email: email.toLowerCase().trim() },
      include: [{ model: Role, attributes: ['name'] }],
    });

    if (!user || !user.is_active) {
      return error(res, 'Invalid credentials', 401);
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return error(res, 'Invalid credentials', 401);
    }

    await user.update({ last_login: new Date() });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.Role.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return success(res, {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.Role.name,
      },
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res) => {
  return success(res, {
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.Role?.name,
    last_login: req.user.last_login,
  });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) return error(res, 'Name and email are required', 400);
    await req.user.update({ name: name.trim(), email: email.toLowerCase().trim() });
    return success(res, { name: req.user.name, email: req.user.email }, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) return error(res, 'Both passwords are required', 400);
    if (new_password.length < 8) return error(res, 'New password must be at least 8 characters', 400);

    const valid = await bcrypt.compare(current_password, req.user.password_hash);
    if (!valid) return error(res, 'Current password is incorrect', 401);

    const hash = await bcrypt.hash(new_password, 12);
    await req.user.update({ password_hash: hash });
    return success(res, null, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  return success(res, null, 'Logged out successfully');
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return error(res, 'Email is required', 400);

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });

    // Always return success — never reveal if email exists
    if (!user) {
      return success(res, null, 'If that email is registered, a reset link has been sent.');
    }

    // Delete any existing unused tokens for this user
    await PasswordResetToken.destroy({ where: { user_id: user.id, used: 0 } });

    // Generate secure token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await PasswordResetToken.create({ user_id: user.id, token, expires_at: expiresAt });

    const resetUrl = `${process.env.FRONTEND_URL}/admin/reset-password?token=${token}`;

    await sendMail(
      user.email,
      'Reset Your Password — Shivshakti Distributers',
      `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#fafafa;border:1px solid #e5e7eb;">
          <h2 style="margin:0 0 8px;font-size:22px;color:#1C1C1C;">Password Reset Request</h2>
          <p style="color:#6b7280;font-size:14px;line-height:1.6;margin:0 0 24px;">
            Hello ${user.name},<br><br>
            We received a request to reset your admin password. Click the button below to set a new password.
            This link expires in <strong>15 minutes</strong>.
          </p>
          <a href="${resetUrl}" style="display:inline-block;padding:12px 28px;background:#C9A84C;color:#fff;text-decoration:none;font-size:14px;font-weight:600;letter-spacing:1px;">
            Reset Password
          </a>
          <p style="color:#9ca3af;font-size:12px;margin:24px 0 0;line-height:1.6;">
            If you did not request this, ignore this email — your password will not change.<br>
            Or copy this link: <span style="color:#C9A84C;">${resetUrl}</span>
          </p>
        </div>
      `
    );

    return success(res, null, 'If that email is registered, a reset link has been sent.');
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password) return error(res, 'Token and new password are required', 400);
    if (new_password.length < 8) return error(res, 'Password must be at least 8 characters', 400);

    const record = await PasswordResetToken.findOne({
      where: {
        token,
        used: 0,
        expires_at: { [Op.gt]: new Date() },
      },
    });

    if (!record) return error(res, 'Reset link is invalid or has expired. Please request a new one.', 400);

    const user = await User.findByPk(record.user_id);
    if (!user) return error(res, 'User not found', 404);

    const hash = await bcrypt.hash(new_password, 12);
    await user.update({ password_hash: hash });
    await record.update({ used: 1 });

    return success(res, null, 'Password changed successfully. You can now log in.');
  } catch (err) {
    next(err);
  }
};

module.exports = { login, getProfile, updateProfile, changePassword, logout, forgotPassword, resetPassword };
