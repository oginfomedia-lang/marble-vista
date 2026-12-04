const { Op } = require('sequelize');
const XLSX = require('xlsx');
const { Product, Category, ProductImage, Inventory, StockTransaction } = require('../models');
const { success, error } = require('../utils/apiResponse');
const slugify = require('../utils/slugify');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

const VALID_UNITS    = ['sqft', 'box', 'slab', 'piece'];
const VALID_FINISHES = ['Polished', 'Matt', 'Honed', 'Brushed', 'Sandblasted', 'Leathered', 'Flamed'];
const VALID_MATERIALS = ['Marble', 'Granite', 'Vitrified Tiles', 'Ceramic Tiles', 'Porcelain Tiles', 'Natural Stone', 'Sandstone', 'Limestone'];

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

    if (!category_id || !name) {
      return error(res, 'category_id and name are required', 400);
    }

    const parsedPrice = price_per_sqft !== undefined && price_per_sqft !== '' && price_per_sqft !== null
      ? parseFloat(price_per_sqft)
      : 0;
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return error(res, 'price_per_sqft must be a non-negative number', 400);
    }

    const toBool = (v) => v === 'true' || v === true || v === 1 ? 1 : 0;

    const sku = await generateUniqueSKU();
    const slug = slugify(name);
    const product = await Product.create({
      category_id, sku, name, slug, description, price_per_sqft: parsedPrice, unit: unit || 'sqft',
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
    if (updates.price_per_sqft !== undefined) {
      const parsedPrice = updates.price_per_sqft === '' || updates.price_per_sqft === null
        ? 0
        : parseFloat(updates.price_per_sqft);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return error(res, 'price_per_sqft must be a non-negative number', 400);
      }
      updates.price_per_sqft = parsedPrice;
    }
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

const TEMPLATE_HEADERS = [
  'name', 'category_name', 'price_per_sqft', 'unit', 'finish', 'material',
  'thickness_mm', 'length_cm', 'width_cm', 'description',
  'initial_stock', 'is_active', 'is_featured', 'sku',
];

const TEMPLATE_EXAMPLE = [
  'White Statuario Marble', 'Marble', '850', 'sqft', 'Polished', 'Marble',
  '18', '60', '60', 'Premium Italian marble with fine grey veining.',
  '100', '1', '0', '',
];

const downloadTemplate = (req, res) => {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, TEMPLATE_EXAMPLE]);

  // Column widths
  ws['!cols'] = TEMPLATE_HEADERS.map((h) => ({ wch: Math.max(h.length + 4, 18) }));

  XLSX.utils.book_append_sheet(wb, ws, 'Products');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', 'attachment; filename="products_import_template.xlsx"');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buf);
};

const UNIT_ALIASES = {
  sqft: 'sqft', sft: 'sqft', 'sq.ft': 'sqft', 'sq ft': 'sqft',
  box: 'box', boxes: 'box', bx: 'box',
  slab: 'slab', slabs: 'slab',
  piece: 'piece', pieces: 'piece', pcs: 'piece', pc: 'piece', nos: 'piece', no: 'piece',
};

const normalizeUnit = (raw) => {
  const key = String(raw || '').trim().toLowerCase();
  return UNIT_ALIASES[key] || key;
};

const matchCanonical = (raw, validList) => {
  const key = String(raw || '').trim().toLowerCase();
  if (!key) return '';
  return validList.find((v) => v.toLowerCase() === key) || raw.trim();
};

const parseStockAndUnit = (raw) => {
  const str = String(raw ?? '').trim();
  if (!str) return { stock: 0, parsedUnit: '' };
  const match = str.match(/^(-?[\d,]+(?:\.\d+)?)\s*([a-zA-Z.\s]*)$/);
  if (!match) return { stock: parseFloat(str) || 0, parsedUnit: '' };
  const num = parseFloat(match[1].replace(/,/g, ''));
  const unitPart = normalizeUnit(match[2]);
  return {
    stock: isNaN(num) ? 0 : num,
    parsedUnit: VALID_UNITS.includes(unitPart) ? unitPart : '',
  };
};

