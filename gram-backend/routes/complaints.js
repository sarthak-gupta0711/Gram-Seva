const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");

const router = express.Router();

// File upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Generate short Complaint ID
function generateComplaintId() {
  return "CMP" + Math.floor(1000 + Math.random() * 9000); // e.g., CMP1234
}

// Submit Complaint
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const { name, contact, category, description, location, urgency } = req.body;

    const complaint = new Complaint({
      complaintId: generateComplaintId(),
      name,
      contact,
      category,
      description,
      location,
      urgency,
      photo: req.file ? req.file.path : null,
      status: "Pending",
    });

    await complaint.save();
    res.json({ message: "Complaint submitted successfully", complaint });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Complaint by ID (for tracking)
router.get("/:complaintId", async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ complaintId: req.params.complaintId });
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Get all complaints
router.get("/", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update status or assign volunteer
router.put("/:id", async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    const id = req.params.id;

    console.log("[PUT /api/complaints/:id]", { id, body: req.body });

    // Build a robust filter to match either by _id (when valid) or by complaintId
    const isObjectId = mongoose.Types.ObjectId.isValid(id);
    const filter = isObjectId
      ? { $or: [{ _id: new mongoose.Types.ObjectId(id) }, { complaintId: id }] }
      : { complaintId: id };

    const update = {};
    if (typeof status === 'string') update.status = status;
    if (typeof assignedTo !== 'undefined') update.assignedTo = assignedTo;

    const complaint = await Complaint.findOneAndUpdate(filter, update, { new: true });

    if (!complaint) {
      console.warn("[PUT /api/complaints/:id] Complaint not found", { id, filter });
      return res.status(404).json({ message: "Complaint not found for given id", id });
    }

    res.json({ message: "Complaint updated", complaint });
  } catch (err) {
    console.error("[PUT /api/complaints/:id] Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Analytics endpoint
router.get("/analytics", async (req, res) => {
  try {
    const complaints = await Complaint.find();
    
    // Category statistics
    const categoryStats = {};
    complaints.forEach(complaint => {
      categoryStats[complaint.category] = (categoryStats[complaint.category] || 0) + 1;
    });
    
    const totalComplaints = complaints.length;
    const categoryStatsArray = Object.entries(categoryStats).map(([category, count]) => ({
      category,
      count,
      percentage: Math.round((count / totalComplaints) * 100)
    }));

    // Response time by category (mock data for now)
    const responseTimeByCategory = [
      { category: "Water", avgTime: 2.1 },
      { category: "Electricity", avgTime: 3.2 },
      { category: "Roads", avgTime: 4.8 },
      { category: "Healthcare", avgTime: 1.5 },
      { category: "Education", avgTime: 3.0 },
      { category: "Sanitation", avgTime: 3.2 },
      { category: "Safety", avgTime: 1.8 },
      { category: "Environment", avgTime: 2.4 }
    ];

    res.json({
      categoryStats: categoryStatsArray,
      responseTimeByCategory,
      totalComplaints,
      pendingCount: complaints.filter(c => c.status === "Pending").length,
      resolvedCount: complaints.filter(c => c.status === "Resolved").length,
      inProgressCount: complaints.filter(c => c.status === "In Progress").length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
