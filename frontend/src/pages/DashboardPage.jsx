import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import TaskStats from '../components/TaskStats';
import TaskCard from '../components/TaskCard';
import Spinner from '../components/Spinner';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [pagination, setPagination] = useState({ totalItems: 0, totalPages: 1, currentPage: 1, limit: 5 });
  
  // Search, Filter, Sort and Page State
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('newest'); // newest, oldest
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Debounce search query to avoid triggering API calls on every keystroke
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [status, sort]);

  // Fetch tasks callback
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await api.get('/tasks', {
        params: {
          search: debouncedSearch,
          status,
          sort,
          page,
          limit: 5
        }
      });

      setTasks(response.data.tasks);
      setPagination(response.data.pagination);
      setStats(response.data.stats);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Could not load tasks. Please check your database connection.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, sort, page]);

  // Trigger fetch when inputs or page changes
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Handle task status changes
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      setLoading(true);
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      await fetchTasks(); // Refresh list and stats
    } catch (err) {
      console.error('Error updating task:', err);
      alert(err.response?.data?.message || 'Failed to update task status.');
    } finally {
      setLoading(false);
    }
  };

  // Handle task deletion
  const handleDeleteTask = async (taskId) => {
    try {
      setLoading(true);
      await api.delete(`/tasks/${taskId}`);
      await fetchTasks(); // Refresh list and stats
    } catch (err) {
      console.error('Error deleting task:', err);
      alert('Failed to delete task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-view">
      <Spinner show={loading} />

      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>Project Tasks</h1>
          <p className="page-subtitle">Track, filter, and manage your team's assignments</p>
        </div>
        <button 
          onClick={() => navigate('/add-task')} 
          className="btn btn-primary"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.25rem' }}>
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add New Task
        </button>
      </div>

      {/* Dynamic Statistics Panel */}
      <TaskStats stats={stats} />

      {/* Controls Bar (Search / Filters / Sorting) */}
      <div className="controls-bar">
        <div className="search-input-wrapper">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="input-field"
            placeholder="Search tasks by title or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-sort-group">
          {/* Status Filter */}
          <select 
            className="select-field"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Date Sort */}
          <select 
            className="select-field"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="error-alert" style={{ margin: '1rem 0' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Tasks List */}
      <div className="tasks-container">
        {tasks.length > 0 ? (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
          ))
        ) : (
          !loading && (
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="9" y1="15" x2="15" y2="15"></line>
                </svg>
              </div>
              <h3 className="empty-state-title">No tasks found</h3>
              <p className="empty-state-desc">
                {search || status !== 'All' 
                  ? "We couldn't find any tasks matching your filters. Try adjusting your search term."
                  : "You don't have any tasks created yet. Get started by adding a new one!"}
              </p>
              {!search && status === 'All' && (
                <button 
                  onClick={() => navigate('/add-task')} 
                  className="btn btn-primary"
                >
                  Create Your First Task
                </button>
              )}
            </div>
          )
        )}
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="pagination-bar">
          <button
            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
            disabled={page === 1}
            className="btn btn-secondary"
            style={{ padding: '0.4rem 1rem' }}
          >
            Previous
          </button>
          
          <span className="page-info">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <button
            onClick={() => setPage(prev => Math.min(prev + 1, pagination.totalPages))}
            disabled={page === pagination.totalPages}
            className="btn btn-secondary"
            style={{ padding: '0.4rem 1rem' }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
