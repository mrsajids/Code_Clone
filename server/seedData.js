const mongoose = require('mongoose');
const Problem = require('./models/Problem');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const sampleProblems = [
  {
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.",
    difficulty: "Easy",
    category: "Array",
    tags: ["array", "hash-table"],
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
      }
    ],
    constraints: "2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9, -10^9 <= target <= 10^9, Only one valid answer exists.",
    testCases: [
      { input: "[2,7,11,15]\n9", expectedOutput: "[0,1]", isHidden: false },
      { input: "[3,2,4]\n6", expectedOutput: "[1,2]", isHidden: false },
      { input: "[3,3]\n6", expectedOutput: "[0,1]", isHidden: true }
    ],
    starterCode: {
      javascript: "var twoSum = function(nums, target) {\n    \n};",
      python: "def twoSum(self, nums, target):\n    pass",
      java: "public int[] twoSum(int[] nums, int target) {\n    \n}",
      cpp: "vector<int> twoSum(vector<int>& nums, int target) {\n    \n}"
    },
    status: 'Active',
    isPremium: false,
    likes: 850,
    dislikes: 25
  },
  {
    title: "Valid Parentheses",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets. Open brackets must be closed in the correct order.",
    difficulty: "Easy",
    category: "Stack",
    tags: ["string", "stack"],
    examples: [
      {
        input: 's = "()"',
        output: "true"
      },
      {
        input: 's = "()[]{}"',
        output: "true"
      },
      {
        input: 's = "(]"',
        output: "false"
      }
    ],
    constraints: "1 <= s.length <= 10^4, s consists of parentheses only '()[]{}'.",
    testCases: [
      { input: '"()"', expectedOutput: "true", isHidden: false },
      { input: '"()[]{}"', expectedOutput: "true", isHidden: false },
      { input: '"(]"', expectedOutput: "false", isHidden: false },
      { input: '"([)]"', expectedOutput: "false", isHidden: true },
      { input: '"{[]}"', expectedOutput: "true", isHidden: true }
    ],
    starterCode: {
      javascript: "var isValid = function(s) {\n    \n};",
      python: "def isValid(self, s):\n    pass",
      java: "public boolean isValid(String s) {\n    \n}",
      cpp: "bool isValid(string s) {\n    \n}"
    },
    status: 'Active',
    isPremium: false,
    likes: 720,
    dislikes: 15
  },
  {
    title: "Longest Substring Without Repeating Characters",
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    difficulty: "Medium",
    category: "String",
    tags: ["hash-table", "string", "sliding-window"],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The answer is "abc", with the length of 3.'
      },
      {
        input: 's = "bbbbb"',
        output: "1",
        explanation: 'The answer is "b", with the length of 1.'
      }
    ],
    constraints: "0 <= s.length <= 5 * 10^4, s consists of English letters, digits, symbols and spaces.",
    testCases: [
      { input: '"abcabcbb"', expectedOutput: "3", isHidden: false },
      { input: '"bbbbb"', expectedOutput: "1", isHidden: false },
      { input: '"pwwkew"', expectedOutput: "3", isHidden: true }
    ],
    starterCode: {
      javascript: "var lengthOfLongestSubstring = function(s) {\n    \n};",
      python: "def lengthOfLongestSubstring(self, s):\n    pass",
      java: "public int lengthOfLongestSubstring(String s) {\n    \n}",
      cpp: "int lengthOfLongestSubstring(string s) {\n    \n}"
    },
    status: 'Active',
    isPremium: true,
    likes: 650,
    dislikes: 30
  }
];

const sampleUser = {
  username: 'admin',
  email: 'admin@example.com',
  password: 'password123',
  profile: {
    firstName: 'Admin',
    lastName: 'User',
    bio: 'Platform administrator and coding enthusiast'
  },
  solvedProblems: [],
  stats: {
    totalSolved: 0,
    totalAttempted: 0,
    byDifficulty: {
      easy: 0,
      medium: 0,
      hard: 0
    }
  },
  preferences: {
    theme: 'system',
    language: 'javascript'
  }
};

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    await Problem.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create sample user
    const user = new User(sampleUser);
    await user.save();
    console.log('Created sample user');

    // Create sample problems
    for (const problemData of sampleProblems) {
      const problem = new Problem(problemData);
      await problem.save();
      console.log(`Created problem: ${problem.title}`);
    }

    console.log('Database seeded successfully!');
    console.log('\nSample login credentials:');
    console.log('Email: admin@example.com');
    console.log('Password: password123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeder
seedDatabase();
