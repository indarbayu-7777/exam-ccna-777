import { useState } from "react";
import { getAllResults, clearAllResults } from "../utils/storage";
import "./Dashboard.css";

const Dashboard = ({ onBack }) => {
  const [results, setResults] = useState(getAllResults());
  const [sortBy, setSortBy] = useState("score");
  const [filter, setFilter] = useState("all");

  const sorted = [...results]
    .filter((r) => filter === "all" || (filter === "pass" ? r.passed : !r.passed))
    .sort((a, b) => {
      if (sortBy === "score") return b.score - a.score;
      if (sortBy === "time") return b.timestamp - a.timestamp;
      if (sortBy === "violations") return b.violations.length - a.violations.length;
      return 0;
    });

  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : 0;
  const passRate = results.length ? Math.round((results.filter((r) => r.passed).length / results.length) * 100) : 0;
  const totalViolations = results.reduce((s, r) => s + r.violations.length, 0);

  const handleClear = () => {
    if (confirm("Clear all exam records? This cannot be undone.")) {
      clearAllResults();
      setResults([]);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dash-bg">
        <div className="bg-grid" />
      </div>

      <div className="dash-container">
        <div className="dash-header">
          <div className="dash-title">
            <div className="dash-logo">
              <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
                <rect width="48" height="48" rx="6" fill="#00BCEB"/>
                <path d="M8 28 L24 16 L40 28" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 34 L24 24 L36 34" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
              </svg>
              <span>CCNA CBT</span>
            </div>
            <h1>Teacher Dashboard</h1>
          </div>
          <div className="dash-actions">
            <button className="dash-btn danger" onClick={handleClear}>Clear All</button>
            <button className="dash-btn" onClick={onBack}>← Back to Exam</button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <div className="stat-big">{results.length}</div>
              <div className="stat-name">Total Students</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <div className="stat-big">{avg}%</div>
              <div className="stat-name">Average Score</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <div className="stat-big">{passRate}%</div>
              <div className="stat-name">Pass Rate</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <div className="stat-big">{totalViolations}</div>
              <div className="stat-name">Total Violations</div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="table-controls">
          <div className="filter-tabs">
            {["all", "pass", "fail"].map((f) => (
              <button key={f} className={`filter-tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)} ({f === "all" ? results.length : results.filter(r => f === "pass" ? r.passed : !r.passed).length})
              </button>
            ))}
          </div>
          <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="score">Sort: Score</option>
            <option value="time">Sort: Latest</option>
            <option value="violations">Sort: Violations</option>
          </select>
        </div>

        {/* Table */}
        <div className="results-table-wrap">
          {sorted.length === 0 ? (
            <div className="empty-state">
              <span>📋</span>
              <p>No exam results yet.</p>
            </div>
          ) : (
            <table className="results-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Score</th>
                  <th>Correct</th>
                  <th>Status</th>
                  <th>Violations</th>
                  <th>Duration</th>
                  <th>Reason</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((r, idx) => (
                  <tr key={idx}>
                    <td className="td-num">{idx + 1}</td>
                    <td>
                      <div className="student-cell">
                        <span className="sc-name">{r.student.name}</span>
                        <span className="sc-id">{r.student.examId}</span>
                      </div>
                    </td>
                    <td className="td-class">{r.student.classRoom}</td>
                    <td>
                      <div className="score-cell">
                        <span className={`score-val ${r.passed ? "pass" : "fail"}`}>{r.score}%</span>
                        <div className="score-mini-bar">
                          <div className={r.passed ? "pass" : "fail"} style={{ width: `${r.score}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="td-correct">{r.correct}/{r.total}</td>
                    <td>
                      <span className={`status-badge ${r.passed ? "pass" : "fail"}`}>
                        {r.passed ? "PASS" : "FAIL"}
                      </span>
                    </td>
                    <td>
                      <span className={`violations-count ${r.violations.length > 0 ? "has" : ""}`}>
                        {r.violations.length}
                      </span>
                    </td>
                    <td className="td-duration">
                      {Math.floor(r.duration / 60)}m {r.duration % 60}s
                    </td>
                    <td className="td-reason">
                      {r.reason === "manual" ? "Manual" : r.reason === "time_up" ? "Time Up" : "Auto"}
                    </td>
                    <td className="td-time">
                      {new Date(r.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
