const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Voucher, User } = require('../models');

const generateVoucherNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `EXP-${year}-`;

  const last = await Voucher.findOne({
    where: { voucherNumber: { [Op.like]: `${prefix}%` } },
    order: [['voucherNumber', 'DESC']],
  });

  const nextNum = last ? parseInt(last.voucherNumber.split('-')[2]) + 1 : 1;
  return `${prefix}${String(nextNum).padStart(5, '0')}`;
};

const includeUsers = [
  { model: User, as: 'employee', attributes: ['id', 'name', 'email', 'employeeId', 'department'] },
  { model: User, as: 'director', attributes: ['id', 'name', 'email'] },
];

// GET /api/vouchers
const getVouchers = async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    const {
      search, status, department, category,
      startDate, endDate, minAmount, maxAmount,
      sortBy = 'createdAt', sortOrder = 'DESC',
      page = 1, limit = 10,
    } = req.query;

    const where = {};

    if (role === 'employee') {
      where.employeeId = userId;
    }

    if (search) {
      where[Op.or] = [
        { voucherNumber: { [Op.like]: `%${search}%` } },
        { employeeName: { [Op.like]: `%${search}%` } },
        { expenseTitle: { [Op.like]: `%${search}%` } },
      ];
    }

    if (status) where.status = status;
    if (department) where.department = { [Op.like]: `%${department}%` };
    if (category) where.expenseCategory = category;

    if (startDate || endDate) {
      where.expenseDate = {};
      if (startDate) where.expenseDate[Op.gte] = startDate;
      if (endDate) where.expenseDate[Op.lte] = endDate;
    }

    if (minAmount || maxAmount) {
      where.amount = {};
      if (minAmount) where.amount[Op.gte] = parseFloat(minAmount);
      if (maxAmount) where.amount[Op.lte] = parseFloat(maxAmount);
    }

    const allowedSort = ['createdAt', 'updatedAt', 'voucherNumber', 'expenseDate', 'amount', 'status'];
    const safeSort = allowedSort.includes(sortBy) ? sortBy : 'createdAt';
    const safeOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

    const { count, rows } = await Voucher.findAndCountAll({
      where,
      include: includeUsers,
      order: [[safeSort, safeOrder]],
      limit: limitNum,
      offset: (pageNum - 1) * limitNum,
    });

    res.json({
      vouchers: rows,
      pagination: {
        total: count,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(count / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/vouchers/:id
const getVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user;

    const voucher = await Voucher.findByPk(id, { include: includeUsers });

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });

    if (role === 'employee' && voucher.employeeId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ voucher });
  } catch (error) {
    next(error);
  }
};

// POST /api/vouchers
const createVoucher = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { voucherDate, expenseDate, department, expenseTitle, expenseCategory, expenseDescription, amount } = req.body;
    const voucherNumber = await generateVoucherNumber();

    const voucher = await Voucher.create({
      voucherNumber,
      voucherDate: voucherDate || new Date().toISOString().split('T')[0],
      expenseDate,
      department,
      expenseTitle,
      expenseCategory,
      expenseDescription: expenseDescription || null,
      amount: parseFloat(amount),
      status: 'draft',
      employeeId: req.user.id,
      employeeName: req.user.name,
      employeeUserIdRef: req.user.employeeId || null,
    });

    res.status(201).json({ voucher, message: 'Voucher created successfully' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/vouchers/:id
const updateVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const voucher = await Voucher.findByPk(id);

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });
    if (voucher.employeeId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    if (voucher.status !== 'draft') return res.status(400).json({ message: 'Only draft vouchers can be edited' });

    const { voucherDate, expenseDate, department, expenseTitle, expenseCategory, expenseDescription, amount } = req.body;

    await voucher.update({
      ...(voucherDate && { voucherDate }),
      ...(expenseDate && { expenseDate }),
      ...(department && { department }),
      ...(expenseTitle && { expenseTitle }),
      ...(expenseCategory && { expenseCategory }),
      ...(expenseDescription !== undefined && { expenseDescription }),
      ...(amount && { amount: parseFloat(amount) }),
    });

    res.json({ voucher, message: 'Voucher updated successfully' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/vouchers/:id
const deleteVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const voucher = await Voucher.findByPk(id);

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });
    if (voucher.employeeId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    if (voucher.status !== 'draft') return res.status(400).json({ message: 'Only draft vouchers can be deleted' });

    await voucher.destroy();
    res.json({ message: 'Voucher deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// POST /api/vouchers/:id/submit
const submitVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const voucher = await Voucher.findByPk(id);

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });
    if (voucher.employeeId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    if (voucher.status !== 'draft') return res.status(400).json({ message: 'Only draft vouchers can be submitted' });
    if (!voucher.employeeSignatureUrl) {
      return res.status(400).json({ message: 'Employee signature is required before submission' });
    }

    await voucher.update({ status: 'submitted' });
    res.json({ voucher, message: 'Voucher submitted for approval' });
  } catch (error) {
    next(error);
  }
};

// POST /api/vouchers/:id/approve
const approveVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const voucher = await Voucher.findByPk(id);

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });
    if (voucher.status !== 'submitted') return res.status(400).json({ message: 'Only submitted vouchers can be approved' });

    const directorSignatureUrl = req.body.directorSignatureUrl || voucher.directorSignatureUrl;
    if (!directorSignatureUrl) {
      return res.status(400).json({ message: 'Director signature is required for approval' });
    }

    await voucher.update({
      status: 'approved',
      directorId: req.user.id,
      directorSignatureUrl,
      approvalDate: new Date(),
    });

    res.json({ voucher, message: 'Voucher approved successfully' });
  } catch (error) {
    next(error);
  }
};

// POST /api/vouchers/:id/reject
const rejectVoucher = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const voucher = await Voucher.findByPk(id);

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });
    if (voucher.status !== 'submitted') return res.status(400).json({ message: 'Only submitted vouchers can be rejected' });

    await voucher.update({
      status: 'rejected',
      directorId: req.user.id,
      rejectionReason: rejectionReason.trim(),
    });

    res.json({ voucher, message: 'Voucher rejected' });
  } catch (error) {
    next(error);
  }
};

// POST /api/vouchers/:id/employee-signature
const uploadEmployeeSignature = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const { id } = req.params;
    const voucher = await Voucher.findByPk(id);

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });
    if (voucher.employeeId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    if (voucher.status !== 'draft') return res.status(400).json({ message: 'Cannot update signature on non-draft vouchers' });

    const signatureUrl = `/uploads/${req.file.filename}`;
    await voucher.update({ employeeSignatureUrl: signatureUrl });

    res.json({ signatureUrl, message: 'Signature uploaded successfully' });
  } catch (error) {
    next(error);
  }
};

// POST /api/vouchers/:id/director-signature
const uploadDirectorSignature = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const { id } = req.params;
    const voucher = await Voucher.findByPk(id);

    if (!voucher) return res.status(404).json({ message: 'Voucher not found' });
    if (voucher.status !== 'submitted') return res.status(400).json({ message: 'Can only add director signature to submitted vouchers' });

    const signatureUrl = `/uploads/${req.file.filename}`;
    await voucher.update({ directorSignatureUrl: signatureUrl });

    res.json({ signatureUrl, message: 'Director signature uploaded successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVouchers, getVoucher, createVoucher, updateVoucher, deleteVoucher,
  submitVoucher, approveVoucher, rejectVoucher,
  uploadEmployeeSignature, uploadDirectorSignature,
};
