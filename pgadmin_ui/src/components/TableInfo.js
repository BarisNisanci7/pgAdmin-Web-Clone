// src/components/TableInfo.js
import React, { useState, useEffect } from 'react';
import apiService from '../services/api';

const TableInfo = ({ tableName, onGenerateQuery }) => {
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (tableName) {
      fetchTableColumns();
    }
  }, [tableName]);

  const fetchTableColumns = async () => {
    try {
      setLoading(true);
      const data = await apiService.getTableColumns(tableName);
      setColumns(data.columns || []);
      setError(null);
    } catch (err) {
      setError('Failed to load table columns');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuery = () => {
    if (onGenerateQuery) {
      onGenerateQuery(tableName);
    }
  };

  if (!tableName) return null;

  return (
    <div className="table-info">
      <h4>{tableName} columns</h4>
      
      {loading && <div>Loading columns...</div>}
      
      {error && <div className="text-danger small">{error}</div>}
      
      <ul className="column-list">
        {columns.length === 0 && !loading ? (
          <li><em>No columns found</em></li>
        ) : (
          columns.map((column, index) => (
            <li key={index}>
              <strong>{column.name}</strong>
              <small>
                ({column.type}
                {column.pk && ', PK'})
              </small>
            </li>
          ))
        )}
      </ul>
      
      <button 
        className="btn btn-sm btn-success generate-query-btn"
        onClick={handleGenerateQuery}
        disabled={!tableName}
      >
        Query this table (LIMIT 100)
      </button>
    </div>
  );
};

export default TableInfo;