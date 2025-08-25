// src/components/ResultsTable.js
import React from 'react';

function toCSV(columns, rows) {
  const head = columns.join(',');
  const body = (rows || [])
    .map(r =>
      r
        .map(v => (v === null ? '' : String(v).replace(/"/g, '""')))
        .map(v => `"${v}"`)
        .join(',')
    )
    .join('\n');
  return head + '\n' + body;
}


const ResultsTable = ({ columns, rows, error, isLoading }) => {

    const downloadCSV = () => {
      const csv = toCSV(columns || [], rows || []);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'results.csv';
      a.click();
      URL.revokeObjectURL(url);
  };

  
  if (isLoading) {
    return (
      <div className="results-section">
        <h4>Results</h4>
        <div className="d-flex justify-content-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="results-section">
        <h4>Results</h4>
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  if (!columns || columns.length === 0) {
    return (
      <div className="results-section">
        <h4>Results</h4>
        <div className="alert alert-info">
          No results to display. Execute a query to see results here.
        </div>
      </div>
    );
  }

  return (
    <div className="results-section">
        <div className="d-flex justify-content-between align-items-center">
    <h4>Results ({rows ? rows.length : 0} rows)</h4>
    {columns && columns.length > 0 ? (
      <button className="btn btn-sm btn-outline-secondary" onClick={downloadCSV}>
        ⬇️ Download CSV
      </button>
    ) : null}
  </div>

      
      <div className="table-responsive">
        <table className="table table-striped table-bordered results-table">
          <thead className="table-dark">
            <tr>
              {columns.map((column, index) => (
                <th key={index} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows && rows.length > 0 ? (
              rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      {cell !== null ? String(cell) : <span className="text-muted">NULL</span>}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="text-center text-muted">
                  No data returned
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {rows && rows.length > 0 && (
        <div className="results-info">
          <small className="text-muted">
            Showing {rows.length} row{rows.length !== 1 ? 's' : ''}
          </small>
        </div>
      )}
    </div>
  );
};

export default ResultsTable;