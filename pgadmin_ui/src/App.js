// src/App.js
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import QueryEditor from './components/QueryEditor';
import ResultsTable from './components/ResultsTable';
import apiService from './services/api';
import './styles/App.css';

function App() {
  const [queryResults, setQueryResults] = useState({
    columns: [],
    rows: [],
    error: null,
    isLoading: false
  });

  const [generatedQuery, setGeneratedQuery] = useState('');
  const [selectedTable, setSelectedTable] = useState(null);

  const handleTableSelect = (tableName) => {
    setSelectedTable(tableName);
    setQueryResults({
      columns: [],
      rows: [],
      error: null,
      isLoading: false
    });
  };

  const handleQueryGenerate = (query) => {
    setGeneratedQuery(query);
    // Clear previous results
    setQueryResults({
      columns: [],
      rows: [],
      error: null,
      isLoading: false
    });
  };

  const handleExecuteQuery = async (sql) => {
    setQueryResults(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const result = await apiService.executeQuery(sql);
      setQueryResults({
        columns: result.columns || [],
        rows: result.rows || [],
        error: null,
        isLoading: false
      });
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                          error.message || 
                          'An unexpected error occurred';
      
      setQueryResults({
        columns: [],
        rows: [],
        error: errorMessage,
        isLoading: false
      });
    }
  };

  return (
    <div className="App">
      <div className="app-header">
        <h1>🐘 PgAdmin Clone</h1>
        <p>Database Administration Tool</p>
      </div>
      
      <div className="app-container">
        {/* Sidebar */}
        <div className="app-sidebar">
          <Sidebar 
            onTableSelect={handleTableSelect}
            onQueryGenerate={handleQueryGenerate}
          />
        </div>
        
        {/* Main Content */}
        <div className="app-main">
          {/* Query Editor */}
          <div className="query-section">
            <QueryEditor 
              onExecuteQuery={handleExecuteQuery}
              generatedQuery={generatedQuery}
            />
          </div>
          
          <hr />
          
          {/* Results */}
          <div className="results-wrapper">
            <ResultsTable 
              columns={queryResults.columns}
              rows={queryResults.rows}
              error={queryResults.error}
              isLoading={queryResults.isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;