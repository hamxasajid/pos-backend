import express from 'express';
import {
    addOrderItems,
    getOrderById,
    getOrders,
    getDailySales,
    getMonthlySales,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, addOrderItems)
    .get(protect, getOrders);

router.route('/report/daily').get(protect, admin, getDailySales);
router.route('/report/monthly').get(protect, admin, getMonthlySales);

router.route('/:id').get(protect, getOrderById);

export default router;
