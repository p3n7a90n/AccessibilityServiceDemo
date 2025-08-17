import React, { useState, useEffect } from "react";
import axios from "axios";
import { useTable, useSortBy, useFilters, useGlobalFilter } from "react-table";
// import 'bootstrap/dist/css/bootstrap.min.css';

const App = () => {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredLogs, setFilteredLogs] = useState([]);

  // Custom filter component for columns
  const ColumnFilter = ({ column: { filterValue, setFilter, preFilteredRows, id } }) => {
    const options = React.useMemo(() => {
      const options = new Set();
      preFilteredRows.forEach(row => {
        options.add(row.values[id]);
      });
      return [...options.values()];
    }, [id, preFilteredRows]);

    return (
      <select
        className="form-select form-select-sm mt-1"
        value={filterValue || ''}
        onChange={e => {
          setFilter(e.target.value || undefined);
        }}
      >
        <option value="">All</option>
        {options.map((option, i) => (
          <option key={i} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  };

  const defaultColumn = React.useMemo(
    () => ({
      Filter: ColumnFilter,
    }),
    []
  );

  // Fetch logs only once when the component mounts
  useEffect(() => {
    axios.get("http://127.0.0.1:5000/logs")  // Fetch logs from backend
      .then(response => {
        console.log("Response received:", response);
        setLogs(response.data);  // Set logs once on mount
        setFilteredLogs(response.data); // Initialize filtered logs
      })
      .catch(error => console.error("Error fetching logs:", error));
  }, []);  // Empty array ensures the effect runs only once

  // Filter logs based on search term
  useEffect(() => {
    if (!searchTerm) {
      setFilteredLogs(logs);
    } else {
      const filtered = logs.filter(log => 
        Object.values(log).some(value => 
          value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      setFilteredLogs(filtered);
    }
  }, [searchTerm, logs]);

  // Transform the log data into the format required for table
  const data = React.useMemo(() => {
    return logs.map(log => ({
      eventType: log.eventType,
      packageName: log.packageName,
      data: log.data,
      device: log.device,
      timestamp: new Date(log.timestamp).toLocaleString(),
    }));
  }, [logs]); // Use logs instead of filteredLogs since react-table will handle filtering

  const columns = React.useMemo(
    () => [
      { Header: "Event Type", accessor: "eventType" },
      { Header: "Package Name", accessor: "packageName" },
      { Header: "Data", accessor: "data" },
      { Header: "Device", accessor: "device" },
      { Header: "Timestamp", accessor: "timestamp" },
    ],
    []
  );

  // Action handlers (can be removed if not needed elsewhere)
  const handleCopy = (row) => {
    navigator.clipboard.writeText(JSON.stringify(row, null, 2));
    alert('Row copied to clipboard!');
  };

  const handleView = (row) => {
    alert('Row details:\n' + JSON.stringify(row, null, 2));
  };

  const handleDelete = (rowIdx) => {
    if (window.confirm('Are you sure you want to delete this row?')) {
      setLogs((prev) => prev.filter((_, idx) => idx !== rowIdx));
    }
  };

  const handleRefresh = () => {
    axios.get("http://127.0.0.1:5000/logs")
      .then(response => {
        setLogs(response.data);
        setSearchTerm('');
      })
      .catch(error => console.error("Error fetching logs:", error));
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(rows.map(row => row.original), null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'logs_export.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Use react-table hooks
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    rows,
    prepareRow,
    setGlobalFilter,
    state: { globalFilter },
  } = useTable(
    { 
      columns, 
      data, 
      defaultColumn,
    }, 
    useFilters,
    useGlobalFilter,
    useSortBy
  );

  // Update global filter when search term changes
  React.useEffect(() => {
    setGlobalFilter(searchTerm || undefined);
  }, [searchTerm, setGlobalFilter]);

  return (
    <>
      {/* Navigation Bar */}
      {/* <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-lg">
        <div className="container-fluid px-4">
          <a className="navbar-brand fw-bold fs-4" href="#">
            <i className="bi bi-graph-up me-2 text-primary"></i>
            LogsParser
          </a>
          
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <a className="nav-link active" href="#">
                  <i className="bi bi-house-door me-1"></i>
                  Dashboard
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">
                  <i className="bi bi-file-text me-1"></i>
                  Logs
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">
                  <i className="bi bi-gear me-1"></i>
                  Settings
                </a>
              </li>
            </ul>
            
            <div className="d-flex align-items-center gap-3">
            </div>
          </div>
        </div>
      </nav> */}

      {/* Main Content */}
      <div className="bg-light min-vh-100">
        <div className="container-fluid py-3">
          
          {/* Simple Search and Counters */}
          <div className="row mb-3">
            <div className="col-12">
              <div className="bg-white rounded-3 shadow-sm p-3">
                <div className="d-flex justify-content-between align-items-center gap-3">
                  <div className="d-flex gap-3 align-items-center">
                    <div className="badge bg-primary fs-6 py-2">
                      Total: {logs.length}
                    </div>
                    <div className="badge bg-info fs-6 py-2">
                      Filtered: {rows.length}
                    </div>
                  </div>
                  <div className="flex-grow-1 mx-3">
                    <div className="input-group">
                      <span className="input-group-text bg-primary text-white border-0">
                        <i className="bi bi-search"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control border-0 shadow-sm" 
                        placeholder="Search logs..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      {searchTerm && (
                        <button 
                          className="btn btn-outline-secondary" 
                          type="button"
                          onClick={() => setSearchTerm('')}
                        >
                          <i className="bi bi-x-lg"></i>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {searchTerm && (
                  <div className="mt-2">
                    <small className="text-muted">
                      <i className="bi bi-funnel me-1"></i>
                      Showing {rows.length} of {logs.length} records matching "{searchTerm}"
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="row">
            <div className="col-12">
              <div className="bg-white rounded-3 shadow-sm overflow-hidden">
                
                {/* Table Content */}
                <div className="table-responsive" style={{ maxHeight: '600px' }}>
                  <table {...getTableProps()} className="table table-hover table-striped mb-0">
                    <thead className="table-dark sticky-top">
                      {headerGroups.map(headerGroup => (
                        <tr {...headerGroup.getHeaderGroupProps()}>
                          {headerGroup.headers.map(column => (
                            <th 
                              {...column.getHeaderProps(column.getSortByToggleProps())} 
                              className="align-middle px-4 py-3 fw-semibold border-0"
                              style={{ cursor: 'pointer', minWidth: '150px' }}
                            >
                              <div className="d-flex align-items-center justify-content-between">
                                <span>{column.render("Header")}</span>
                                <i className="bi bi-arrow-down-up text-light ms-2"></i>
                              </div>
                              {/* Column Filter */}
                              <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                                {column.canFilter ? column.render('Filter') : null}
                              </div>
                            </th>
                          ))}
                        </tr>
                      ))}
                    </thead>
                    <tbody {...getTableBodyProps()}>
                      {rows.length === 0 ? (
                        <tr>
                          <td colSpan={columns.length} className="text-center py-5">
                            <div className="py-4">
                              <i className="bi bi-inbox display-1 text-muted mb-3"></i>
                              <h4 className="text-muted">No Data Found</h4>
                              <p className="text-muted">
                                {searchTerm ? 'No logs match your search criteria' : 'No log data available at the moment'}
                              </p>
                              {searchTerm && (
                                <button 
                                  className="btn btn-primary mt-2"
                                  onClick={() => setSearchTerm('')}
                                >
                                  Clear Search
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ) : (
                        rows.map((row, idx) => {
                          prepareRow(row);
                          return (
                            <tr {...row.getRowProps()} className="border-0">
                              {row.cells.map(cell => (
                                <td 
                                  {...cell.getCellProps()} 
                                  className="px-4 py-3 border-0 align-middle"
                                  style={{ 
                                    maxWidth: cell.column.id === 'data' ? '300px' : '200px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                  }}
                                  title={cell.value}
                                >
                                  {cell.render("Cell")}
                                </td>
                              ))}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="bg-light border-top p-3">
                  <div className="row align-items-center">
                    <div className="col-md-6">
                      <small className="text-muted">
                        <i className="bi bi-info-circle me-1"></i>
                        Displaying {rows.length} entries
                        {searchTerm && ` (filtered from ${logs.length} total)`}
                      </small>
                    </div>
                    <div className="col-md-6 text-md-end">
                      <small className="text-muted">
                        Last updated: {new Date().toLocaleTimeString()}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default App;
