import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Spinner from '../components/Spinner';

const AddTaskPage = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [loading, setLoading] = useState(false);
  
  // Validation Errors state
  const [errors, setErrors] = useState({ title: '', description: '', submit: '' });

  const validateForm = () => {
    let isValid = true;
    const newErrors = { title: '', description: '', submit: '' };

    if (!title.trim()) {
      newErrors.title = 'Task title is required.';
      isValid = false;
    }

    if (!description.trim()) {
      newErrors.description = 'Task description is required.';
      isValid = false;
    } else if (description.trim().length < 20) {
      newErrors.description = `Description must be at least 20 characters (currently ${description.trim().length} characters).`;
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await api.post('/tasks', {
        title: title.trim(),
        description: description.trim(),
        status
      });
      navigate('/'); // Go back to dashboard
    } catch (err) {
      console.error('Error creating task:', err);
      setErrors(prev => ({
        ...prev,
        submit: err.response?.data?.message || 'Server error while creating task. Please try again.'
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-task-view" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <Spinner show={loading} />

      {/* Header */}
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div className="page-title-group">
          <h1>Add New Task</h1>
          <p className="page-subtitle">Define task scope and initial workflow status</p>
        </div>
        <button 
          onClick={() => navigate('/')} 
          className="btn btn-secondary"
        >
          Cancel
        </button>
      </div>

      {errors.submit && (
        <div className="error-alert">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{errors.submit}</span>
        </div>
      )}

      {/* Form */}
      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '2rem', boxShadow: 'var(--shadow-md)' }}>
        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="task-title">Task Title *</label>
            <input
              type="text"
              id="task-title"
              className={`form-input ${errors.title ? 'error-border' : ''}`}
              placeholder="e.g. Set up authentication endpoints"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors(prev => ({ ...prev, title: '' }));
              }}
              required
            />
            {errors.title && <span className="error-text">{errors.title}</span>}
          </div>

          {/* Description */}
          <div className="form-group" style={{ margin: '1.5rem 0' }}>
            <label className="form-label" htmlFor="task-desc">Description *</label>
            <textarea
              id="task-desc"
              className={`form-input form-textarea ${errors.description ? 'error-border' : ''}`}
              placeholder="Provide detail on what needs to be done. (Min. 20 characters)"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors(prev => ({ ...prev, description: '' }));
              }}
              required
            ></textarea>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.2rem' }}>
              {errors.description ? (
                <span className="error-text">{errors.description}</span>
              ) : (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                  Min 20 characters
                </span>
              )}
              <span style={{ fontSize: '0.75rem', color: description.trim().length >= 20 ? 'var(--color-success)' : 'var(--text-tertiary)' }}>
                {description.trim().length} chars
              </span>
            </div>
          </div>

          {/* Status (Pending / In Progress) */}
          <div className="form-group" style={{ marginBottom: '2.5rem' }}>
            <label className="form-label" htmlFor="task-status">Initial Status</label>
            <select
              id="task-status"
              className="select-field"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ width: '100%', padding: '0.65rem 0.85rem' }}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>

          {/* Submit buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button 
              type="button" 
              onClick={() => navigate('/')} 
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Creating Task...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskPage;
