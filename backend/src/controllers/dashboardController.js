const { Op } = require('sequelize');
const { Voucher, User } = require('../models');

const getDashboard = async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (role === 'employee') {
      const where = { employeeId: userId };
      const [total, draft, submitted, approved, rejected, totalAmount] = await Promise.all([
        Voucher.count({ where }),
        Voucher.count({ where: { ...where, status: 'draft' } }),
        Voucher.count({ where: { ...where, status: 'submitted' } }),
        Voucher.count({ where: { ...where, status: 'approved' } }),
        Voucher.count({ where: { ...where, status: 'rejected' } }),
        Voucher.sum('amount', { where: { ...where, status: 'approved' } }),
      ]);
      return res.json({
        totalVouchers: total,
        draftVouchers: draft,
        pendingApproval: submitted,
        approvedVouchers: approved,
        rejectedVouchers: rejected,
        totalAmountClaimed: totalAmount || 0,
      });
    }

    if (role === 'director') {
      const [pending, approvedToday, rejectedToday, totalPendingAmount, recentActivity] = await Promise.all([
        Voucher.count({ where: { status: 'submitted' } }),
        Voucher.count({ where: { status: 'approved', approvalDate: { [Op.between]: [today, tomorrow] } } }),
        Voucher.count({ where: { status: 'rejected', updatedAt: { [Op.between]: [today, tomorrow] } } }),
        Voucher.sum('amount', { where: { status: 'submitted' } }),
        Voucher.findAll({
          order: [['updatedAt', 'DESC']],
          limit: 5,
          include: [{ model: User, as: 'employee', attributes: ['name'] }],
        }),
      ]);
      return res.json({
        pendingApproval: pending,
        approvedToday,
        rejectedToday,
        totalPendingAmount: totalPendingAmount || 0,
        recentActivity,
      });
    }

    if (role === 'accounts') {
      const [total, pending, approved, rejected, totalApprovedExpense, recentApproved] = await Promise.all([
        Voucher.count(),
        Voucher.count({ where: { status: 'submitted' } }),
        Voucher.count({ where: { status: 'approved' } }),
        Voucher.count({ where: { status: 'rejected' } }),
        Voucher.sum('amount', { where: { status: 'approved' } }),
        Voucher.findAll({
          where: { status: 'approved' },
          order: [['approvalDate', 'DESC']],
          limit: 5,
          include: [{ model: User, as: 'employee', attributes: ['name'] }],
        }),
      ]);
      return res.json({
        totalVouchers: total,
        pendingApproval: pending,
        approvedVouchers: approved,
        rejectedVouchers: rejected,
        totalApprovedExpense: totalApprovedExpense || 0,
        recentApproved,
      });
    }

    res.status(400).json({ message: 'Invalid role' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
