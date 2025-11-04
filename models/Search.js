const mongoose = require("mongoose");

const searchSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  term: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },

  timestamp: {
    type: Date,
    default: Date.now,
  },
});

searchSchema.index({ userId: 1, timestamp: -1 });
searchSchema.index({ term: 1 });

const Search = mongoose.model("Search", searchSchema);

module.exports = Search;
