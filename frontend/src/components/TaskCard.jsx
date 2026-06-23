import React from 'react';

const TaskCard = ({ task, onStatusChange, onDelete }) => {
  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  // Convert status string like "In Progress" to CSS compatible class like "In-Progress"
  const statusClass = task.status.replace(' ', '-');

  return (
    <div className={`task-card ${statusClass}`}>
      <div className="task-card-header">
        <div style={{ flexGrow: 1 }}>
          <h3 className="task-title">{task.title}</h3>
          <p className="task-description">{task.description}</p>
        </div>
        <span className={`task-badge ${statusClass}`}>{task.status}</span>
      </div>

      <div className="task-meta">
        <div className="task-date">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>Created: {formatDate(task.createdAt || task.created_at)}</span>
        </div>

        <div style={{ marginLeft: 'auto' }} className="task-card-actions">
          {task.status === 'Pending' && (
            <button 
              onClick={() => onStatusChange(task.id, 'In Progress')} 
              className="btn btn-secondary" 
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', borderColor: 'var(--color-brand)' }}
            >
              Start Progress
            </button>
          )}

          {task.status !== 'Completed' && (
            <button 
              onClick={() => onStatusChange(task.id, 'Completed')} 
              className="btn btn-primary" 
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
            >
              Complete
            </button>
          )}

          <button 
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
                onDelete(task.id);
              }
            }} 
            className="btn btn-secondary" 
            style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', color: 'var(--color-error)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
            title="Delete task"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
