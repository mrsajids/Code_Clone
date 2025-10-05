import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Search, Filter, ChevronLeft, ChevronRight, CheckCircle, Clock, Bookmark, Star, TrendingUp } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProblemsSimple = () => {
  const { user, isAuthenticated } = useAuth();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    difficulty: '',
    category: '',
    status: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });
  const [stats, setStats] = useState({
    total: 0,
    byDifficulty: { easy: 0, medium: 0, hard: 0 }
  });
  const [userProblemStatuses, setUserProblemStatuses] = useState(new Map());
  const [loadingStatuses, setLoadingStatuses] = useState(false);

  const difficulties = ['Easy', 'Medium', 'Hard'];
  const categories = ['Array', 'String', 'Dynamic Programming', 'Tree', 'Graph', 'Math', 'Greedy', 'Backtracking'];
  const statusOptions = ['Solved', 'Attempted', 'Not Attempted'];

  useEffect(() => {
    fetchProblems();
    fetchStats();
    if (isAuthenticated && user) {
      fetchUserProblemStatuses();
    }
  }, [filters, pagination.currentPage, isAuthenticated, user]);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.currentPage,
        limit: 20,
        ...(filters.search && { search: filters.search }),
        ...(filters.difficulty && { difficulty: filters.difficulty }),
        ...(filters.category && { category: filters.category })
      });

      const response = await axios.get(`/api/problems?${params}`);
      
      // Add user status to problems and apply status filter
      let problemsWithStatus = response.data.problems.map(problem => ({
        ...problem,
        userStatus: getUserProblemStatus(problem._id)
      }));

      // Apply client-side status filter if needed
      if (filters.status && isAuthenticated) {
        problemsWithStatus = problemsWithStatus.filter(problem => 
          getUserProblemStatus(problem._id) === filters.status
        );
      }

      setProblems(problemsWithStatus);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching problems:', error);
      toast.error('Failed to fetch problems');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/problems/stats/overview');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUserProblemStatuses = async () => {
    if (!user) return;
    
    try {
      setLoadingStatuses(true);
      const response = await axios.get(`/api/submissions/user/${user._id}/status`);
      console.log('User problem statuses response:', response.data); // Debug log
      const statusMap = new Map();
      response.data.problemStatuses.forEach(status => {
        statusMap.set(status.problemId._id, status);
      });
      setUserProblemStatuses(statusMap);
      console.log('Status map created:', statusMap); // Debug log
    } catch (error) {
      console.error('Error fetching user problem statuses:', error);
    } finally {
      setLoadingStatuses(false);
    }
  };

  const getUserProblemStatus = (problemId) => {
    if (!isAuthenticated || !user) return 'Not Attempted';
    
    const status = userProblemStatuses.get(problemId);
    return status ? status.status : 'Not Attempted';
  };

  const getUserProblemInfo = (problemId) => {
    if (!isAuthenticated || !user) return null;
    
    return userProblemStatuses.get(problemId);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setFilters({ search: '', difficulty: '', category: '', status: '' });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'hard': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Solved':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'Attempted':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <div className="h-5 w-5 rounded-full border-2 border-gray-300"></div>;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Solved': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'Attempted': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Practice Problems
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Master coding interviews with our curated collection of problems
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Problems</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Easy</p>
              <p className="text-3xl font-bold text-green-600">{stats.byDifficulty.easy || 0}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Medium</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.byDifficulty.medium || 0}</p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Hard</p>
              <p className="text-3xl font-bold text-red-600">{stats.byDifficulty.hard || 0}</p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <Star className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
        <div className={`grid grid-cols-1 ${isAuthenticated ? 'md:grid-cols-5' : 'md:grid-cols-4'} gap-4 mb-4`}>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search problems..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          {/* Difficulty Filter */}
          <select
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filters.difficulty}
            onChange={(e) => handleFilterChange('difficulty', e.target.value)}
          >
            <option value="">All Difficulties</option>
            {difficulties.map(diff => (
              <option key={diff} value={diff}>{diff}</option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Status Filter */}
          {isAuthenticated && (
            <select
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Status</option>
              {statusOptions.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          )}

          {/* Clear Filters */}
          <button
            onClick={clearFilters}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <Filter className="h-4 w-4" />
            <span>Clear</span>
          </button>
        </div>

        {/* Active Filters */}
        {(filters.search || filters.difficulty || filters.category) && (
          <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">Active filters:</span>
            {filters.search && (
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm">
                "{filters.search}"
              </span>
            )}
            {filters.difficulty && (
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm">
                {filters.difficulty}
              </span>
            )}
            {filters.category && (
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm">
                {filters.category}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Problems List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-6">
            <div className="space-y-4">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="animate-pulse flex items-center space-x-4 p-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        ) : problems.length > 0 ? (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {problems.map((problem, index) => (
              <div key={problem._id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    {/* Status Icon */}
                    <div className="flex-shrink-0 relative">
                      {getStatusIcon(getUserProblemStatus(problem._id))}
                      {getUserProblemInfo(problem._id)?.isBookmarked && (
                        <Bookmark className="h-3 w-3 text-yellow-500 fill-current absolute -top-1 -right-1" />
                      )}
                    </div>

                    {/* Problem Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <Link
                          to={`/problems/${problem._id}`}
                          className="text-lg font-semibold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {index + 1 + (pagination.currentPage - 1) * 20}. {problem.title}
                        </Link>
                        {problem.isPremium && (
                          <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 text-xs font-medium rounded">
                            Premium
                          </span>
                        )}
                        {/* Difficulty Badge */}
                        <span className={`px-2 py-1 text-xs font-medium rounded border ${getDifficultyColor(problem.difficulty)}`}>
                          {problem.difficulty}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                        <span>{problem.category}</span>
                        <span>•</span>
                        <span>{problem.acceptanceRate?.toFixed(1) || 0}% acceptance</span>
                        {getUserProblemInfo(problem._id)?.totalAttempts > 0 && (
                          <>
                            <span>•</span>
                            <span>{getUserProblemInfo(problem._id).totalAttempts} attempts</span>
                          </>
                        )}
                        {problem.tags && problem.tags.length > 0 && (
                          <>
                            <span>•</span>
                            <div className="flex space-x-1">
                              {problem.tags.slice(0, 2).map((tag, i) => (
                                <span key={i} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-xs">
                                  {tag}
                                </span>
                              ))}
                              {problem.tags.length > 2 && (
                                <span className="text-gray-500 text-xs">+{problem.tags.length - 2}</span>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status & Actions */}
                  <div className="flex items-center space-x-4">
                    {/* Status Badge */}
                    {isAuthenticated && (
                      loadingStatuses ? (
                        <span className="px-3 py-1 text-sm font-medium rounded border bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600">
                          Loading...
                        </span>
                      ) : (
                        <span className={`px-3 py-1 text-sm font-medium rounded border ${
                          getUserProblemStatus(problem._id) === 'Solved' ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700' :
                          getUserProblemStatus(problem._id) === 'Attempted' ? 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700' :
                          'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600'
                        }`}>
                          {getUserProblemStatus(problem._id)}
                        </span>
                      )
                    )}
                    
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                        <Bookmark className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-yellow-600 transition-colors">
                        <Star className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Filter className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No problems found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Try adjusting your filters or search terms
            </p>
            <button onClick={clearFilters} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2">
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 1}
            className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
            const page = i + Math.max(1, pagination.currentPage - 2);
            if (page > pagination.totalPages) return null;
            
            return (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-2 rounded-lg border transition-colors ${
                  page === pagination.currentPage
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {page}
              </button>
            );
          })}
          
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage === pagination.totalPages}
            className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ProblemsSimple;
