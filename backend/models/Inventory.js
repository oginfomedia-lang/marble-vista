const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Inventory = sequelize.define('Inventory', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  product_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    unique: true,
  },
  quantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: { min: 0 },
  },
  unit: {
    type: DataTypes.ENUM('sqft', 'box', 'slab', 'piece'),
    allowNull: false,
    defaultValue: 'sqft',
  },
  low_stock_threshold: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 50.00,
  },
}, {
  tableName: 'inventory',
  timestamps: true,
  createdAt: false,
  updatedAt: 'updated_at',
});

module.exports = Inventory;