const extractDimensionsCm = (text) => {
  const match = String(text || '').match(/\b(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)\b/);
  if (!match) return { length_cm: null, width_cm: null };
  const d1 = parseFloat(match[1]);
  const d2 = parseFloat(match[2]);
  if (isNaN(d1) || isNaN(d2) || d1 <= 0 || d2 <= 0) return { length_cm: null, width_cm: null };
  // Dimensions >= 100 are typically mm (e.g. 600x600); smaller trade sizes (e.g. 16x16) are inches
  const toCm = (v) => (v >= 100 ? +(v / 10).toFixed(2) : +(v * 2.54).toFixed(2));
  return { length_cm: toCm(d1), width_cm: toCm(d2) };
};

const inferMaterialFromText = (text) => {
  const upper = String(text || '').toUpperCase();
  if (upper.includes('CERAMIC')) return 'Ceramic Tiles';
  if (upper.includes('VITRIFIED')) return 'Vitrified Tiles';
  if (upper.includes('PORCELAIN')) return 'Porcelain Tiles';
  if (upper.includes('MARBLE')) return 'Marble';
  if (upper.includes('GRANITE')) return 'Granite';
  if (upper.includes('SANDSTONE')) return 'Sandstone';
  if (upper.includes('LIMESTONE')) return 'Limestone';
  if (upper.includes('STONE')) return 'Natural Stone';
  return '';
};

const matchCategoryFromText = (text, categories) => {
  const lower = String(text || '').toLowerCase();
  if (!lower) return null;
  // Exact match first, then longest keyword/category match
  const sorted = [...categories].sort((a, b) => b.name.length - a.name.length);
  for (const cat of sorted) {
    const catLower = cat.name.toLowerCase();
    if (lower.includes(catLower)) return cat;
    const baseWord = catLower.replace(/\s+tiles?$/, '').trim();
    if (baseWord.length >= 4 && lower.includes(baseWord)) return cat;
  }
  return null;
};

const detectTallySheet = (formattedRows) => {
  const limit = Math.min(formattedRows.length, 25);
  let partRowIdx = -1;
  let partColIdx = -1;

  for (let r = 0; r < limit; r++) {
    const row = formattedRows[r] || [];
    for (let c = 0; c < row.length; c++) {
      if (String(row[c] ?? '').trim().toLowerCase() === 'particulars') {
        partRowIdx = r;
        partColIdx = c;
        break;
      }
    }
    if (partRowIdx !== -1) break;
  }
  if (partRowIdx === -1) return null;

  let qtyRowIdx = -1;
  let qtyColIdx = -1;
  const searchEnd = Math.min(formattedRows.length, partRowIdx + 5);
  for (let r = partRowIdx; r < searchEnd; r++) {
    const row = formattedRows[r] || [];
    for (let c = 0; c < row.length; c++) {
      const val = String(row[c] ?? '').trim().toLowerCase();
      if (val === 'quantity' || val === 'qty' || val === 'closing balance') {
        qtyRowIdx = r;
        qtyColIdx = c;
        if (val === 'quantity' || val === 'qty') break;
      }
    }
    if (qtyRowIdx !== -1 && String((formattedRows[qtyRowIdx] || [])[qtyColIdx] ?? '').trim().toLowerCase() !== 'closing balance') {
      break;
    }
  }

  if (qtyColIdx === -1) qtyColIdx = partColIdx + 1;
  const dataStartIdx = Math.max(partRowIdx, qtyRowIdx) + 1;

  // Gather report title/group lines above the Particulars row
  const headerLines = [];
  for (let r = 0; r < partRowIdx; r++) {
    (formattedRows[r] || []).forEach((cell) => {
      const txt = String(cell ?? '').trim();
      if (txt) headerLines.push(txt);
    });
  }

  return {
    dataStartIdx,
    partColIdx,
    qtyColIdx,
    groupText: headerLines.join(' '),
  };
};

