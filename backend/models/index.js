const sequelize = require('../config/database');

const Role                = require('./Role');
const User                = require('./User');
const PasswordResetToken  = require('./PasswordResetToken');
const Category         = require('./Category');
const Product          = require('./Product');
const ProductImage     = require('./ProductImage');
const Inventory        = require('./Inventory');
const StockTransaction = require('./StockTransaction');
const Enquiry          = require('./Enquiry');
const EnquiryNote      = require('./EnquiryNote');

// Role ↔ User
Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

// User ↔ PasswordResetToken
User.hasMany(PasswordResetToken, { foreignKey: 'user_id' });
PasswordResetToken.belongsTo(User, { foreignKey: 'user_id' });

// Category self-referential (parent / children)
Category.hasMany(Category, { as: 'children', foreignKey: 'parent_id' });
Category.belongsTo(Category, { as: 'parent', foreignKey: 'parent_id' });

// Category ↔ Product
Category.hasMany(Product, { foreignKey: 'category_id' });
Product.belongsTo(Category, { foreignKey: 'category_id' });

// Product ↔ ProductImage
Product.hasMany(ProductImage, { foreignKey: 'product_id', onDelete: 'CASCADE' });
ProductImage.belongsTo(Product, { foreignKey: 'product_id' });

// Product ↔ Inventory (one-to-one)
Product.hasOne(Inventory, { foreignKey: 'product_id', onDelete: 'CASCADE' });
Inventory.belongsTo(Product, { foreignKey: 'product_id' });

// Product ↔ StockTransaction
Product.hasMany(StockTransaction, { foreignKey: 'product_id' });
StockTransaction.belongsTo(Product, { foreignKey: 'product_id' });

// User ↔ StockTransaction (creator)
User.hasMany(StockTransaction, { foreignKey: 'created_by', as: 'stockTransactions' });
StockTransaction.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Product ↔ Enquiry
Product.hasMany(Enquiry, { foreignKey: 'product_id' });
Enquiry.belongsTo(Product, { foreignKey: 'product_id' });

// Enquiry ↔ EnquiryNote
Enquiry.hasMany(EnquiryNote, { foreignKey: 'enquiry_id', onDelete: 'CASCADE' });
EnquiryNote.belongsTo(Enquiry, { foreignKey: 'enquiry_id' });

// User ↔ EnquiryNote
User.hasMany(EnquiryNote, { foreignKey: 'user_id' });
EnquiryNote.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
  sequelize,
  Role,
  User,
  PasswordResetToken,
  Category,
  Product,
  ProductImage,
  Inventory,
  StockTransaction,
  Enquiry,
  EnquiryNote,
};
