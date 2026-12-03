const { Op } = require('sequelize');
const { Product, Category, ProductImage, Inventory } = require('../models');
const { success, error } = require('../utils/apiResponse');
const slugify = require('../utils/slugify');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

// Generate a unique SKU: SS-YYMMDD-XXXX  (e.g. SS-241203-K7P2)
const generateUniqueSKU = async () => {
  const d = new Date()
  const yy = String(d.getFullYear()).slice(-2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  for (let i = 0; i < 10; i++) {
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
    const candidate = `SS-${yy}${mm}${dd}-${suffix}`
    const exists = await Product.findOne({ where: { sku: candidate }, attributes: ['id'] })
    if (!exists) return candidate
  }
  // Extremely unlikely fallback: add ms timestamp
  return `SS-${yy}${mm}${dd}-${Date.now().toString(36).slice(-4).toUpperCase()}`
}

const buildWhere = (query) => {
  const where = {};
  if (query.search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${query.search}%` } },
      { sku: { [Op.like]: `%${query.search}%` } },
    ];
  }
  if (query.category) where.category_id = query.category;
  if (query.finish) where.finish = { [Op.like]: `%${query.finish}%` };
  if (query.material) where.material = { [Op.like]: `%${query.material}%` };
  if (query.minPrice || query.maxPrice) {
    where.price_per_sqft = {};
    if (query.minPrice) where.price_per_sqft[Op.gte] = query.minPrice;
    if (query.maxPrice) where.price_per_sqft[Op.lte] = query.maxPrice;
  }
  if (query.width && query.height) {
    const w = parseFloat(query.width)
    const h = parseFloat(query.height)
    const unit = query.unit || 'cm'
    if (!isNaN(w) && !isNaN(h) && w > 0 && h > 0) {
      // Normalize to cm for comparison against stored length_cm / width_cm
      const toCm = (v, u) => {
        if (u === 'mm') return v / 10
        if (u === 'ft') return v * 30.48
        if (u === 'in') return v * 2.54
        return v // cm
      }
      const wCm = toCm(w, unit)
      const hCm = toCm(h, unit)

      // Imperial units carry nominal-size variance (e.g. 2 ft = 60.96 cm, sold as 60 cm).
      // Tolerance: ±2 cm for ft/in only. Metric (cm/mm) uses exact match after normalization.
      // Tolerance is intentionally narrow so unrelated sizes never match.
      const tol = (unit === 'ft' || unit === 'in') ? 2.0 : 0

      const dimMatch = (col, val) =>
        tol > 0 ? { [col]: { [Op.between]: [+(val - tol).toFixed(4), +(val + tol).toFixed(4)] } }
                : { [col]: +val.toFixed(4) }

      const isSquare = Math.abs(wCm - hCm) < 0.001
      if (isSquare) {
        // Square tile — both dims must match the same value
        Object.assign(where, {
          ...dimMatch('length_cm', wCm),
          ...dimMatch('width_cm', wCm),
        })
      } else {
        // Rectangular — order-independent: (W×H) OR (H×W)
        where[Op.or] = [
          { [Op.and]: [dimMatch('length_cm', wCm), dimMatch('width_cm', hCm)] },
          { [Op.and]: [dimMatch('length_cm', hCm), dimMatch('width_cm', wCm)] },
        ]
      }
    }
  }
  if (query.active !== undefined) where.is_active = query.active === 'true' ? 1 : 0;
  if (query.featured === 'true') where.is_featured = 1;
  return where;
};

const getAll = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 12);
    const offset = (page - 1) * limit;

    const sortField = ['name', 'price_per_sqft', 'created_at'].includes(req.query.sort)
      ? req.query.sort : 'created_at';
    const sortDir = req.query.dir === 'asc' ? 'ASC' : 'DESC';

    const where = buildWhere(req.query);
    // Public route — only show active products
    if (!req.user) where.is_active = 1;

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [
        { model: Category, attributes: ['id', 'name', 'slug'] },
        { model: ProductImage, where: { is_primary: 1 }, required: false, attributes: ['image_url', 'alt_text'] },
        { model: Inventory, attributes: ['quantity', 'unit', 'low_stock_threshold'] },
      ],
      order: [[sortField, sortDir]],
      limit,
      offset,
      distinct: true,
    });

    return success(res, {
      products: rows,
      pagination: { total: count, page, limit, pages: Math.ceil(count / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (!req.user) where.is_active = 1;

    const product = await Product.findOne({
      where,
      include: [
        { model: Category, attributes: ['id', 'name', 'slug'] },
        { model: ProductImage, order: [['sort_order', 'ASC']] },
        { model: Inventory, attributes: ['quantity', 'unit', 'low_stock_threshold'] },
      ],
    });
    if (!product) return error(res, 'Product not found', 404);
    return success(res, product);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const {
      category_id, name, description, price_per_sqft, unit,
      finish, material, thickness_mm, length_cm, width_cm, texture_url,
      is_active, is_featured, initial_stock,
    } = req.body;

    if (!category_id || !name || !price_per_sqft) {
      return error(res, 'category_id, name and price_per_sqft are required', 400);
    }

    const toBool = (v) => v === 'true' || v === true || v === 1 ? 1 : 0;

    const sku = await generateUniqueSKU();
    const slug = slugify(name);
    const product = await Product.create({
      category_id, sku, name, slug, description, price_per_sqft, unit: unit || 'sqft',
      finish, material, thickness_mm, length_cm, width_cm, texture_url,
      is_active: is_active !== undefined ? toBool(is_active) : 1,
      is_featured: toBool(is_featured),
    });

    // Always create an inventory row for the new product
    await Inventory.create({
      product_id: product.id,
      quantity: initial_stock || 0,
      unit: unit || 'sqft',
    });

    // Upload any attached images to Cloudinary
    if (req.files && req.files.length > 0) {
      const uploads = await Promise.all(req.files.map((f) => uploadToCloudinary(f.buffer)));
      await Promise.all(uploads.map((img, i) =>
        ProductImage.create({
          product_id: product.id,
          image_url: img.url,
          public_id: img.public_id,
          is_primary: i === 0 ? 1 : 0,
          sort_order: i,
        })
      ));
    }

    req.app.get('io').emit('product:created', { id: product.id });
    return success(res, product, 'Product created', 201);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return error(res, 'Product not found', 404);

    const toBool = (v) => v === 'true' || v === true || v === 1 ? 1 : 0;
    const fields = [
      'category_id','name','description','price_per_sqft','unit',
      'finish','material','thickness_mm','length_cm','width_cm','texture_url',
    ]; // sku is intentionally excluded — auto-generated and immutable after creation
    const boolFields = ['is_active', 'is_featured'];
    const updates = {};
    fields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    boolFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = toBool(req.body[f]); });
    if (updates.name) updates.slug = slugify(updates.name);

    await product.update(updates);

    // Upload any new images
    if (req.files && req.files.length > 0) {
      const existing = await ProductImage.count({ where: { product_id: product.id } });
      const uploads = await Promise.all(req.files.map((f) => uploadToCloudinary(f.buffer)));
      await Promise.all(uploads.map((img, i) =>
        ProductImage.create({
          product_id: product.id,
          image_url: img.url,
          public_id: img.public_id,
          is_primary: existing === 0 && i === 0 ? 1 : 0,
          sort_order: existing + i,
        })
      ));
    }

    req.app.get('io').emit('product:updated', { id: product.id });
    return success(res, product, 'Product updated');
  } catch (err) {
    next(err);
  }
};

const toggleStatus = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return error(res, 'Product not found', 404);
    const newStatus = product.is_active ? 0 : 1;
    await product.update({ is_active: newStatus });
    req.app.get('io').emit('product:updated', { id: product.id });
    return success(res, { is_active: newStatus }, `Product ${newStatus ? 'activated' : 'deactivated'}`);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ProductImage }],
    });
    if (!product) return error(res, 'Product not found', 404);
    // Delete all Cloudinary assets before removing DB rows
    await Promise.allSettled(
      (product.ProductImages || [])
        .filter((img) => img.public_id)
        .map((img) => deleteFromCloudinary(img.public_id))
    );
    await product.destroy();
    req.app.get('io').emit('product:deleted', { id: req.params.id });
    return success(res, null, 'Product deleted');
  } catch (err) {
    next(err);
  }
};

const removeImage = async (req, res, next) => {
  try {
    const img = await ProductImage.findOne({
      where: { id: req.params.imgId, product_id: req.params.id },
    });
    if (!img) return error(res, 'Image not found', 404);
    if (img.public_id) await deleteFromCloudinary(img.public_id);
    await img.destroy();
    return success(res, null, 'Image removed');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, create, update, remove, removeImage, toggleStatus };
