const mongoose = require("mongoose");

const supportSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ["open", "in-progress", "resolved", "closed"],
        default: "open"
    },
    adminReply: {
        type: String,
        trim: true,
        default: ""
    }
}, { timestamps: true });

const Support = mongoose.model("Support", supportSchema);

module.exports = Support;