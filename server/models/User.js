
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    minlength: 3,
    maxlength: 30,
    required: true
  },

  email: {
    type: String,
    required: true,
    maxlength: 50,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["farmer", "customer", "admin"],
    required: true
  },

  phone: {
    type: String,
    default: ""
  },

  address: {
    type: String,
    default: ""
  },

  profileImage: {
    type: String,
    default: ""
  },

  resetOTPHash: {
    type: String,
    default: ""
  },
  
  resetOTPExpiry: {
    type: Date,
    default: null
  },

  isActive: {
    type: Boolean,
    default: true
  }

}, { timestamps: true});

const User = mongoose.model("User", userSchema);

module.exports = User;
