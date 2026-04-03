const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema({
  complaintId: { type: String, required: true, unique: true }, // short ticket number (CMP1001)
  name: { type: String, default: "Anonymous" }, // villager name
  contact: { type: String }, // phone/email (optional for notifications)
  category: { type: String, required: true }, // Water, Road, etc.
  description: { type: String, required: true },
  location: { type: String, required: true },
  photo: { type: String }, // uploaded photo path
  status: { type: String, enum: ["Pending", "In Progress", "Resolved"], default: "Pending" },
  urgency: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  assignedTo: { type: String, default: null }, // volunteer/worker name
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Auto-update updatedAt on save
ComplaintSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Complaint", ComplaintSchema);
