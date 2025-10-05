import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Code, Users, Trophy, TrendingUp, ArrowRight, Zap, Target, BookOpen, CheckCircle } from 'lucide-react';
import axios from 'axios';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const { isDark } = useTheme();
  const [stats, setStats] = useState({
    total: 0,
    byDifficulty: { easy: 0, medium: 0, hard: 0 }
  });
  const [recentProblems, setRecentProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsResponse, problemsResponse] = await Promise.all([
          axios.get('/api/problems/stats/overview'),
          axios.get('/api/problems?limit=5&sortBy=createdAt&sortOrder=desc')
        ]);
        
        setStats(statsResponse.data);
        setRecentProblems(problemsResponse.data.problems);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'text-success-600';
      case 'medium': return 'text-warning-600';
      case 'hard': return 'text-danger-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-20 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-blue-500/10 rounded-full blur-xl"></div>
          <div className="absolute top-32 right-20 w-32 h-32 bg-purple-500/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-20 left-1/3 w-24 h-24 bg-pink-500/10 rounded-full blur-xl"></div>
        </div>

        <div className="relative">
          <h1 className="text-6xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Master Coding
            </span>
            <br />
            <span className="text-gray-900 dark:text-gray-100">Interviews</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-12 max-w-4xl mx-auto leading-relaxed">
            Practice coding problems, improve your skills, and prepare for technical interviews 
            with our comprehensive collection of programming challenges.
          </p>
          
          {!isAuthenticated ? (
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link to="/register">
                <button className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <span className="relative z-10">Get Started Free</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              </Link>
              <Link to="/problems">
                <button className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300">
                  Browse Problems
                </button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link to="/problems">
                <button className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <span className="relative z-10">Continue Practicing</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              </Link>
              <Link to="/submissions">
                <button className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300">
                  View Progress
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-20">
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
              <Code className="h-8 w-8 text-white" />
            </div>
            <TrendingUp className="h-6 w-6 text-gray-400 group-hover:text-blue-500 transition-colors" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {loading ? (
              <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-8 w-16 rounded"></div>
            ) : (
              stats.total
            )}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Total Problems</p>
        </div>
        
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <div className="text-green-500 text-sm font-semibold bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
              Easy
            </div>
          </div>
          <h3 className="text-3xl font-bold text-green-600 mb-2">
            {loading ? (
              <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-8 w-16 rounded"></div>
            ) : (
              stats.byDifficulty.easy || 0
            )}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Beginner Friendly</p>
        </div>
        
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-xl">
              <Target className="h-8 w-8 text-white" />
            </div>
            <div className="text-yellow-600 text-sm font-semibold bg-yellow-100 dark:bg-yellow-900/30 px-2 py-1 rounded-full">
              Medium
            </div>
          </div>
          <h3 className="text-3xl font-bold text-yellow-600 mb-2">
            {loading ? (
              <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-8 w-16 rounded"></div>
            ) : (
              stats.byDifficulty.medium || 0
            )}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Intermediate Level</p>
        </div>
        
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-red-500 to-pink-600 rounded-xl">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <div className="text-red-600 text-sm font-semibold bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-full">
              Hard
            </div>
          </div>
          <h3 className="text-3xl font-bold text-red-600 mb-2">
            {loading ? (
              <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-8 w-16 rounded"></div>
            ) : (
              stats.byDifficulty.hard || 0
            )}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Expert Challenge</p>
        </div>
      </div>

      {/* User Stats (if authenticated) */}
      {isAuthenticated && user && (
        <div className="card p-6 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Progress</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <Trophy className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{user.stats?.totalSolved || 0}</p>
              <p className="text-gray-600">Solved</p>
            </div>
            <div className="text-center">
              <TrendingUp className="h-8 w-8 text-success-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{user.stats?.acceptanceRate?.toFixed(1) || 0}%</p>
              <p className="text-gray-600">Acceptance Rate</p>
            </div>
            <div className="text-center">
              <Users className="h-8 w-8 text-warning-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{user.stats?.totalSubmissions || 0}</p>
              <p className="text-gray-600">Submissions</p>
            </div>
            <div className="text-center">
              <Code className="h-8 w-8 text-gray-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {(user.stats?.easySolved || 0) + (user.stats?.mediumSolved || 0) + (user.stats?.hardSolved || 0)}
              </p>
              <p className="text-gray-600">Total Solved</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Problems */}
      <div className="card p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Recent Problems</h2>
          <Link 
            to="/problems" 
            className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
          >
            View All <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </div>
        
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : recentProblems.length > 0 ? (
          <div className="space-y-4">
            {recentProblems.map((problem) => (
              <div key={problem._id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <Link 
                    to={`/problems/${problem._id}`}
                    className="text-lg font-medium text-gray-900 hover:text-primary-600"
                  >
                    {problem.title}
                  </Link>
                  <p className="text-gray-600 text-sm mt-1">{problem.category}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)} bg-opacity-10`}>
                    {problem.difficulty}
                  </span>
                  <span className="text-gray-500 text-sm">
                    {problem.acceptanceRate?.toFixed(1) || 0}% acceptance
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No problems available yet.</p>
        )}
      </div>

      {/* Features Section */}
      <div className="py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Why Choose CodeClone?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="h-16 w-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Code className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Interactive Code Editor
            </h3>
            <p className="text-gray-600">
              Write and test your code with our built-in Monaco editor supporting multiple programming languages.
            </p>
          </div>
          
          <div className="text-center">
            <div className="h-16 w-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="h-8 w-8 text-success-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Track Progress
            </h3>
            <p className="text-gray-600">
              Monitor your coding journey with detailed statistics and submission history.
            </p>
          </div>
          
          <div className="text-center">
            <div className="h-16 w-16 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="h-8 w-8 text-warning-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Difficulty Levels
            </h3>
            <p className="text-gray-600">
              Problems ranging from beginner-friendly to advanced challenges for all skill levels.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
