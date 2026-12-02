const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EnquiryNote = sequelize.define('EnquiryNote', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  },
  enquiry_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
}, {
  tableName: 'enquiry_notes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = EnquiryNote;
