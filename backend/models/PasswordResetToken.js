const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const PasswordResetToken = sequelize.define('PasswordResetToken', {
  id:         { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id:    { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  token:      { type: DataTypes.STRING(255), allowNull: false, unique: true },
  expires_at: { type: DataTypes.DATE, allowNull: false },
  used:       { type: DataTypes.TINYINT, defaultValue: 0 },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'password_reset_tokens',
  timestamps: false,
})

module.exports = PasswordResetToken
