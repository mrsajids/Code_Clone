const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const User = require('../models/User');
const UserProblemStatus = require('../models/UserProblemStatus');
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Simple code execution simulator - COMMENTED OUT FOR DEVELOPMENT
// Just save the solution and mark as solved
const executeCode = async (code, language, testCases) => {
  // DEVELOPMENT MODE: Skip actual code execution and always mark as solved
  // This allows you to save solutions and test the UI without implementing a code runner
  
  const results = {
    status: 'Accepted', // Always mark as accepted for development
    runtime: Math.floor(Math.random() * 100) + 10, // Random runtime 10-110ms
    memory: Math.floor(Math.random() * 50) + 10, // Random memory 10-60MB
    testCasesPassed: testCases.length, // All test cases pass
    totalTestCases: testCases.length,
    errorMessage: null
  };

  // COMMENTED OUT: Actual test case execution
  /*
  // Simulate test case execution
  for (let i = 0; i < testCases.length; i++) {
    // Simple simulation - 80% chance of passing each test case
    if (Math.random() > 0.2) {
      results.testCasesPassed++;
    } else {
      results.status = 'Wrong Answer';
      results.errorMessage = `Test case ${i + 1} failed`;
      break;
    }
  }

  // Simulate other possible outcomes
  const randomOutcome = Math.random();
  if (randomOutcome < 0.05) {
    results.status = 'Time Limit Exceeded';
    results.errorMessage = 'Your solution exceeded the time limit';
  } else if (randomOutcome < 0.1) {
    results.status = 'Runtime Error';
    results.errorMessage = 'Runtime error occurred during execution';
  } else if (randomOutcome < 0.12) {
    results.status = 'Compilation Error';
    results.errorMessage = 'Code compilation failed';
  }
  */

  return results;
};

