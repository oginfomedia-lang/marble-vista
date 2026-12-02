const { sequelize } = require('../models');
const { success, error } = require('../utils/apiResponse');
const { uploadToCloudinary } = require('../middleware/upload');

const ALLOWED_KEYS = ['business_name', 'tagline', 'phone', 'email', 'address', 'hours', 'whatsapp', 'instagram', 'facebook', 'about_img_1', 'about_img_2', 'about_img_3', 'about_img_4'];

const getSettings = async (req, res, next) => {
  try {
    const [rows] = await sequelize.query('SELECT `key`, `value` FROM site_settings');
    const settings = {};
    rows.forEach((r) => { settings[r.key] = r.value || ''; });
    return success(res, settings);
  } catch (err) {
    next(err);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const bodyUpdates = Object.entries(req.body).filter(([k]) => ALLOWED_KEYS.includes(k));

    const imageUpdates = [];
    if (req.files) {
      for (const key of ['about_img_1', 'about_img_2', 'about_img_3', 'about_img_4']) {
        const file = req.files[key]?.[0];
        if (file) {
          const uploaded = await uploadToCloudinary(file.buffer, 'marble_about');
          imageUpdates.push([key, uploaded.url]);
        }
      }
    }

    const updates = [...bodyUpdates, ...imageUpdates];
    if (updates.length === 0) return error(res, 'No valid settings provided', 400);

    await Promise.all(updates.map(([k, v]) =>
      sequelize.query(
        'INSERT INTO site_settings (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = ?',
        { replacements: [k, v, v] }
      )
    ));

    return success(res, null, 'Settings updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getSettings, updateSettings };
