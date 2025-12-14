import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Cashier/Admin)
const addOrderItems = asyncHandler(async (req, res) => {
    const {
        items,
        subtotal,
        tax,
        discount,
        total,
        paymentMethod,
    } = req.body;

    if (items && items.length === 0) {
        res.status(400);
        throw new Error('No order items');
        return;
    } else {
        // Check stock for each item
        for (const item of items) {
            const product = await Product.findById(item.productId);
            if (!product) {
                res.status(404);
                throw new Error(`Product not found: ${item.name}`);
            }
            if (product.stock < item.quantity) {
                res.status(400);
                throw new Error(`Insufficient stock for ${item.name}`);
            }
        }

        // Deduct stock
        for (const item of items) {
            await Product.updateOne(
                { _id: item.productId },
                { $inc: { stock: -item.quantity } }
            );
        }

        // Prepare items with cost price
        const orderItemsWithCost = await Promise.all(items.map(async (item) => {
            const product = await Product.findById(item.productId);
            return {
                ...item,
                costPrice: product ? (product.costPrice || 0) : 0
            };
        }));

        const order = new Order({
            items: orderItemsWithCost,
            subtotal,
            tax,
            discount,
            total,
            paymentMethod,
            cashierId: req.user._id,
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    }
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate(
        'cashierId',
        'name email'
    );

    if (order) {
        res.json(order);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
const getOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({}).populate('cashierId', 'id name').sort({ createdAt: -1 });
    res.json(orders);
});

// @desc    Get daily sales stats
// @route   GET /api/orders/report/daily
// @access  Private/Admin
const getDailySales = asyncHandler(async (req, res) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const orders = await Order.find({
        createdAt: { $gte: today }
    });

    const totalSales = orders.reduce((acc, order) => acc + order.total, 0);
    const count = orders.length;

    res.json({ date: today, totalSales, count, orders });
});

// @desc    Get monthly sales stats
// @route   GET /api/orders/report/monthly
// @access  Private/Admin
const getMonthlySales = asyncHandler(async (req, res) => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    // Aggregation for graph
    const sales = await Order.aggregate([
        {
            $match: { createdAt: { $gte: firstDay } }
        },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                totalSales: { $sum: "$total" },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    res.json(sales);
});

export {
    addOrderItems,
    getOrderById,
    getOrders,
    getDailySales,
    getMonthlySales,
};
