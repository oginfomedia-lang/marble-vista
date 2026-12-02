const { sequelize, Inventory, Product, Category, StockTransaction } = require('../models');
const { success, error } = require('../utils/apiResponse');
const { Op } = require('sequelize');

const getAll = async (req, res, next) => {
  try {
    const inventory = await Inventory.findAll({
      include: [{ model: Product, attributes: ['id', 'name', 'sku', 'is_active'], include: [{ model: Category, attributes: ['id', 'name'] }] }],
      order: [[Product, 'name', 'ASC']],
    });
    return success(res, inventory);
  } catch (err) {
    next(err);
  }
};

const getLowStock = async (req, res, next) => {
  try {
    const items = await Inventory.findAll({
      where: { quantity: { [Op.lte]: sequelize.col('low_stock_threshold') } },
      include: [{ model: Product, attributes: ['id', 'name', 'sku'] }],
    });
    return success(res, items);
  } catch (err) {
    next(err);
  }
};

const getByProduct = async (req, res, next) => {
  try {
    const inv = await Inventory.findOne({
      where: { product_id: req.params.productId },
      include: [{ model: Product, attributes: ['id', 'name', 'sku'] }],
    });
    if (!inv) return error(res, 'Inventory record not found', 404);
    return success(res, inv);
  } catch (err) {
    next(err);
  }
};

const updateStock = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { type, quantity, notes } = req.body;
    if (!type || quantity === undefined) {
      return error(res, 'type and quantity are required', 400);
    }
    if (!['add', 'reduce', 'adjustment'].includes(type)) {
      return error(res, 'type must be add, reduce or adjustment', 400);
    }
    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      return error(res, 'quantity must be a positive number', 400);
    }

    const inv = await Inventory.findOne({ where: { product_id: req.params.productId }, transaction: t, lock: true });
    if (!inv) { await t.rollback(); return error(res, 'Inventory record not found', 404); }

    const before = parseFloat(inv.quantity);
    let after;
    if (type === 'add') after = before + qty;
    else if (type === 'reduce') {
      if (qty > before) { await t.rollback(); return error(res, 'Insufficient stock', 400); }
      after = before - qty;
    } else {
      after = qty; // adjustment sets an absolute value
    }

    await inv.update({ quantity: after }, { transaction: t });
    const tx = await StockTransaction.create({
      product_id: req.params.productId,
      type,
      quantity: qty,
      quantity_before: before,
      quantity_after: after,
      notes: notes || null,
      created_by: req.user.id,
    }, { transaction: t });

    await t.commit();
    req.app.get('io').emit('inventory:updated', { product_id: req.params.productId, quantity: after });
    return success(res, { inventory: inv, transaction: tx }, 'Stock updated');
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const where = {};
    if (req.query.productId) where.product_id = req.query.productId;

    const { count, rows } = await StockTransaction.findAndCountAll({
      where,
      include: [{ model: Product, attributes: ['id', 'name', 'sku'] }],
      order: [['created_at', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });
    return success(res, { transactions: rows, pagination: { total: count, page, limit, pages: Math.ceil(count / limit) } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getLowStock, getByProduct, updateStock, getTransactions };
