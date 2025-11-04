const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  provider: {
    type: String,
    required: true,
    enum: ["google", "facebook", "github"],
  },

  providerId: {
    type: String,
    required: true,
  },

  name: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },

  avatar: {
    type: String,
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.index({ provider: 1, providerId: 1 }, { unique: true });

const User = mongoose.model("User", userSchema);

module.exports = User;
