import React, { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Editor from '@monaco-editor/react';
import { Play, Send, Clock, MemoryStick, CheckCircle, XCircle, AlertCircle, Bookmark } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProblemDetail = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmission, setLastSubmission] = useState(null);
  const [activeTab, setActiveTab] = useState('description');
  const [userProblemStatus, setUserProblemStatus] = useState(null);
  const [submissionHistory, setSubmissionHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [notes, setNotes] = useState('');
  const [showNotesEditor, setShowNotesEditor] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const languages = {
    javascript: {
      name: 'JavaScript',
      defaultCode: `function solution() {
    // Write your code here
    
}`
    },
    python: {
      name: 'Python',
      defaultCode: `def solution():
    # Write your code here
    pass`
    },
    java: {
      name: 'Java',
      defaultCode: `public class Solution {
    public void solution() {
        // Write your code here
        
    }
}`
    },
    cpp: {
      name: 'C++',
      defaultCode: `#include <iostream>
using namespace std;

class Solution {
public:
    void solution() {
        // Write your code here
        
    }
};`
    }
  };

  useEffect(() => {
    fetchProblem();
    if (isAuthenticated && user) {
      fetchUserProblemStatus();
      fetchSubmissionHistory();
    }
  }, [id, isAuthenticated, user]);

  useEffect(() => {
    if (problem && problem.starterCode && problem.starterCode[language]) {
      setCode(problem.starterCode[language]);
    } else {
      setCode(languages[language].defaultCode);
    }
  }, [language, problem]);

  const fetchProblem = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/problems/${id}`);
      setProblem(response.data);
      
      // Set initial code (will be overridden by saved solution if available)
      if (response.data.starterCode && response.data.starterCode.javascript) {
        setCode(response.data.starterCode.javascript);
      } else {
        setCode(languages.javascript.defaultCode);
      }
    } catch (error) {
      console.error('Error fetching problem:', error);
      toast.error('Problem not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProblemStatus = async () => {
    if (!user) return;
    
    try {
      setLoadingStatus(true);
      const response = await axios.get(`/api/submissions/user/${user._id}/problem/${id}`);
      console.log('User problem status response:', response.data); // Debug log
      setUserProblemStatus(response.data.userProblemStatus);
      if (response.data.userProblemStatus) {
        setIsBookmarked(response.data.userProblemStatus.isBookmarked || false);
        setNotes(response.data.userProblemStatus.notes || '');
      }
      
      // Load the latest solution if available
      if (response.data.submissions && response.data.submissions.length > 0) {
        const latestSubmission = response.data.submissions[0]; // First one is the latest
        if (latestSubmission.code) {
          setCode(latestSubmission.code);
          setLanguage(latestSubmission.language);
          console.log('Loaded saved solution:', latestSubmission.language);
        }
      }
    } catch (error) {
      console.error('Error fetching user problem status:', error);
    } finally {
      setLoadingStatus(false);
    }
  };

  const fetchSubmissionHistory = async () => {
    if (!user) return;
    
    try {
      setLoadingHistory(true);
      const response = await axios.get(`/api/submissions/user/${user._id}/problem/${id}`);
      setSubmissionHistory(response.data.submissions || []);
    } catch (error) {
      console.error('Error fetching submission history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to bookmark problems');
      return;
    }

    try {
      const response = await axios.post(`/api/submissions/bookmark/${id}`);
      setIsBookmarked(response.data.isBookmarked);
      toast.success(response.data.message);
      
      // Refresh user status
      await fetchUserProblemStatus();
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      toast.error('Failed to update bookmark');
    }
  };

  const handleSaveNotes = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to save notes');
      return;
    }

    try {
      const response = await axios.put(`/api/submissions/notes/${id}`, { notes });
      toast.success(response.data.message);
      setShowNotesEditor(false);
      
      // Refresh user status
      await fetchUserProblemStatus();
    } catch (error) {
      console.error('Error saving notes:', error);
      toast.error('Failed to save notes');
    }
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to submit solutions');
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code before submitting');
      return;
    }

    try {
      setSubmitting(true);
      const response = await axios.post('/api/submissions', {
        problemId: id,
        code,
        language
      });

      setLastSubmission(response.data);
      
      // Refresh user status and submission history
      await fetchUserProblemStatus();
      await fetchSubmissionHistory();
      
      if (response.data.status === 'Accepted') {
        toast.success('Solution accepted! 🎉');
      } else {
        toast.error(`Submission failed: ${response.data.status}`);
      }
    } catch (error) {
      console.error('Error submitting solution:', error);
      toast.error('Failed to submit solution');
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'text-success-600 bg-success-50 border-success-200';
      case 'medium': return 'text-warning-600 bg-warning-50 border-warning-200';
      case 'hard': return 'text-danger-600 bg-danger-50 border-danger-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Solved':
      case 'Accepted':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'Attempted':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'Wrong Answer':
      case 'Runtime Error':
      case 'Compilation Error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'Time Limit Exceeded':
        return <Clock className="h-5 w-5 text-orange-600" />;
      case 'Not Attempted':
        return <div className="h-5 w-5 rounded-full border-2 border-gray-300"></div>;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-4">
              <div className="h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="max-w-7xl mx-auto text-center py-16">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Problem Not Found</h1>
        <p className="text-gray-600">The problem you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-screen max-h-screen">
        {/* Left Panel - Problem Description */}
        <div className="flex flex-col">
          <div className="mb-6">
            <div className="flex items-center space-x-4 mb-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{problem.title}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              {isAuthenticated && loadingStatus && (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-400"></div>
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 border border-gray-200">
                    Loading...
                  </span>
                </div>
              )}
              {isAuthenticated && !loadingStatus && userProblemStatus && (
                <div className="flex items-center space-x-2">
                  {getStatusIcon(userProblemStatus.status)}
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    userProblemStatus.status === 'Solved' ? 'bg-green-100 text-green-800 border border-green-200' :
                    userProblemStatus.status === 'Attempted' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                    'bg-gray-100 text-gray-800 border border-gray-200'
                  }`}>
                    {userProblemStatus.status}
                  </span>
                </div>
              )}
              {isAuthenticated && !loadingStatus && !userProblemStatus && (
                <div className="flex items-center space-x-2">
                  <div className="h-5 w-5 rounded-full border-2 border-gray-300"></div>
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 border border-gray-200">
                    Not Attempted
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span>{problem.category}</span>
              <span>•</span>
              <span>{problem.acceptanceRate?.toFixed(1) || 0}% acceptance rate</span>
              <span>•</span>
              <span>{problem.totalSubmissions || 0} submissions</span>
              {isAuthenticated && userProblemStatus && userProblemStatus.totalAttempts > 0 && (
                <>
                  <span>•</span>
                  <span>Your attempts: {userProblemStatus.totalAttempts}</span>
                </>
              )}
              {isAuthenticated && userProblemStatus?.isBookmarked && (
                <>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Bookmark className="h-3 w-3 text-yellow-500 fill-current" />
                    <span>Bookmarked</span>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b mb-4">
            <button
              onClick={() => setActiveTab('description')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'description'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Description
            </button>
            <button
              onClick={() => setActiveTab('submissions')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'submissions'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Submissions {submissionHistory.length > 0 && `(${submissionHistory.length})`}
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'notes'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Notes
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'description' ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Problem Statement</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">{problem.description}</p>
                  </div>
                </div>

                {problem.examples && problem.examples.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Examples</h3>
                    <div className="space-y-4">
                      {problem.examples.map((example, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-2">Example {index + 1}:</h4>
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">Input:</span>
                              <code className="ml-2 bg-white dark:bg-gray-700 px-2 py-1 rounded">{example.input}</code>
                            </div>
                            <div>
                              <span className="font-medium">Output:</span>
                              <code className="ml-2 bg-white dark:bg-gray-700 px-2 py-1 rounded">{example.output}</code>
                            </div>
                            {example.explanation && (
                              <div>
                                <span className="font-medium">Explanation:</span>
                                <span className="ml-2 text-gray-700">{example.explanation}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {problem.constraints && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Constraints</h3>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{problem.constraints}</pre>
                    </div>
                  </div>
                )}

                {problem.tags && problem.tags.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {problem.tags.map((tag, index) => (
                        <span key={index} className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : activeTab === 'submissions' ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Your Submissions</h3>
                  {userProblemStatus && (
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-gray-600">Status:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        userProblemStatus.status === 'Solved' ? 'bg-green-100 text-green-800' :
                        userProblemStatus.status === 'Attempted' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {userProblemStatus.status}
                      </span>
                      <span className="text-gray-600">Attempts: {userProblemStatus.totalAttempts || 0}</span>
                    </div>
                  )}
                </div>
                
                {loadingHistory ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse card p-4">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : submissionHistory.length > 0 ? (
                  <div className="space-y-4">
                    {submissionHistory.map((submission, index) => (
                      <div key={submission._id} className="card p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(submission.status)}
                            <span className="font-medium">{submission.status}</span>
                            {index === 0 && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Latest</span>
                            )}
                            {userProblemStatus?.bestSubmissionId === submission._id && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Best</span>
                            )}
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(submission.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span>{submission.runtime}ms</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MemoryStick className="h-4 w-4 text-gray-400" />
                            <span>{submission.memory}MB</span>
                          </div>
                          <div className="text-gray-600">
                            {submission.language.toUpperCase()}
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          Test cases: {submission.testCasesPassed}/{submission.totalTestCases} passed
                        </div>
                        {submission.errorMessage && (
                          <div className="mt-3 p-3 bg-danger-50 border border-danger-200 rounded text-sm text-danger-700">
                            {submission.errorMessage}
                          </div>
                        )}
                        <details className="mt-3">
                          <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
                            View Code
                          </summary>
                          <pre className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-xs overflow-x-auto">
                            <code>{submission.code}</code>
                          </pre>
                        </details>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No submissions yet. Submit your solution to see results here.</p>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Notes</h3>
                  <button
                    onClick={() => setShowNotesEditor(!showNotesEditor)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {showNotesEditor ? 'Cancel' : 'Edit'}
                  </button>
                </div>
                
                {showNotesEditor ? (
                  <div className="space-y-4">
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add your notes about this problem..."
                      className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      maxLength={1000}
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">{notes.length}/1000 characters</span>
                      <button
                        onClick={handleSaveNotes}
                        className="btn-primary"
                      >
                        Save Notes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg min-h-[100px]">
                    {notes ? (
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{notes}</p>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 italic">No notes yet. Click Edit to add your thoughts about this problem.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Code Editor */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="input w-auto"
              >
                {Object.entries(languages).map(([key, lang]) => (
                  <option key={key} value={key}>{lang.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBookmark}
                className={`p-2 rounded-lg border transition-colors ${
                  isBookmarked
                    ? 'bg-yellow-100 border-yellow-300 text-yellow-700'
                    : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
                title={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary flex items-center space-x-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Submit</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 border rounded-lg overflow-hidden">
            <Editor
              height="100%"
              language={language === 'cpp' ? 'cpp' : language}
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemDetail;
