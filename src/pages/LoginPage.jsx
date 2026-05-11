import { useState } from "react";
import "./LoginPage.css";

const LoginPage = ({ onStart, onDashboard }) => {
  const [name, setName] = useState("");
  const [classRoom, setClassRoom] = useState("X TKJ 1");
  const [examId, setExamId] = useState("");
  const [errors, setErrors] = useState({});
  const [agreed, setAgreed] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!name.trim() || name.trim().length < 3) newErrors.name = "Full name required (min. 3 characters)";
    if (!examId.trim()) newErrors.examId = "Exam ID / NIS required";
    if (!agreed) newErrors.agreed = "You must agree to the exam rules";
    return newErrors;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onStart({ name: name.trim(), classRoom, examId: examId.trim() });
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="bg-grid" />
        <div className="bg-glow" />
      </div>

      <div className="login-container">
        <div className="login-header">
          <div className="cisco-logo">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="8" fill="#00BCEB" />
              <path d="M8 28 L24 16 L40 28" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 32 L24 22 L36 32" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
              <circle cx="24" cy="14" r="3" fill="white" />
            </svg>
          </div>
          <div className="header-text">
            <span className="exam-label">CERTIFICATION EXAMINATION</span>
            <h1>CCNA Practice Test</h1>
            <p>Cisco Certified Network Associate</p>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-header">
            <span className="badge">200-301 EXAM</span>
            <span className="badge badge-time">⏱ 90 Minutes • 30 Questions</span>
          </div>

          <div className="form-group">
            <label>Full Name <span className="req">*</span></label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => { setName(e.target.value); setErrors(p => ({...p, name: null})); }}
              className={errors.name ? "error" : ""}
              autoComplete="off"
            />
            {errors.name && <span className="err-msg">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>NIS / Exam ID <span className="req">*</span></label>
            <input
              type="text"
              placeholder="e.g. 2024001"
              value={examId}
              onChange={(e) => { setExamId(e.target.value); setErrors(p => ({...p, examId: null})); }}
              className={errors.examId ? "error" : ""}
              autoComplete="off"
            />
            {errors.examId && <span className="err-msg">{errors.examId}</span>}
          </div>

         

          <div className="rules-box">
            <h3>📋 Exam Rules & Anti-Cheat Policy</h3>
            <ul>
              <li>🖥️ Exam will run in <strong>fullscreen mode</strong> — do not exit</li>
              <li>🚫 <strong>Tab switching</strong> is monitored and recorded</li>
              <li>⌨️ All <strong>keyboard shortcuts</strong> are disabled</li>
              <li>🖱️ <strong>Right-click</strong> and inspect are blocked</li>
              <li>⚠️ <strong>3 violations</strong> = automatic exam submission</li>
              <li>🔒 Questions are <strong>randomized</strong> — one way only (no back)</li>
              <li>⏰ Timer auto-submits when time is up</li>
            </ul>
          </div>

          <div className="agree-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => { setAgreed(e.target.checked); setErrors(p => ({...p, agreed: null})); }}
              />
              <span>I understand and agree to the exam rules and anti-cheat policy</span>
            </label>
            {errors.agreed && <span className="err-msg">{errors.agreed}</span>}
          </div>

          <button className="start-btn" onClick={handleSubmit}>
            <span>Begin Examination</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 18l8-8-8-8-1.4 1.4L15.2 9H2v2h13.2l-6.6 6.6z"/>
            </svg>
          </button>
        </div>

        <div className="login-footer">
          <button className="dash-link" onClick={onDashboard}>Teacher Dashboard →</button>
        </div>
        <div className="login-footer">
          <span>Powered by</span>
          <strong>CBT System v2.0</strong>
          <span>•</span>
          <span>Secure Assessment Platform</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
