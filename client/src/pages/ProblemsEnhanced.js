import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Search, Filter, ChevronLeft, ChevronRight, CheckCircle, Clock, Bookmark, Star } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Badge } from 'primereact/badge';
import { Card } from 'primereact/card';
import { Chip } from 'primereact/chip';
import { ProgressBar } from 'primereact/progressbar';
import { Tooltip } from 'primereact/tooltip';
import { Panel } from 'primereact/panel';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProblemsEnhanced = () => {
  const { user, isAuthenticated } = useAuth();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [filters, setFilters] = useState({
    difficulty: null,
    category: null,
    status: null,
    tags: null
  });
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    solved: 0,
    attempted: 0,
    byDifficulty: { easy: 0, medium: 0, hard: 0 }
  });

  const difficulties = [
    { label: 'All Difficulties', value: null },
    { label: 'Easy', value: 'Easy' },
    { label: 'Medium', value: 'Medium' },
    { label: 'Hard', value: 'Hard' }
  ];

  const categories = [
    { label: 'All Categories', value: null },
    { label: 'Array', value: 'Array' },
    { label: 'String', value: 'String' },
    { label: 'Dynamic Programming', value: 'Dynamic Programming' },
    { label: 'Tree', value: 'Tree' },
    { label: 'Graph', value: 'Graph' },
    { label: 'Math', value: 'Math' },
    { label: 'Greedy', value: 'Greedy' },
    { label: 'Backtracking', value: 'Backtracking' }
  ];

  const statusOptions = [
    { label: 'All Status', value: null },
    { label: 'Solved', value: 'Solved' },
    { label: 'Attempted', value: 'Attempted' },
    { label: 'Not Attempted', value: 'Not Attempted' }
  ];

  useEffect(() => {
    fetchProblems();
    fetchStats();
  }, [filters, first, rows, globalFilter]);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: Math.floor(first / rows) + 1,
        limit: rows,
        search: globalFilter,
        ...(filters.difficulty && { difficulty: filters.difficulty }),
        ...(filters.category && { category: filters.category })
      });

      const response = await axios.get(`/api/problems?${params}`);
      
      // Add user status to problems
      const problemsWithStatus = response.data.problems.map(problem => ({
        ...problem,
        userStatus: getUserProblemStatus(problem._id)
      }));

      setProblems(problemsWithStatus);
      setTotalRecords(response.data.total);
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

  const getUserProblemStatus = (problemId) => {
    if (!isAuthenticated || !user?.solvedProblems) return 'Not Attempted';
    
    const solved = user.solvedProblems.find(p => p.problemId === problemId);
    return solved ? solved.status : 'Not Attempted';
  };

  const onPage = (event) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  // Column Templates
  const statusBodyTemplate = (rowData) => {
    const status = rowData.userStatus;
    const getStatusConfig = (status) => {
      switch (status) {
        case 'Solved':
          return { severity: 'success', icon: <CheckCircle className="h-4 w-4" />, color: 'text-green-600' };
        case 'Attempted':
          return { severity: 'warning', icon: <Clock className="h-4 w-4" />, color: 'text-yellow-600' };
        default:
          return { severity: 'secondary', icon: null, color: 'text-gray-400' };
      }
    };

    const config = getStatusConfig(status);
    
    return (
      <div className="flex items-center space-x-2">
        {config.icon && <span className={config.color}>{config.icon}</span>}
        <Tag value={status} severity={config.severity} />
      </div>
    );
  };

  const titleBodyTemplate = (rowData) => {
    return (
      <Link 
        to={`/problems/${rowData._id}`}
        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
      >
        {rowData.title}
      </Link>
    );
  };

  const difficultyBodyTemplate = (rowData) => {
    const getSeverity = (difficulty) => {
      switch (difficulty.toLowerCase()) {
        case 'easy': return 'success';
        case 'medium': return 'warning';
        case 'hard': return 'danger';
        default: return 'info';
      }
    };

    return <Tag value={rowData.difficulty} severity={getSeverity(rowData.difficulty)} />;
  };

  const acceptanceBodyTemplate = (rowData) => {
    const rate = rowData.acceptanceRate || 0;
    return (
      <div className="flex items-center space-x-2">
        <ProgressBar 
          value={rate} 
          className="w-16 h-2" 
          showValue={false}
        />
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {rate.toFixed(1)}%
        </span>
      </div>
    );
  };

  const tagsBodyTemplate = (rowData) => {
    if (!rowData.tags || rowData.tags.length === 0) return null;
    
    return (
      <div className="flex flex-wrap gap-1">
        {rowData.tags.slice(0, 2).map((tag, index) => (
          <Chip key={index} label={tag} className="text-xs" />
        ))}
        {rowData.tags.length > 2 && (
          <Chip label={`+${rowData.tags.length - 2}`} className="text-xs bg-gray-200" />
        )}
      </div>
    );
  };

  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex space-x-2">
        <Tooltip target={`.bookmark-${rowData._id}`} content="Bookmark Problem" />
        <Button
          className={`bookmark-${rowData._id}`}
          icon={<Bookmark className="h-4 w-4" />}
          text
          rounded
          size="small"
        />
        <Tooltip target={`.like-${rowData._id}`} content="Like Problem" />
        <Button
          className={`like-${rowData._id}`}
          icon={<Star className="h-4 w-4" />}
          text
          rounded
          size="small"
        />
      </div>
    );
  };

  const header = (
    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
      <div className="flex flex-col md:flex-row gap-4 flex-1">
        <div className="p-input-icon-left">
          <Search className="h-4 w-4" />
          <InputText
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search problems..."
            className="w-full md:w-80"
          />
        </div>
        
        <Dropdown
          value={filters.difficulty}
          onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.value }))}
          options={difficulties}
          placeholder="Difficulty"
          className="w-full md:w-auto"
        />
        
        <Dropdown
          value={filters.category}
          onChange={(e) => setFilters(prev => ({ ...prev, category: e.value }))}
          options={categories}
          placeholder="Category"
          className="w-full md:w-auto"
        />
        
        <Dropdown
          value={filters.status}
          onChange={(e) => setFilters(prev => ({ ...prev, status: e.value }))}
          options={statusOptions}
          placeholder="Status"
          className="w-full md:w-auto"
        />
      </div>
      
      <Button
        label="Clear Filters"
        icon={<Filter className="h-4 w-4" />}
        text
        onClick={() => {
          setFilters({ difficulty: null, category: null, status: null, tags: null });
          setGlobalFilter('');
        }}
      />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          Practice Problems
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Master coding interviews with our curated problem collection
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <div className="flex flex-col items-center space-y-2">
            <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-gray-600 dark:text-gray-400">Total Problems</div>
          </div>
        </Card>
        
        <Card className="text-center">
          <div className="flex flex-col items-center space-y-2">
            <div className="text-3xl font-bold text-green-600">{stats.byDifficulty.easy || 0}</div>
            <div className="text-gray-600 dark:text-gray-400">Easy</div>
          </div>
        </Card>
        
        <Card className="text-center">
          <div className="flex flex-col items-center space-y-2">
            <div className="text-3xl font-bold text-yellow-600">{stats.byDifficulty.medium || 0}</div>
            <div className="text-gray-600 dark:text-gray-400">Medium</div>
          </div>
        </Card>
        
        <Card className="text-center">
          <div className="flex flex-col items-center space-y-2">
            <div className="text-3xl font-bold text-red-600">{stats.byDifficulty.hard || 0}</div>
            <div className="text-gray-600 dark:text-gray-400">Hard</div>
          </div>
        </Card>
      </div>

      {/* Problems Table */}
      <Panel header="Problems" className="shadow-lg">
        <DataTable
          value={problems}
          lazy
          paginator
          first={first}
          rows={rows}
          totalRecords={totalRecords}
          onPage={onPage}
          loading={loading}
          header={header}
          globalFilter={globalFilter}
          emptyMessage="No problems found"
          className="p-datatable-lg"
          rowsPerPageOptions={[10, 25, 50]}
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} problems"
        >
          <Column 
            field="userStatus" 
            header="Status" 
            body={statusBodyTemplate}
            style={{ width: '120px' }}
            sortable={false}
          />
          <Column 
            field="title" 
            header="Title" 
            body={titleBodyTemplate}
            sortable
            style={{ minWidth: '250px' }}
          />
          <Column 
            field="difficulty" 
            header="Difficulty" 
            body={difficultyBodyTemplate}
            sortable
            style={{ width: '120px' }}
          />
          <Column 
            field="category" 
            header="Category" 
            sortable
            style={{ width: '150px' }}
          />
          <Column 
            field="acceptanceRate" 
            header="Acceptance" 
            body={acceptanceBodyTemplate}
            sortable
            style={{ width: '150px' }}
          />
          <Column 
            field="tags" 
            header="Tags" 
            body={tagsBodyTemplate}
            sortable={false}
            style={{ width: '200px' }}
          />
          <Column 
            header="Actions" 
            body={actionBodyTemplate}
            style={{ width: '120px' }}
          />
        </DataTable>
      </Panel>
    </div>
  );
};

export default ProblemsEnhanced;
