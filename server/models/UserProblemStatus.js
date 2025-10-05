const mongoose = require('mongoose');

const userProblemStatusSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  status: {
    type: String,
    enum: ['Not Attempted', 'Attempted', 'Solved', 'Bookmarked'],
    default: 'Not Attempted'
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  // Track the best submission for this problem
  bestSubmissionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission'
  },
  // Track the latest submission for this problem
  latestSubmissionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission'
  },
  // Track all attempts
  totalAttempts: {
    type: Number,
    default: 0
  },
  // First attempt date
  firstAttemptAt: {
    type: Date
  },
  // Date when problem was solved (if solved)
  solvedAt: {
    type: Date
  },
  // Last attempt date
  lastAttemptAt: {
    type: Date
  },
  // Bookmarked status
  isBookmarked: {
    type: Boolean,
    default: false
  },
  bookmarkedAt: {
    type: Date
  },
  // Notes for the problem
  notes: {
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: true
});

// Compound index to ensure one status per user per problem
userProblemStatusSchema.index({ userId: 1, problemId: 1 }, { unique: true });

// Index for better query performance
userProblemStatusSchema.index({ userId: 1, status: 1 });
userProblemStatusSchema.index({ userId: 1, difficulty: 1 });
userProblemStatusSchema.index({ userId: 1, isBookmarked: 1 });

module.exports = mongoose.model('UserProblemStatus', userProblemStatusSchema);
