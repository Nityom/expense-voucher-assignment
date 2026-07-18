const sequelize = require('../config/database');
const User = require('./User');
const Voucher = require('./Voucher');

// Associations
User.hasMany(Voucher, { foreignKey: 'employeeId', as: 'vouchers' });
Voucher.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });
Voucher.belongsTo(User, { foreignKey: 'directorId', as: 'director' });

module.exports = { sequelize, User, Voucher };
