import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Trash2, Save } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CreateProblem = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'Easy',
    category: '',
    tags: [],
    examples: [{ input: '', output: '', explanation: '' }],
    constraints: '',
    testCases: [{ input: '', expectedOutput: '', isHidden: false }],
    starterCode: {
      javascript: '',
      python: '',
      java: '',
      cpp: ''
    }
  });

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTagsChange = (e) => {
    const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
    setFormData(prev => ({
      ...prev,
      tags
    }));
  };

  const handleExampleChange = (index, field, value) => {
    const newExamples = [...formData.examples];
    newExamples[index][field] = value;
    setFormData(prev => ({
      ...prev,
      examples: newExamples
    }));
  };

  const addExample = () => {
    setFormData(prev => ({
      ...prev,
      examples: [...prev.examples, { input: '', output: '', explanation: '' }]
    }));
  };

  const removeExample = (index) => {
    if (formData.examples.length > 1) {
      const newExamples = formData.examples.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        examples: newExamples
      }));
    }
  };

  const handleTestCaseChange = (index, field, value) => {
    const newTestCases = [...formData.testCases];
    if (field === 'isHidden') {
      newTestCases[index][field] = value;
    } else {
      newTestCases[index][field] = value;
    }
    setFormData(prev => ({
      ...prev,
      testCases: newTestCases
    }));
  };

  const addTestCase = () => {
    setFormData(prev => ({
      ...prev,
      testCases: [...prev.testCases, { input: '', expectedOutput: '', isHidden: false }]
    }));
  };

  const removeTestCase = (index) => {
    if (formData.testCases.length > 1) {
      const newTestCases = formData.testCases.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        testCases: newTestCases
      }));
    }
  };

  const handleStarterCodeChange = (language, value) => {
    setFormData(prev => ({
      ...prev,
      starterCode: {
        ...prev.starterCode,
        [language]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.category.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.examples.some(ex => !ex.input.trim() || !ex.output.trim())) {
      toast.error('Please complete all examples');
      return;
    }

    if (formData.testCases.some(tc => !tc.input.trim() || !tc.expectedOutput.trim())) {
      toast.error('Please complete all test cases');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('/api/problems', formData);
      toast.success('Problem created successfully!');
      navigate(`/problems/${response.data._id}`);
    } catch (error) {
      console.error('Error creating problem:', error);
      toast.error(error.response?.data?.message || 'Failed to create problem');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Problem</h1>
        <p className="text-gray-600">
          Add a new coding problem to the platform
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input"
                placeholder="Enter problem title"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty *
              </label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input"
                placeholder="e.g., Array, String, Dynamic Programming"
                required
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formData.tags.join(', ')}
                onChange={handleTagsChange}
                className="input"
                placeholder="e.g., sorting, binary-search, recursion"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={6}
                className="input resize-none"
                placeholder="Describe the problem in detail..."
                required
              />
            </div>
          </div>
        </div>

        {/* Examples */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Examples</h2>
            <button
              type="button"
              onClick={addExample}
              className="btn-secondary flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Example</span>
            </button>
          </div>
          
          <div className="space-y-6">
            {formData.examples.map((example, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-medium text-gray-900">Example {index + 1}</h3>
                  {formData.examples.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExample(index)}
                      className="text-danger-600 hover:text-danger-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Input
                    </label>
                    <textarea
                      value={example.input}
                      onChange={(e) => handleExampleChange(index, 'input', e.target.value)}
                      rows={3}
                      className="input resize-none"
                      placeholder="Example input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Output
                    </label>
                    <textarea
                      value={example.output}
                      onChange={(e) => handleExampleChange(index, 'output', e.target.value)}
                      rows={3}
                      className="input resize-none"
                      placeholder="Expected output"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Explanation (optional)
                    </label>
                    <textarea
                      value={example.explanation}
                      onChange={(e) => handleExampleChange(index, 'explanation', e.target.value)}
                      rows={2}
                      className="input resize-none"
                      placeholder="Explain the example"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Constraints */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Constraints</h2>
          <textarea
            name="constraints"
            value={formData.constraints}
            onChange={handleChange}
            rows={4}
            className="input resize-none"
            placeholder="List the constraints for the problem..."
          />
        </div>

        {/* Test Cases */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Test Cases</h2>
            <button
              type="button"
              onClick={addTestCase}
              className="btn-secondary flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Test Case</span>
            </button>
          </div>
          
          <div className="space-y-4">
            {formData.testCases.map((testCase, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-medium text-gray-900">Test Case {index + 1}</h3>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={testCase.isHidden}
                        onChange={(e) => handleTestCaseChange(index, 'isHidden', e.target.checked)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">Hidden</span>
                    </label>
                    {formData.testCases.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTestCase(index)}
                        className="text-danger-600 hover:text-danger-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Input
                    </label>
                    <textarea
                      value={testCase.input}
                      onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                      rows={3}
                      className="input resize-none"
                      placeholder="Test case input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expected Output
                    </label>
                    <textarea
                      value={testCase.expectedOutput}
                      onChange={(e) => handleTestCaseChange(index, 'expectedOutput', e.target.value)}
                      rows={3}
                      className="input resize-none"
                      placeholder="Expected output"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Starter Code */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Starter Code (Optional)</h2>
          <div className="space-y-4">
            {Object.entries(formData.starterCode).map(([language, code]) => (
              <div key={language}>
                <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                  {language === 'cpp' ? 'C++' : language}
                </label>
                <textarea
                  value={code}
                  onChange={(e) => handleStarterCodeChange(language, e.target.value)}
                  rows={6}
                  className="input resize-none font-mono text-sm"
                  placeholder={`Starter code for ${language}...`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/problems')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Create Problem</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateProblem;
