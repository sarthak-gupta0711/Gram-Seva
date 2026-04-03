const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow anonymous messages
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  response: {
    type: String,
    required: true,
    trim: true
  },
  context: {
    currentPage: String,
    userRole: String,
    sessionId: String
  },
  suggestions: [{
    type: String,
    trim: true
  }],
  isResolved: {
    type: Boolean,
    default: false
  },
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    helpful: { type: Boolean }, // true for thumbs up, false for thumbs down
    comment: { type: String },
    submittedAt: { type: Date },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  metadata: {
    responseTime: Number, // in milliseconds
    source: {
      type: String,
      enum: ['ai', 'predefined', 'fallback'],
      default: 'predefined'
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
chatMessageSchema.index({ userId: 1, createdAt: -1 });
chatMessageSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
