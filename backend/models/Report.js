const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  issue: { type: String, required: true },
  wasteType: String,
  location: String,
  image: String,
  status: {
    type: String,
    default: "Under Review",
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
}, { timestamps: true });

module.exports = mongoose.model("Report", reportSchema);
