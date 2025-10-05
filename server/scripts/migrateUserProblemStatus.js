const mongoose = require('mongoose');
const User = require('../models/User');
const Problem = require('../models/Problem');
const UserProblemStatus = require('../models/UserProblemStatus');
const Submission = require('../models/Submission');
const dotenv = require('dotenv');

dotenv.config();

const migrateUserProblemStatus = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');
    console.log('Starting migration of user problem statuses...');

    // Get all users with solved problems
    const users = await User.find({ 'solvedProblems.0': { $exists: true } });
    console.log(`Found ${users.length} users with solved problems`);

    let migratedCount = 0;
    let skippedCount = 0;

    for (const user of users) {
      console.log(`\nProcessing user: ${user.username} (${user._id})`);
      
      for (const solvedProblem of user.solvedProblems) {
        try {
          // Check if UserProblemStatus already exists
          const existingStatus = await UserProblemStatus.findOne({
            userId: user._id,
            problemId: solvedProblem.problemId
          });

          if (existingStatus) {
            console.log(`  Skipping ${solvedProblem.problemId} - already exists`);
            skippedCount++;
            continue;
          }

          // Get problem details
          const problem = await Problem.findById(solvedProblem.problemId);
          if (!problem) {
            console.log(`  Problem ${solvedProblem.problemId} not found, skipping`);
            continue;
          }

          // Get user's submissions for this problem
          const submissions = await Submission.find({
            userId: user._id.toString(),
            problemId: solvedProblem.problemId
          }).sort({ createdAt: -1 });

          // Create UserProblemStatus
          const userProblemStatus = new UserProblemStatus({
            userId: user._id,
            problemId: solvedProblem.problemId,
            status: solvedProblem.status,
            difficulty: problem.difficulty,
            totalAttempts: submissions.length,
            firstAttemptAt: submissions.length > 0 ? submissions[submissions.length - 1].createdAt : solvedProblem.solvedAt,
            lastAttemptAt: submissions.length > 0 ? submissions[0].createdAt : solvedProblem.solvedAt,
            solvedAt: solvedProblem.status === 'Solved' ? solvedProblem.solvedAt : null
          });

          // Set best and latest submissions
          if (submissions.length > 0) {
            userProblemStatus.latestSubmissionId = submissions[0]._id;
            
            // Find best submission (accepted with lowest runtime)
            const acceptedSubmissions = submissions.filter(s => s.status === 'Accepted');
            if (acceptedSubmissions.length > 0) {
              const bestSubmission = acceptedSubmissions.reduce((best, current) => 
                current.runtime < best.runtime ? current : best
              );
              userProblemStatus.bestSubmissionId = bestSubmission._id;
            }
          }

          await userProblemStatus.save();
          console.log(`  ✓ Migrated ${problem.title} (${solvedProblem.status})`);
          migratedCount++;

        } catch (error) {
          console.error(`  ✗ Error migrating problem ${solvedProblem.problemId}:`, error.message);
        }
      }
    }

    console.log('\n=== Migration Summary ===');
    console.log(`Migrated: ${migratedCount} problem statuses`);
    console.log(`Skipped: ${skippedCount} existing statuses`);
    console.log('Migration completed successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

// Run the migration
if (require.main === module) {
  migrateUserProblemStatus();
}

module.exports = migrateUserProblemStatus;
