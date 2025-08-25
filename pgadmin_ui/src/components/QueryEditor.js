// src/components/QueryEditor.js
import React, { useState, useEffect } from 'react';

const QueryEditor = ({ onExecuteQuery, generatedQuery }) => {
  const [query, setQuery] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    if (generatedQuery) {
      setQuery(generatedQuery);
    }
  }, [generatedQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!query.trim()) {
      alert('Please enter a SQL query');
      return;
    }

    setIsExecuting(true);
    try {
      await onExecuteQuery(query.trim());
    } finally {
      setIsExecuting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const clearQuery = () => {
    setQuery('');
  };

  return (
    <div className="query-editor">
      <h3>Execute Query</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="query-input-group">
          <textarea
            className="form-control query-textarea"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter your SQL query here... (e.g., SELECT * FROM customers;)&#10;&#10;💡 Tip: Press Ctrl+Enter to execute"
            rows="8"
            disabled={isExecuting}
          />
        </div>
        
        <div className="query-actions">
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isExecuting || !query.trim()}
          >
            {isExecuting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Executing...
              </>
            ) : (
              '▶️ Execute Query'
            )}
          </button>
          
          <button 
            type="button"
            className="btn btn-outline-secondary ms-2"
            onClick={clearQuery}
            disabled={isExecuting}
          >
            🗑️ Clear
          </button>
        </div>
      </form>
      
      <div className="query-help">
        <small className="text-muted">
          💡 <strong>Tip:</strong> Click on a table in the sidebar to see its structure, 
          then use "Query this table" button to generate a sample query.
        </small>
      </div>
    </div>
  );
};

export default QueryEditor;