const generateUniqueCategorySlug = async (name) => {
  const base = slugify(name) || 'category';
  const existing = await Category.findOne({ where: { slug: base }, attributes: ['id'] });
  if (!existing) return base;
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base.slice(0, 110)}-${suffix}`;
};

const findOrCreateCategory = async (categoryName, catMap, categories) => {
  const trimmed = String(categoryName || '').trim().slice(0, 100);
  if (!trimmed) return { id: null, category: null, created: false };
  const key = trimmed.toLowerCase();
  if (catMap[key]) return { id: catMap[key], category: null, created: false };

  const slug = await generateUniqueCategorySlug(trimmed);
  const cat = await Category.create({
    name: trimmed,
    slug,
    is_active: 1,
    sort_order: 0,
  });
  catMap[key] = cat.id;
  categories.push({ id: cat.id, name: cat.name });
  return { id: cat.id, category: cat, created: true };
};

const generateUniqueSlug = async (name) => {
  const base = slugify(name) || 'product';
  const existing = await Product.findOne({ where: { slug: base }, attributes: ['id'] });
  if (!existing) return base;
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base.slice(0, 210)}-${suffix}`;
};

const upsertImportedProduct = async ({
  existing,
  createData,
  stock,
  unit,
  stockMode,
  stockNotes,
  userId,
  bySku,
  byName,
}) => {
  if (existing) {
    if (existing.unit !== unit) {
      await existing.update({ unit });
    }
    let inv = await Inventory.findOne({ where: { product_id: existing.id } });
    const before = inv ? parseFloat(inv.quantity || 0) : 0;
    const isSet = stockMode === 'set';
    const after = isSet ? Math.max(0, stock) : before + stock;

    if (inv) {
      await inv.update({ quantity: after, unit });
    } else {
      inv = await Inventory.create({ product_id: existing.id, quantity: after, unit });
    }

    if (userId && (isSet || stock > 0)) {
      await StockTransaction.create({
        product_id: existing.id,
        type: isSet ? 'adjustment' : 'add',
        quantity: stock,
        quantity_before: before,
        quantity_after: after,
        notes: stockNotes || (isSet ? 'Bulk import stock sync' : 'Bulk import restock'),
        created_by: userId,
      });
    }

    return { action: 'updated', id: existing.id };
  }

  const product = await Product.create(createData);
  await Inventory.create({ product_id: product.id, quantity: stock, unit });

  if (userId && stock > 0) {
    await StockTransaction.create({
      product_id: product.id,
      type: 'add',
      quantity: stock,
      quantity_before: 0,
      quantity_after: stock,
      notes: stockNotes || 'Bulk import initial stock',
      created_by: userId,
    });
  }

  byName.set(product.name.trim().toLowerCase(), product);
  if (product.sku) bySku.set(product.sku.trim().toLowerCase(), product);

  return { action: 'created', id: product.id };
};

