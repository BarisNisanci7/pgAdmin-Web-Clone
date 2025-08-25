// src/components/Sidebar.js
import React, { useState, useEffect } from 'react';
import apiService from '../services/api';
import TableInfo from './TableInfo';

const Sidebar = ({ onTableSelect, onQueryGenerate }) => {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const data = await apiService.getTables();
      setTables(data.tables || []);
      setError(null);
    } catch (err) {
      setError('Failed to load tables');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTableClick = (tableName) => {
    setSelectedTable(tableName);
    if (onTableSelect) {
      onTableSelect(tableName);
    }
  };

  const handleGenerateQuery = (tableName) => {
    const query = `SELECT * FROM ${tableName} LIMIT 100;`;
    if (onQueryGenerate) {
      onQueryGenerate(query);
    }
  };

  return (
    <div className="sidebar">
      <h3>Databases</h3>
      
      {loading && <div>Loading tables...</div>}
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <ul className="database-tree">
        <li>
          <strong>SQLite (db.sqlite3)</strong>
          <ul>
            {tables.length === 0 && !loading ? (
              <li><em>No tables found</em></li>
            ) : (
              tables.map(tableName => (
                <li key={tableName}>
                  <button
                    className="table-button"
                    onClick={() => handleTableClick(tableName)}
                  >
                    📋 {tableName}
                  </button>
                </li>
              ))
            )}
          </ul>
        </li>
      </ul>

      {/* Show table info when a table is selected */}
      {selectedTable && (
        <div className="table-details">
          <hr />
          <TableInfo 
            tableName={selectedTable} 
            onGenerateQuery={handleGenerateQuery}
          />
        </div>
      )}

      {/* Refresh button */}
      <div className="sidebar-actions">
        <button 
          className="btn btn-sm btn-outline-primary"
          onClick={fetchTables}
          disabled={loading}
        >
          🔄 Refresh Tables
        </button>
      </div>
    </div>
  );
};

export default Sidebar;