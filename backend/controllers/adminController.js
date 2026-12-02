const { sequelize, Product, Category, Inventory, Enquiry, StockTransaction } = require('../models')
const { success } = require('../utils/apiResponse')
const { Op } = require('sequelize')

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalCategories,
      totalEnquiries,
      newEnquiries,
      lowStockItems,
      outOfStockItems,
      recentProducts,
      recentEnquiries,
    ] = await Promise.all([
      Product.count({ where: { is_active: 1 } }),
      Category.count({ where: { is_active: 1 } }),
      Enquiry.count(),
      Enquiry.count({ where: { status: 'new' } }),
      Inventory.count({
        where: sequelize.literal('quantity <= low_stock_threshold AND quantity > 0'),
      }),
      Inventory.count({ where: { quantity: 0 } }),
      Product.findAll({
        order: [['created_at', 'DESC']],
        limit: 5,
        include: [{ model: Category, attributes: ['name'] }],
        attributes: ['id', 'name', 'sku', 'price_per_sqft', 'is_active', 'created_at'],
      }),
      Enquiry.findAll({
        order: [['created_at', 'DESC']],
        limit: 5,
        include: [{ model: Product, attributes: ['name'] }],
        attributes: ['id', 'name', 'phone', 'status', 'created_at'],
      }),
    ])

    return success(res, {
      stats: { totalProducts, totalCategories, totalEnquiries, newEnquiries, lowStockItems, outOfStockItems },
      recentProducts,
      recentEnquiries,
    })
  } catch (err) {
    next(err)
  }
}

module.exports = { getDashboardStats }