// POST /api/submissions - Submit code for a problem
router.post('/', auth, [
  body('problemId').notEmpty().withMessage('Problem ID is required'),
  body('code').notEmpty().withMessage('Code is required'),
  body('language').isIn(['javascript', 'python', 'java', 'cpp']).withMessage('Invalid language')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { problemId, code, language } = req.body;
    const userId = req.user._id;

    // Check if problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    // DEVELOPMENT MODE: Skip code execution, just save the solution
    const executionResult = await executeCode(code, language, problem.testCases || []);

    // Create submission record
    const submission = new Submission({
      problemId,
      userId,
      code,
      language,
      status: executionResult.status,
      runtime: executionResult.runtime,
      memory: executionResult.memory,
      testCasesPassed: executionResult.testCasesPassed,
      totalTestCases: executionResult.totalTestCases,
      errorMessage: executionResult.errorMessage
    });

    await submission.save();

    // Update problem statistics
    problem.totalSubmissions += 1;
    if (executionResult.status === 'Accepted') {
      problem.acceptedSubmissions += 1;
    }
    problem.acceptanceRate = (problem.acceptedSubmissions / problem.totalSubmissions) * 100;
    await problem.save();

    // Update user's problem status using new UserProblemStatus model
    let userProblemStatus = await UserProblemStatus.findOne({ userId, problemId });
    
    if (!userProblemStatus) {
      // First attempt for this problem
      userProblemStatus = new UserProblemStatus({
        userId,
        problemId,
        difficulty: problem.difficulty,
        status: 'Solved', // Always mark as solved in development mode
        totalAttempts: 1,
        firstAttemptAt: new Date(),
        lastAttemptAt: new Date(),
        latestSubmissionId: submission._id
      });
      
      // Always mark as solved in development mode
      userProblemStatus.solvedAt = new Date();
      userProblemStatus.bestSubmissionId = submission._id;
    } else {
      // Update existing status
      userProblemStatus.totalAttempts += 1;
      userProblemStatus.lastAttemptAt = new Date();
      userProblemStatus.latestSubmissionId = submission._id;
      
      // Always mark as solved and update best submission in development mode
      if (userProblemStatus.status !== 'Solved') {
        userProblemStatus.status = 'Solved';
        userProblemStatus.solvedAt = new Date();
      }
      // Always update best submission to latest in development mode
      userProblemStatus.bestSubmissionId = submission._id;
    }
    
    await userProblemStatus.save();

    // Update user's legacy solvedProblems array for backward compatibility
    const user = await User.findById(userId);
    const existingProblem = user.solvedProblems.find(p => p.problemId.toString() === problemId);
    
    // Always mark as solved in development mode
    if (existingProblem) {
      existingProblem.status = 'Solved';
      existingProblem.solvedAt = new Date();
    } else {
      user.solvedProblems.push({
        problemId,
        difficulty: problem.difficulty,
        status: 'Solved',
        solvedAt: new Date()
      });
    }

    // Update user stats
    const solvedCount = user.solvedProblems.filter(p => p.status === 'Solved').length;
    const attemptedCount = user.solvedProblems.filter(p => p.status === 'Attempted').length;
    
    user.stats = {
      totalSolved: solvedCount,
      totalAttempted: attemptedCount,
      byDifficulty: {
        easy: user.solvedProblems.filter(p => p.status === 'Solved' && p.difficulty === 'Easy').length,
        medium: user.solvedProblems.filter(p => p.status === 'Solved' && p.difficulty === 'Medium').length,
        hard: user.solvedProblems.filter(p => p.status === 'Solved' && p.difficulty === 'Hard').length
      }
    };

    await user.save();

    res.status(201).json({
      submissionId: submission._id,
      status: executionResult.status,
      runtime: executionResult.runtime,
      memory: executionResult.memory,
      testCasesPassed: executionResult.testCasesPassed,
      totalTestCases: executionResult.totalTestCases,
      errorMessage: executionResult.errorMessage,
      userStatus: 'Solved' // Always mark as solved in development mode
    });
  } catch (error) {
    console.error('Error submitting code:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/submissions/:userId - Get user's submissions
router.get('/user/:userId', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, problemId } = req.query;
    const query = { userId: req.params.userId };

    if (status) query.status = status;
    if (problemId) query.problemId = problemId;

    const submissions = await Submission.find(query)
      .populate('problemId', 'title difficulty')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Submission.countDocuments(query);

    res.json({
      submissions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/submissions/:id - Get specific submission details
router.get('/:id', async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('problemId', 'title difficulty description');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    res.json(submission);
  } catch (error) {
    console.error('Error fetching submission:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/submissions/problem/:problemId - Get submissions for a specific problem
router.get('/problem/:problemId', async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = { problemId: req.params.problemId };

    if (status) query.status = status;

    const submissions = await Submission.find(query)
      .select('-code') // Don't include code in list view
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Submission.countDocuments(query);

    res.json({
      submissions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching problem submissions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/submissions/user/:userId/problem/:problemId - Get user's submissions for a specific problem
router.get('/user/:userId/problem/:problemId', async (req, res) => {
  try {
    const { userId, problemId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const submissions = await Submission.find({ userId, problemId })
      .populate('problemId', 'title difficulty')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Submission.countDocuments({ userId, problemId });
    
    // Get user's problem status
    const userProblemStatus = await UserProblemStatus.findOne({ userId, problemId })
      .populate('bestSubmissionId')
      .populate('latestSubmissionId');

    res.json({
      submissions,
      userProblemStatus,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching user problem submissions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/submissions/user/:userId/status - Get user's problem status overview
router.get('/user/:userId/status', async (req, res) => {
  try {
    const { userId } = req.params;
    const { difficulty, status, page = 1, limit = 20 } = req.query;
    
    const query = { userId };
    if (difficulty) query.difficulty = difficulty;
    if (status) query.status = status;

    const problemStatuses = await UserProblemStatus.find(query)
      .populate('problemId', 'title difficulty category tags')
      .populate('bestSubmissionId', 'status runtime memory createdAt')
      .populate('latestSubmissionId', 'status runtime memory createdAt')
      .sort({ lastAttemptAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await UserProblemStatus.countDocuments(query);
    
    // Get stats
    const stats = await UserProblemStatus.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalProblems: { $sum: 1 },
          solved: { $sum: { $cond: [{ $eq: ['$status', 'Solved'] }, 1, 0] } },
          attempted: { $sum: { $cond: [{ $eq: ['$status', 'Attempted'] }, 1, 0] } },
          bookmarked: { $sum: { $cond: ['$isBookmarked', 1, 0] } },
          easyProblems: { $sum: { $cond: [{ $eq: ['$difficulty', 'Easy'] }, 1, 0] } },
          mediumProblems: { $sum: { $cond: [{ $eq: ['$difficulty', 'Medium'] }, 1, 0] } },
          hardProblems: { $sum: { $cond: [{ $eq: ['$difficulty', 'Hard'] }, 1, 0] } },
          easySolved: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'Solved'] }, { $eq: ['$difficulty', 'Easy'] }] }, 1, 0] } },
          mediumSolved: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'Solved'] }, { $eq: ['$difficulty', 'Medium'] }] }, 1, 0] } },
          hardSolved: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'Solved'] }, { $eq: ['$difficulty', 'Hard'] }] }, 1, 0] } }
        }
      }
    ]);

    res.json({
      problemStatuses,
      stats: stats[0] || {
        totalProblems: 0,
        solved: 0,
        attempted: 0,
        bookmarked: 0,
        easyProblems: 0,
        mediumProblems: 0,
        hardProblems: 0,
        easySolved: 0,
        mediumSolved: 0,
        hardSolved: 0
      },
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching user status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/submissions/bookmark/:problemId - Toggle bookmark status
router.post('/bookmark/:problemId', auth, async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.user._id;

    // Check if problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    let userProblemStatus = await UserProblemStatus.findOne({ userId, problemId });
    
    if (!userProblemStatus) {
      // Create new status if doesn't exist
      userProblemStatus = new UserProblemStatus({
        userId,
        problemId,
        difficulty: problem.difficulty,
        status: 'Not Attempted',
        isBookmarked: true,
        bookmarkedAt: new Date()
      });
    } else {
      // Toggle bookmark status
      userProblemStatus.isBookmarked = !userProblemStatus.isBookmarked;
      userProblemStatus.bookmarkedAt = userProblemStatus.isBookmarked ? new Date() : null;
    }

    await userProblemStatus.save();

    res.json({
      isBookmarked: userProblemStatus.isBookmarked,
      message: userProblemStatus.isBookmarked ? 'Problem bookmarked' : 'Bookmark removed'
    });
  } catch (error) {
    console.error('Error toggling bookmark:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/submissions/notes/:problemId - Update problem notes
router.put('/notes/:problemId', auth, [
  body('notes').isLength({ max: 1000 }).withMessage('Notes must be less than 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { problemId } = req.params;
    const { notes } = req.body;
    const userId = req.user._id;

    // Check if problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    let userProblemStatus = await UserProblemStatus.findOne({ userId, problemId });
    
    if (!userProblemStatus) {
      // Create new status if doesn't exist
      userProblemStatus = new UserProblemStatus({
        userId,
        problemId,
        difficulty: problem.difficulty,
        status: 'Not Attempted',
        notes
      });
    } else {
      userProblemStatus.notes = notes;
    }

    await userProblemStatus.save();

    res.json({
      notes: userProblemStatus.notes,
      message: 'Notes updated successfully'
    });
  } catch (error) {
    console.error('Error updating notes:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
