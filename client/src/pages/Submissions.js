import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Clock, MemoryStick, CheckCircle, XCircle, AlertCircle, Filter } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Submissions = () => {
  const { isAuthenticated, user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    language: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });

  const statusOptions = ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compilation Error'];
  const languageOptions = ['javascript', 'python', 'java', 'cpp'];

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchSubmissions();
    }
  }, [isAuthenticated, user, filters, pagination.currentPage]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.currentPage,
        limit: 20,
        ...filters
      });

      const response = await axios.get(`/api/submissions/user/${user.id}?${params}`);
      setSubmissions(response.data.submissions);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast.error('Failed to fetch submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Accepted':
        return <CheckCircle className="h-5 w-5 text-success-600" />;
      case 'Wrong Answer':
      case 'Runtime Error':
      case 'Compilation Error':
        return <XCircle className="h-5 w-5 text-danger-600" />;
      case 'Time Limit Exceeded':
        return <Clock className="h-5 w-5 text-warning-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Accepted':
        return 'text-success-600 bg-success-50';
      case 'Wrong Answer':
      case 'Runtime Error':
      case 'Compilation Error':
        return 'text-danger-600 bg-danger-50';
      case 'Time Limit Exceeded':
        return 'text-warning-600 bg-warning-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const clearFilters = () => {
    setFilters({ status: '', language: '' });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Submissions</h1>
        <p className="text-gray-600">
          Track your coding progress and submission history
        </p>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              className="input"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              {statusOptions.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
            <select
              className="input"
              value={filters.language}
              onChange={(e) => handleFilterChange('language', e.target.value)}
            >
              <option value="">All Languages</option>
              {languageOptions.map(lang => (
                <option key={lang} value={lang}>
                  {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Active Filters */}
        {(filters.status || filters.language) && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t">
            <span className="text-sm text-gray-600">Active filters:</span>
            {filters.status && (
              <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-sm">
                {filters.status}
              </span>
            )}
            {filters.language && (
              <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-sm">
                {filters.language.charAt(0).toUpperCase() + filters.language.slice(1)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Summary */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">
          {loading ? 'Loading...' : `${pagination.total} submissions found`}
        </p>
      </div>

      {/* Submissions List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="h-6 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="flex space-x-4">
                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
                <div className="h-6 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          ))}
        </div>
      ) : submissions.length > 0 ? (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <div key={submission._id} className="card p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <Link
                      to={`/problems/${submission.problemId._id}`}
                      className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors"
                    >
                      {submission.problemId.title}
                    </Link>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${
                      submission.problemId.difficulty === 'Easy' ? 'difficulty-easy' :
                      submission.problemId.difficulty === 'Medium' ? 'difficulty-medium' :
                      'difficulty-hard'
                    }`}>
                      {submission.problemId.difficulty}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-6 mb-3">
                    <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${getStatusColor(submission.status)}`}>
                      {getStatusIcon(submission.status)}
                      <span className="font-medium">{submission.status}</span>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{submission.runtime}ms</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MemoryStick className="h-4 w-4" />
                        <span>{submission.memory}MB</span>
                      </div>
                      <span className="capitalize">{submission.language}</span>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    Test cases: {submission.testCasesPassed}/{submission.totalTestCases} passed
                  </div>
                  
                  {submission.errorMessage && (
                    <div className="mt-2 p-2 bg-danger-50 border border-danger-200 rounded text-sm text-danger-700">
                      {submission.errorMessage}
                    </div>
                  )}
                </div>
                
                <div className="text-right text-sm text-gray-500">
                  {formatDate(submission.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Filter className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
          <p className="text-gray-600 mb-4">
            {filters.status || filters.language 
              ? 'Try adjusting your filters or start solving problems'
              : 'Start solving problems to see your submissions here'
            }
          </p>
          <div className="flex justify-center space-x-4">
            {(filters.status || filters.language) && (
              <button onClick={clearFilters} className="btn-secondary">
                Clear Filters
              </button>
            )}
            <Link to="/problems" className="btn-primary">
              Browse Problems
            </Link>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2 mt-8">
          <button
            onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
            disabled={pagination.currentPage === 1}
            className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          
          <span className="px-4 py-2 text-sm text-gray-600">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          
          <button
            onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
            disabled={pagination.currentPage === pagination.totalPages}
            className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Submissions;
