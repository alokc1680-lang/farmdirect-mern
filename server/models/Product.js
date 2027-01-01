const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        minlength: 3,
        maxlength: 30,
        required: true
    },

    description: {
        type: String,
        required: true,
        minlength: 10,
        maxlength: 500
    },

    price: {
        type: Number,
        min: 1,
        max: 100000,
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1,
        max: 100
    },

    category: {
        type: String,
        required: true
    },


    images: {
        type: [String],
        default: []
    },


    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
})
const Product = mongoose.model("Product", productSchema);

module.exports = Product;