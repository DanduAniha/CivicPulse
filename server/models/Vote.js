const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  complaint: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Compound unique index: one vote per user per complaint
voteSchema.index({ user: 1, complaint: 1 }, { unique: true });

// Indexes for querying
voteSchema.index({ complaint: 1 });
voteSchema.index({ user: 1 });

module.exports = mongoose.model('Vote', voteSchema);
