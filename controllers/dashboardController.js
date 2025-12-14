import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

// @desc    Get Admin Dashboard Stats
// @route   GET /api/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
    // 1. Total Stats
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalCashiers = await User.countDocuments({ role: 'cashier', isActive: true });

    const result = await Order.aggregate([
        { $group: { _id: null, totalSales: { $sum: '$total' } } }
    ]);
    const totalSales = result.length > 0 ? result[0].totalSales : 0;

    // 2. Today's Revenue
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayResult = await Order.aggregate([
        { $match: { createdAt: { $gte: today } } },
        { $group: { _id: null, totalSales: { $sum: '$total' } } }
    ]);
    const todaySales = todayResult.length > 0 ? todayResult[0].totalSales : 0;

    // 3. Profit (Calculation based on simple margin: Total Sales - Total Cost)
    // We need to sum up cost of all items sold
    const profitResult = await Order.aggregate([
        { $unwind: '$items' },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
                totalCost: { $sum: { $multiply: [{ $ifNull: ['$items.costPrice', 0] }, '$items.quantity'] } }
            }
        }
    ]);

    const globalProfit = profitResult.length > 0
        ? profitResult[0].totalRevenue - profitResult[0].totalCost
        : 0;

    // If cost is 0 (legacy data), we might want to fallback to estimate? 
    // For now, let's strictly use the data but if profit equals revenue (meaning cost 0), maybe apply 20% rule?
    // Let's stick to strict calc. If user updates costs, future sales will be correct.
    const profit = globalProfit;

    // 4. Best Selling Products (Top 5)
    // Unwind items from orders => group by productId => sum quantity
    const bestSellers = await Order.aggregate([
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.productId',
                name: { $first: '$items.name' },
                quantitySold: { $sum: '$items.quantity' },
                revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
            }
        },
        { $sort: { quantitySold: -1 } },
        { $limit: 5 }
    ]);

    res.json({
        totalSales,
        totalOrders,
        totalProducts,
        totalCashiers,
        todaySales,
        profit,
        bestSellers
    });
});

export { getDashboardStats };
