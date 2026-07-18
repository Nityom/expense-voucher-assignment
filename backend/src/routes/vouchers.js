const express = require('express');
const { body } = require('express-validator');
const {
  getVouchers, getVoucher, createVoucher, updateVoucher, deleteVoucher,
  submitVoucher, approveVoucher, rejectVoucher,
  uploadEmployeeSignature, uploadDirectorSignature,
} = require('../controllers/voucherController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

const voucherValidation = [
  body('expenseDate').notEmpty().withMessage('Expense date is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('expenseTitle').notEmpty().withMessage('Expense title is required'),
  body('expenseCategory')
    .isIn(['Travel', 'Meals', 'Office Supplies', 'Entertainment', 'Medical', 'Other'])
    .withMessage('Invalid expense category'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than zero'),
];

router.get('/', authenticate, getVouchers);
router.post('/', authenticate, authorize('employee'), voucherValidation, createVoucher);
router.get('/:id', authenticate, getVoucher);
router.put('/:id', authenticate, authorize('employee'), updateVoucher);
router.delete('/:id', authenticate, authorize('employee'), deleteVoucher);
router.post('/:id/submit', authenticate, authorize('employee'), submitVoucher);
router.post('/:id/approve', authenticate, authorize('director'), approveVoucher);
router.post('/:id/reject', authenticate, authorize('director'), rejectVoucher);
router.post('/:id/employee-signature', authenticate, authorize('employee'), upload.single('signature'), uploadEmployeeSignature);
router.post('/:id/director-signature', authenticate, authorize('director'), upload.single('signature'), uploadDirectorSignature);

module.exports = router;