const bulkImport = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);

    // Parse workbook (both raw values and formatted display strings for Tally custom unit formats like `0 "BOX"`)
    const wb = XLSX.read(req.file.buffer, { type: 'buffer' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    const formattedRows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false });

    if (rows.length < 2) return error(res, 'File is empty or missing data rows', 400);

    // Load categories and existing products once for O(1) upsert matching
    const [categories, existingProducts] = await Promise.all([
      Category.findAll({ attributes: ['id', 'name'] }),
      Product.findAll({ attributes: ['id', 'name', 'sku', 'unit'] }),
    ]);

    const catMap = {};
    categories.forEach((c) => { catMap[c.name.toLowerCase()] = c.id; });

    const byName = new Map();
    const bySku = new Map();
    existingProducts.forEach((p) => {
      if (p.name) byName.set(p.name.trim().toLowerCase(), p);
      if (p.sku) bySku.set(p.sku.trim().toLowerCase(), p);
    });

    const stockMode = req.body?.stock_mode === 'set' ? 'set' : 'add';
    const stockNotes = String(req.body?.stock_notes || '').trim();
    const userId = req.user?.id || null;

    const defaultCatIdRaw = req.body?.default_category_id ? parseInt(req.body.default_category_id, 10) : null;
    const defaultCategory = defaultCatIdRaw
      ? categories.find((c) => c.id === defaultCatIdRaw) || null
      : null;

    // Build header index map from first row to check for standard template
    const headers = rows[0].map((h) => String(h).trim().toLowerCase().replace(/\s+/g, '_'));
    const col = (name) => headers.indexOf(name);
    const isStandardTemplate = col('name') !== -1 && (col('category_name') !== -1 || !!defaultCategory);
    const tallyMeta = !isStandardTemplate ? detectTallySheet(formattedRows) : null;

    if (!isStandardTemplate && !tallyMeta) {
      return error(
        res,
        'Unrecognized Excel layout. Use the import template (columns: name, category_name) or a Tally Stock Group Summary sheet (Particulars, Quantity).',
        400
      );
    }

    const createdIds = [];
    const updatedIds = [];
    const createdCategories = [];
    const failed = [];

    if (tallyMeta) {
      const inferredGroupMaterial = inferMaterialFromText(tallyMeta.groupText);
      const inferredCategory = defaultCategory || matchCategoryFromText(tallyMeta.groupText, categories);

      for (let i = tallyMeta.dataStartIdx; i < formattedRows.length; i++) {
        const fRow = formattedRows[i] || [];
        const rRow = rows[i] || [];
        const rowNum = i + 1;

        const name = String(fRow[tallyMeta.partColIdx] ?? rRow[tallyMeta.partColIdx] ?? '').trim();
        const qtyDisplay = String(fRow[tallyMeta.qtyColIdx] ?? rRow[tallyMeta.qtyColIdx] ?? '').trim();

        // Skip blank or summary/total rows
        if (!name && !qtyDisplay) continue;
        if (!name || /^(grand\s+)?total$/i.test(name)) continue;

        const existing = byName.get(name.toLowerCase()) || null;
        const errors = [];
        if (!existing && !inferredCategory) {
          errors.push('Could not determine category from sheet header — please select a Default Category');
        }

        const { stock, parsedUnit } = parseStockAndUnit(qtyDisplay);
        const unitRaw = parsedUnit || 'box';
        const dims = extractDimensionsCm(name);
        const fallbackDims = (!dims.length_cm || !dims.width_cm) ? extractDimensionsCm(tallyMeta.groupText) : null;
        const lengthCm = dims.length_cm || fallbackDims?.length_cm || null;
        const widthCm = dims.width_cm || fallbackDims?.width_cm || null;
        const material = inferMaterialFromText(name) || inferredGroupMaterial || null;

        if (errors.length > 0) {
          failed.push({ row: rowNum, errors });
          continue;
        }

        try {
          const outcome = await upsertImportedProduct({
            existing,
            createData: existing ? null : {
              category_id: inferredCategory.id,
              sku: await generateUniqueSKU(),
              name,
              slug: await generateUniqueSlug(name),
              description: null,
              price_per_sqft: 0,
              unit: unitRaw,
              finish: null,
              material,
              thickness_mm: null,
              length_cm: lengthCm,
              width_cm: widthCm,
              is_active: 1,
              is_featured: 0,
            },
            stock,
            unit: unitRaw,
            stockMode,
            stockNotes,
            userId,
            bySku,
            byName,
          });
          if (outcome.action === 'updated') updatedIds.push(outcome.id);
          else createdIds.push(outcome.id);
        } catch (rowErr) {
          failed.push({ row: rowNum, errors: [rowErr.message || 'Import failed'] });
        }
      }
    } else {
      const dataRows = rows.slice(1);

      for (let i = 0; i < dataRows.length; i++) {
        const r = dataRows[i];
        const fRow = formattedRows[i + 1] || r;
        const rowNum = i + 2; // 1-indexed, +1 for header row

        // Skip entirely blank rows
        if (r.every((cell) => cell === '' || cell === null || cell === undefined)) continue;

        const get = (name) => {
          const idx = col(name);
          return idx === -1 ? '' : String(r[idx] ?? '').trim();
        };
        const getFormatted = (name) => {
          const idx = col(name);
          return idx === -1 ? '' : String(fRow[idx] ?? r[idx] ?? '').trim();
        };

        const errors = [];
        const name = get('name');
        const categoryName = get('category_name');
        const priceRaw = get('price_per_sqft');
        const stockInfo = parseStockAndUnit(getFormatted('initial_stock'));
        const unitInput = get('unit');
        const unitRaw = normalizeUnit(unitInput) || stockInfo.parsedUnit || 'sqft';
        const finishRaw = matchCanonical(get('finish'), VALID_FINISHES).slice(0, 100);
        const materialRaw = matchCanonical(get('material'), VALID_MATERIALS).slice(0, 100);
        const skuRaw = get('sku');

        if (!name && !skuRaw) errors.push('name is required');

        const existing = (skuRaw && bySku.get(skuRaw.toLowerCase()))
          || (name && byName.get(name.toLowerCase()))
          || null;

        if (!existing && !categoryName && !defaultCategory) {
          errors.push('category_name is required');
        }

        // Price is optional — defaults to 0 if not provided
        const price = priceRaw !== '' ? parseFloat(priceRaw) : 0;
        if (isNaN(price) || price < 0) errors.push('price_per_sqft must be a non-negative number');

        if (unitRaw && !VALID_UNITS.includes(unitRaw)) {
          errors.push(`unit must be one of: ${VALID_UNITS.join(', ')}`);
        }

        if (errors.length > 0) {
          failed.push({ row: rowNum, errors });
          continue;
        }

        try {
          let categoryId = defaultCategory?.id || null;
          if (!existing && categoryName) {
            const catRes = await findOrCreateCategory(categoryName, catMap, categories);
            categoryId = catRes.id;
            if (catRes.created && catRes.category) createdCategories.push(catRes.category);
          }

          const outcome = await upsertImportedProduct({
            existing,
            createData: existing ? null : {
              category_id: categoryId,
              sku: skuRaw || await generateUniqueSKU(),
              name,
              slug: await generateUniqueSlug(name),
              description: get('description') || null,
              price_per_sqft: price,
              unit: unitRaw,
              finish: finishRaw || null,
              material: materialRaw || null,
              thickness_mm: parseFloat(get('thickness_mm')) || null,
              length_cm: parseFloat(get('length_cm')) || null,
              width_cm: parseFloat(get('width_cm')) || null,
              is_active: get('is_active') === '0' ? 0 : 1,
              is_featured: get('is_featured') === '1' ? 1 : 0,
            },
            stock: stockInfo.stock,
            unit: unitRaw,
            stockMode,
            stockNotes,
            userId,
            bySku,
            byName,
          });
          if (outcome.action === 'updated') updatedIds.push(outcome.id);
          else createdIds.push(outcome.id);
        } catch (rowErr) {
          failed.push({ row: rowNum, errors: [rowErr.message || 'Import failed'] });
        }
      }
    }

    const totalSuccess = createdIds.length + updatedIds.length;
    createdCategories.forEach((cat) => {
      req.app.get('io').emit('category:created', cat);
    });
    if (totalSuccess > 0) {
      req.app.get('io').emit('product:bulkImported', { count: totalSuccess, created: createdIds.length, updated: updatedIds.length });
    }
    if (updatedIds.length > 0) {
      req.app.get('io').emit('inventory:updated', { count: updatedIds.length });
    }

    return success(res, {
      success: totalSuccess,
      created: createdIds.length,
      updated: updatedIds.length,
      categoriesCreated: createdCategories.length,
      failed,
    }, `${createdIds.length} created, ${updatedIds.length} stock updated`);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, create, update, remove, removeImage, toggleStatus, downloadTemplate, bulkImport };
