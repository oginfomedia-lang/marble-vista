const { Category, Product } = require('../models');
const { success, error } = require('../utils/apiResponse');
const slugify = require('../utils/slugify');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

const getAll = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      where: { is_active: 1, parent_id: null },
      include: [{ model: Category, as: 'children', where: { is_active: 1 }, required: false }],
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
    });
    return success(res, categories);
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const cat = await Category.findByPk(req.params.id, {
      include: [{ model: Category, as: 'children' }],
    });
    if (!cat) return error(res, 'Category not found', 404);
    return success(res, cat);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, parent_id, description, sort_order } = req.body;
    if (!name) return error(res, 'Name is required', 400);

    let image_url = req.body.image_url || null;
    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer, 'marble_categories');
      image_url = uploaded.url;
    }

    const slug = slugify(name);
    const cat = await Category.create({ name, slug, parent_id: parent_id || null, description, image_url, sort_order: sort_order || 0 });

    req.app.get('io').emit('category:created', cat);
    return success(res, cat, 'Category created', 201);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return error(res, 'Category not found', 404);

    const { name, parent_id, description, is_active, sort_order } = req.body;

    // Upload new image if provided; otherwise keep existing
    let image_url = cat.image_url;
    if (req.file) {
      // Extract public_id from existing Cloudinary URL to delete the old asset
      const oldPublicId = cat.image_url
        ? cat.image_url.split('/upload/').pop()?.replace(/\.[^.]+$/, '')
        : null;
      const uploaded = await uploadToCloudinary(req.file.buffer, 'marble_categories');
      image_url = uploaded.url;
      if (oldPublicId) deleteFromCloudinary(oldPublicId).catch(() => {});
    }

    const slug = name ? slugify(name) : cat.slug;
    const active = is_active === undefined ? cat.is_active : (is_active === 'false' ? false : Boolean(is_active));
    const resolvedParentId = parent_id !== undefined ? (parent_id || null) : cat.parent_id;
    await cat.update({ name: name || cat.name, slug, parent_id: resolvedParentId, description, image_url, is_active: active, sort_order });

    req.app.get('io').emit('category:updated', cat);
    return success(res, cat, 'Category updated');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return error(res, 'Category not found', 404);

    const productCount = await Product.count({ where: { category_id: req.params.id } });
    if (productCount > 0) {
      return error(res, `Cannot delete — ${productCount} product(s) use this category`, 409);
    }

    await cat.destroy();
    req.app.get('io').emit('category:deleted', { id: req.params.id });
    return success(res, null, 'Category deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, create, update, remove };
