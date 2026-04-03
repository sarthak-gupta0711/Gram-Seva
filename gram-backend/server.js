const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs");
const User = require("./models/User");
require('dotenv').config();

// Ensure uploads folder exists
const dir = "./uploads";
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir);
}


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use("/uploads", express.static("uploads"));

// Keep track of database connection state
let isDbConnected = false;

// If DB is down, respond with 503 for API endpoints
app.use((req, res, next) => {
  if (!isDbConnected && req.path.startsWith('/api') && req.path !== '/api/health') {
    return res.status(503).json({
      success: false,
      error: 'Database connection is not available. Please check MongoDB URI and connection.'
    });
  }
  next();
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/gram";

// Log which DB we're connecting to (redact password)
try {
  const redactedUri = MONGODB_URI.replace(/(mongodb(?:\+srv)?:\/\/[^:]+:)([^@]+)(@)/, '$1***$3');
  console.log('Connecting to MongoDB:', redactedUri);
} catch (_) {
  console.log('Connecting to MongoDB (unable to redact URI)');
}

// New Mongoose options are defaults in v6+/8+; no need to pass deprecated options.
mongoose.connect(MONGODB_URI)
  .then(async () => {
    isDbConnected = true;
    console.log("✅ MongoDB connected");
    await initializeAdminUser();
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message || err);
    console.warn("The API will respond with 503 until MongoDB is connected.");
  });

// Routes
const complaintsRoute = require("./routes/complaints");
const authRoute = require("./routes/auth");
const chatbotRoute = require("./routes/chatbot");
app.use("/api/complaints", complaintsRoute);
app.use("/api/auth", authRoute);
app.use("/api/chatbot", chatbotRoute);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || 'development' });
});

// Initialize admin user function
async function initializeAdminUser() {
  try {
    const adminEmail = 'admin@gramseva.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (!existingAdmin) {
      const adminUser = new User({
        name: 'System Administrator',
        email: adminEmail,
        password: 'admin123',
        phone: '+91-9999999999',
        village: 'System',
        role: 'admin'
      });
      
      await adminUser.save();
      console.log('🔑 Admin user created successfully');
      console.log('📧 Email: admin@gramseva.com');
      console.log('🔒 Password: admin123');
    } else {
      console.log('✅ Admin user already exists');
    }
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  }
}

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
