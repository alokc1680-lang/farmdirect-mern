
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },

    // Payment details
    paymentMethod: {
        type: String,
        enum: ["COD", "RAZORPAY"],
        default: "COD"
    },

    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending"
    },

    razorpayOrderId: {
        type: String,
        default: ""
    },

    razorpayPaymentId: {
        type: String,
        default: ""
    },

    razorpaySignature: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: [
            "pending",
            "accepted",
            "processing",
            "shipped",
            "completed",
            "rejected",
            "cancelled"
        ],
        default: "pending"
    },

    cancellationReason: {
        type: String,
        default: ""
    },

    cancellationRequested: {
        type: Boolean,
        default: false
    },

    cancellationRequestStatus: {
        type: String,
        enum: ["none", "pending", "approved", "rejected"],
        default: "none"
    }

}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
