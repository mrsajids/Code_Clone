const express = require('express');
const router = express.Router();
const Problem = require('../models/Problem');
const { body, validationResult } = require('express-validator');

// GET /api/problems - Get all problems with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      difficulty, 
      category, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    
    // Add filters
    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = new RegExp(category, 'i');
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') }
      ];
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const problems = await Problem.find(query)
      .select('-testCases') // Exclude test cases from list view
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Problem.countDocuments(query);

    res.json({
      problems,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching problems:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/problems/:id - Get a specific problem
router.get('/:id', async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }
    
    // Don't send hidden test cases to frontend
    const problemData = problem.toObject();
    problemData.testCases = problemData.testCases.filter(tc => !tc.isHidden);
    
    res.json(problemData);
  } catch (error) {
    console.error('Error fetching problem:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/problems/:id/like - Like/Unlike a problem
router.post('/:id/like', async (req, res) => {
  try {
    const { action } = req.body; // 'like' or 'unlike'
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    if (action === 'like') {
      problem.likes += 1;
    } else if (action === 'unlike') {
      problem.likes = Math.max(0, problem.likes - 1);
    }

    await problem.save();
    res.json({ likes: problem.likes, dislikes: problem.dislikes });
  } catch (error) {
    console.error('Error updating problem likes:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/problems/:id/dislike - Dislike/Undislike a problem
router.post('/:id/dislike', async (req, res) => {
  try {
    const { action } = req.body; // 'dislike' or 'undislike'
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    if (action === 'dislike') {
      problem.dislikes += 1;
    } else if (action === 'undislike') {
      problem.dislikes = Math.max(0, problem.dislikes - 1);
    }

    await problem.save();
    res.json({ likes: problem.likes, dislikes: problem.dislikes });
  } catch (error) {
    console.error('Error updating problem dislikes:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/problems - Create a new problem
router.post('/', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty'),
  body('category').trim().notEmpty().withMessage('Category is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const problem = new Problem(req.body);
    await problem.save();
    
    res.status(201).json(problem);
  } catch (error) {
    console.error('Error creating problem:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/problems/:id - Update a problem
router.put('/:id', [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const problem = await Problem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    res.json(problem);
  } catch (error) {
    console.error('Error updating problem:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/problems/:id - Delete a problem
router.delete('/:id', async (req, res) => {
  try {
    const problem = await Problem.findByIdAndDelete(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }
    
    res.json({ message: 'Problem deleted successfully' });
  } catch (error) {
    console.error('Error deleting problem:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/problems/stats/overview - Get problems statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Problem.aggregate([
      {
        $group: {
          _id: '$difficulty',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Problem.countDocuments();
    
    res.json({
      total,
      byDifficulty: stats.reduce((acc, stat) => {
        acc[stat._id.toLowerCase()] = stat.count;
        return acc;
      }, {})
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
