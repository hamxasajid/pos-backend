import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
        default: 0,
    },
    // Adding requested fields
    costPrice: {
        type: Number,
        default: 0,
    },
    sellingPrice: {
        type: Number,
        required: true,
        default: 0,
    },
    stock: {
        type: Number,
        required: true,
        default: 0,
    },
    discountType: {
        type: String, // percentage | flat | none
        enum: ['percentage', 'flat', 'none'],
        default: 'none'
    },
    discountValue: {
        type: Number,
        default: 0
    },
    description: {
        type: String,
        default: ''
    },
    lowStockAlert: {
        type: Number,
        default: 5
    },
    isActive: {
        type: Boolean,
        default: true
    },
    image: {
        type: String,
        required: false,
        default: '',
    },
}, {
    timestamps: true,
});

productSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        delete ret._id;
    }
});

const Product = mongoose.model('Product', productSchema);
export default Product;
