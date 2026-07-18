const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EXPENSE_CATEGORIES = ['Travel', 'Meals', 'Office Supplies', 'Entertainment', 'Medical', 'Other'];
const VOUCHER_STATUSES = ['draft', 'submitted', 'approved', 'rejected'];

const Voucher = sequelize.define('Voucher', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  voucherNumber: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false,
    field: 'voucher_number',
  },
  voucherDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'voucher_date',
  },
  expenseDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'expense_date',
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true },
  },
  expenseTitle: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'expense_title',
    validate: { notEmpty: true },
  },
  expenseCategory: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'expense_category',
    validate: { isIn: [EXPENSE_CATEGORIES] },
  },
  expenseDescription: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'expense_description',
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: { min: 0.01 },
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'draft',
    validate: { isIn: [VOUCHER_STATUSES] },
  },
  employeeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'employee_id',
  },
  employeeName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'employee_name',
  },
  employeeUserIdRef: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'employee_user_id_ref',
  },
  employeeSignatureUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'employee_signature_url',
  },
  directorId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'director_id',
  },
  directorSignatureUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'director_signature_url',
  },
  approvalDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'approval_date',
  },
  rejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'rejection_reason',
  },
}, {
  tableName: 'vouchers',
  timestamps: true,
  underscored: true,
});

module.exports = Voucher;
