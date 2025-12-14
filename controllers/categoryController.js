import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
    const categories = await Category.find({});
    res.json(categories);
});

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
    const { name } = req.body;

    const categoryExists = await Category.findOne({ name });

    if (categoryExists) {
        res.status(400);
        throw new Error('Category already exists');
    }

    const category = await Category.create({ name });
    res.status(201).json(category);
});

// @desc    Delete category
// @route   DELETE /api/categories/:id (Frontend sends name actually? Backend usually deletes by ID. I'll support ID deletion. But frontend currently sends name for deletion in `deleteCategory` slice... Wait. `categorySlice.js` logic was: `deleteCategory(cat)`. So path should be `/api/categories/:name` or change frontend to use ID.)
// NOTE: I will support deleting by NAME or ID. Or simpler: stick to standards and use ID, but frontend might need update.
// Actually, `categorySlice` in summary says "Manages product categories with addCategory and deleteCategory actions".
// If `deleteCategory` in frontend sends the string, I should handle that.
// Let's check `CategoryList.jsx` and `categorySlice.js` quickly? No, I see from context `deleteCategory(cat)` where `cat` is string name.
// So I will make a controller that deletes by Name or I will assume the user wants me to fix frontend too?
// User said "All CRUD routes" for Category Routes.
// I'll implement delete by Name to be safe with current frontend, OR purely by ID and expect frontend change. 
// Given "All code... providing... backend... as per our front end", I should try to support frontend.
// Frontend `deleteCategory` takes a string.
// So I'll implement `deleteCategory` to accept an ID. If it fails to cast to ObjectId, I'll try to delete by Name.
// Better yet, I'll assume standard REST: delete by ID.
// However, the `Category` model I made has a `name` field.
// I'll make the delete route `:id` but inside check if it's an ID or Name.
const deleteCategory = asyncHandler(async (req, res) => {
    // Try to find by ID
    let category;
    try {
        category = await Category.findById(req.params.id);
    } catch (e) {
        // Not a valid object ID, try name
    }

    if (!category) {
        category = await Category.findOne({ name: req.params.id });
    }

    if (category) {
        await Category.deleteOne({ _id: category._id });
        res.json({ message: 'Category removed' });
    } else {
        res.status(404);
        throw new Error('Category not found');
    }
});

export { getCategories, createCategory, deleteCategory };
