import { useEffect } from "react";
import { saveResult } from "../utils/storage";
import "./ResultPage.css";

const ResultPage = ({ result, onRetry, onDashboard }) => {
  useEffect(() => {
    saveResult(result);
  }, []);

  const { student, score, correct, total, passed, violations, reason, duration } = result;

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const formatReason = (r) => {
    const map = { manual: "Submitted manually", time_up: "Time expired", auto_violation: "Auto-submit (violations)" };
    return map[r] || r;
  };

  const violationTypes = violations.reduce((acc, v) => {
    acc[v.type] = (acc[v.type] || 0) + 1;
    return acc;
  }, {});

  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";

  return (
    <div className="result-page">
      <div className="result-bg">
        <div className="bg-grid" />
        {passed && <div className="bg-success-glow" />}
        {!passed && <div className="bg-fail-glow" />}
      </div>

      <div className="result-container">
        {/* Header */}
        <div className="result-header">
          <div className="result-logo">
            <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="6" fill="#00BCEB"/>
              <path d="M8 28 L24 16 L40 28" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 34 L24 24 L36 34" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
            </svg>
            <span>CCNA 200-301</span>
          </div>
          <h2>Examination Results</h2>
        </div>

        {/* Score Card */}
        <div className={`score-card ${passed ? "pass" : "fail"}`}>
          <div className="score-circle-wrap">
            <svg className="score-ring" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="60" className="ring-bg" />
              <circle cx="70" cy="70" r="60" className="ring-progress"
                strokeDasharray={`${377 * score / 100} 377`}
                transform="rotate(-90 70 70)"
              />
            </svg>
            <div className="score-center">
              <span className="score-num">{score}%</span>
              <span className="score-grade">Grade {grade}</span>
            </div>
          </div>

          <div className="score-details">
            <div className={`result-badge ${passed ? "pass" : "fail"}`}>
              {passed ? "✓ PASSED" : "✗ FAILED"}
            </div>
            <div className="student-info">
              <div className="si-name">{student.name}</div>
              <div className="si-class">{student.classRoom} · {student.examId}</div>
            </div>
            <div className="score-stats">
              <div className="stat-item">
                <span className="stat-val">{correct}</span>
                <span className="stat-lbl">Correct</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-val">{total - correct}</span>
                <span className="stat-lbl">Wrong</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-val">{total}</span>
                <span className="stat-lbl">Total</span>
              </div>
            </div>
            <div className="pass-info">Passing score: <strong>70%</strong> (21/{total} correct)</div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="details-grid">
          <div className="detail-card">
            <h3>Exam Details</h3>
            <div className="detail-row">
              <span>Duration</span>
              <strong>{formatDuration(duration)}</strong>
            </div>
            <div className="detail-row">
              <span>Questions</span>
              <strong>{total} Multiple Choice</strong>
            </div>
            <div className="detail-row">
              <span>Submitted</span>
              <strong>{formatReason(reason)}</strong>
            </div>
            <div className="detail-row">
              <span>Date & Time</span>
              <strong>{new Date().toLocaleString()}</strong>
            </div>
          </div>

          <div className="detail-card">
            <h3>Security Report</h3>
            <div className="detail-row">
              <span>Total Violations</span>
              <strong className={violations.length > 0 ? "warn" : "ok"}>{violations.length}</strong>
            </div>
            {Object.entries(violationTypes).map(([type, count]) => (
              <div className="detail-row" key={type}>
                <span>{type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}</span>
                <strong className="warn">{count}x</strong>
              </div>
            ))}
            {violations.length === 0 && (
              <div className="clean-record">
                <span>✓ Clean Record — No Violations</span>
              </div>
            )}
          </div>
        </div>

        {/* Performance Bar */}
        <div className="performance-card">
          <h3>Score Breakdown</h3>
          <div className="perf-bar-wrap">
            <div className="perf-bar">
              <div className={`perf-fill ${passed ? "pass" : "fail"}`} style={{ width: `${score}%` }} />
              <div className="perf-threshold" style={{ left: "70%" }}>
                <span>Pass (70%)</span>
              </div>
            </div>
            <div className="perf-labels">
              <span>0%</span>
              <span>{score}% — Your Score</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="result-actions">
          <button className="action-btn secondary" onClick={onDashboard}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 1L1 10h2v8h6v-5h2v5h6v-8h2z"/>
            </svg>
            Dashboard
          </button>
          <button className="action-btn primary" onClick={onRetry}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path d="M4 10a6 6 0 0 1 6-6V2L13 5l-3 3V6a4 4 0 1 0 4 4h2a6 6 0 0 1-12 0z"/>
            </svg>
            Retake Exam
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
