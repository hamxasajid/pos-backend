import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public (or Private?)
const getProducts = asyncHandler(async (req, res) => {
    const keyword = req.query.keyword
        ? {
            name: {
                $regex: req.query.keyword,
                $options: 'i',
            },
        }
        : {};

    const products = await Product.find({ ...keyword });
    res.json(products);
});

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        res.json(product);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
    const {
        name,
        category,
        stock,
        image,
        price, // Backward compatibility
        sellingPrice,
        costPrice,
        discountType,
        discountValue,
        description,
        lowStockAlert,
        isActive
    } = req.body;

    const product = new Product({
        name,
        category,
        stock,
        image,
        // Use sellingPrice if provided, else fall back to price. Types are handled by Mongoose schema defaults.
        sellingPrice: sellingPrice || price,
        price: sellingPrice || price, // keep price synced for now
        costPrice,
        discountType,
        discountValue,
        description,
        lowStockAlert,
        isActive
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
    const {
        name,
        category,
        stock,
        image,
        price,
        sellingPrice,
        costPrice,
        discountType,
        discountValue,
        description,
        lowStockAlert,
        isActive
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
        product.name = name || product.name;
        product.category = category || product.category;
        product.stock = stock !== undefined ? stock : product.stock;
        product.image = image || product.image;

        // Handle price/sellingPrice unification
        const newSellingPrice = sellingPrice || price;
        if (newSellingPrice !== undefined) {
            product.sellingPrice = newSellingPrice;
            product.price = newSellingPrice;
        }

        if (costPrice !== undefined) product.costPrice = costPrice;
        if (discountType !== undefined) product.discountType = discountType;
        if (discountValue !== undefined) product.discountValue = discountValue;
        if (description !== undefined) product.description = description;
        if (lowStockAlert !== undefined) product.lowStockAlert = lowStockAlert;
        if (isActive !== undefined) product.isActive = isActive;

        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        await Product.deleteOne({ _id: product._id });
        res.json({ message: 'Product removed' });
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

export {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};
