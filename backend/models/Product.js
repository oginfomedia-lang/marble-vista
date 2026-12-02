const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  category_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  sku: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING(220),
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  price_per_sqft: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  unit: {
    type: DataTypes.ENUM('sqft', 'box', 'slab', 'piece'),
    allowNull: false,
    defaultValue: 'sqft',
  },
  finish: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  material: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  thickness_mm: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
  },
  length_cm: {
    type: DataTypes.DECIMAL(7, 2),
    allowNull: true,
  },
  width_cm: {
    type: DataTypes.DECIMAL(7, 2),
    allowNull: true,
  },
  texture_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  is_active: {
    type: DataTypes.TINYINT(1),
    allowNull: false,
    defaultValue: 1,
  },
  is_featured: {
    type: DataTypes.TINYINT(1),
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'products',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Product;
