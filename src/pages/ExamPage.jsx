import { useState, useEffect, useCallback, useRef } from "react";
import { useAntiCheat } from "../hooks/useAntiCheat";
import { useTimer } from "../hooks/useTimer";
import { saveExamState } from "../utils/storage";
import { getRandomQuestions, shuffleOptions } from "../data/questions";
import { questionBank } from "../data/questions";
import { getExhibit } from "../data/exhibits";
import "./ExamPage.css";

const EXAM_DURATION = 90 * 60;
const MAX_VIOLATIONS = 3;

const ExamPage = ({ student, onComplete }) => {
  const [questions] = useState(() => getRandomQuestions(100 ).map(shuffleOptions));
  // const [questions] = useState(() => questionBank.slice(0, 100).map(shuffleOptions));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [violations, setViolations] = useState([]);
  const [showWarning, setShowWarning] = useState(null);
  const [warningCount, setWarningCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const warningTimeout = useRef(null);
  const timeLeftRef = useRef(EXAM_DURATION);

  const currentQ = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const answeredCount = Object.keys(answers).length;

  // Multi-answer support: answers stored as array for multiAnswer questions
  const currentAnswer = answers[currentQ.id];
  const isAnswered = currentQ.multiAnswer
    ? Array.isArray(currentAnswer) && currentAnswer.length > 0
    : !!currentAnswer;

  // Count correct answers needed for multi-answer
  const correctCount = currentQ.multiAnswer ? currentQ.correct.length : 1;

  const doSubmit = useCallback((reason = "manual") => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});

    let correct = 0;
    questions.forEach((q) => {
      const ans = answers[q.id];
      if (q.multiAnswer) {
        const sortedAns = Array.isArray(ans) ? [...ans].sort().join("") : "";
        const sortedCorrect = [...q.correct].sort().join("");
        if (sortedAns === sortedCorrect) correct++;
      } else {
        if (ans === q.correct) correct++;
      }
    });

    const score = Math.round((correct / questions.length) * 100);
    const result = {
      student, score, correct, total: questions.length,
      passed: score >= 70, violations, answers, questions,
      reason, duration: EXAM_DURATION - timeLeftRef.current,
      timestamp: Date.now(),
    };
    onComplete(result);
  }, [isSubmitting, questions, answers, student, violations, onComplete]);

  const handleViolation = useCallback((type) => {
    const violation = { type, time: new Date().toLocaleTimeString(), question: currentIndex + 1 };
    setViolations((prev) => {
      const newV = [...prev, violation];
      const count = newV.length;
      setWarningCount(count);
      const messages = {
        tab_switch: "⚠️ Tab Switch Terdeteksi",
        window_blur: "⚠️ Fokus Window Hilang",
        fullscreen_exit: "⚠️ Fullscreen Dinonaktifkan",
        right_click: "🚫 Klik Kanan Diblokir",
        keyboard_shortcut: "🚫 Shortcut Diblokir",
      };
      setShowWarning({
        title: messages[type] || "⚠️ Pelanggaran Terdeteksi",
        message: `Tindakan ini tidak diizinkan selama ujian. Pelanggaran ${count}/${MAX_VIOLATIONS}`,
        autoClose: ["right_click", "keyboard_shortcut"].includes(type),
      });
      if (warningTimeout.current) clearTimeout(warningTimeout.current);
      if (["right_click", "keyboard_shortcut"].includes(type)) {
        warningTimeout.current = setTimeout(() => setShowWarning(null), 2500);
      }
      if (count >= MAX_VIOLATIONS) {
        setTimeout(() => doSubmit("auto_violation"), 2000);
      }
      return newV;
    });
    if (type === "fullscreen_exit") {
      setTimeout(() => {
        const el = document.documentElement;
        if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
      }, 500);
    }
  }, [currentIndex, doSubmit]);

  const { requestFullscreen } = useAntiCheat({
    onViolation: handleViolation,
    maxViolations: MAX_VIOLATIONS,
    isActive: !isSubmitting,
  });

  const { formattedTime, percentage, isWarning, isDanger, timeLeft } = useTimer({
    duration: EXAM_DURATION,
    onExpire: () => doSubmit("time_up"),
    isActive: !isSubmitting,
  });

  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);
  useEffect(() => { setTimeout(() => requestFullscreen(), 300); }, []);
  useEffect(() => { saveExamState({ answers, currentIndex, student }); }, [answers, currentIndex]);
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); e.returnValue = "Exam in progress!"; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const handleAnswer = (optionId) => {
  if (currentQ.multiAnswer) {
    const current = Array.isArray(answers[currentQ.id])
      ? answers[currentQ.id]
      : [];

    const already = current.includes(optionId);

    const updated = already
      ? current.filter((x) => x !== optionId)
      : [...current, optionId];

    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: updated,
    }));
  } else {
    // SINGLE ANSWER
    // user still can change selection

    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionId,
    }));
  }
};

  const handleNext = () => {
    if (!isAnswered) {
      setShowWarning({ title: "⚠️ Belum Ada Jawaban", message: "Pilih jawaban terlebih dahulu sebelum melanjutkan.", autoClose: true });
      if (warningTimeout.current) clearTimeout(warningTimeout.current);
      warningTimeout.current = setTimeout(() => setShowWarning(null), 2500);
      return;
    }
    if (isLastQuestion) { setShowSubmitConfirm(true); }
    else { setCurrentIndex(i => i + 1); }
  };

  const exhibitImg = currentQ.hasExhibit ? getExhibit(currentQ.exhibitKey) : null;
  const progressPct = ((currentIndex + 1) / questions.length) * 100;
  const answeredPct = (answeredCount / questions.length) * 100;

  return (
    <div className="exam-page">
      {/* Watermark */}
      <div className="watermark">
        {Array(12).fill(null).map((_, i) => (
          <span key={i}>PROPERTY OF {student.classRoom} — {student.name.toUpperCase()}</span>
        ))}
      </div>

      {/* Warning Overlay */}
      {showWarning && (
        <div className={`warning-overlay ${showWarning.autoClose ? "auto" : ""}`}>
          <div className="warning-box">
            <div className="warning-icon">🚨</div>
            <h3>{showWarning.title}</h3>
            <p>{showWarning.message}</p>
            <div className="violation-bar">
              {Array(MAX_VIOLATIONS).fill(null).map((_, i) => (
                <div key={i} className={`v-dot ${i < warningCount ? "active" : ""}`} />
              ))}
            </div>
            {!showWarning.autoClose && (
              <button className="warning-btn" onClick={() => { setShowWarning(null); requestFullscreen(); }}>
                Kembali ke Ujian
              </button>
            )}
          </div>
        </div>
      )}

      {/* Submit Confirm */}
      {showSubmitConfirm && (
        <div className="warning-overlay">
          <div className="warning-box confirm-box">
            <div className="warning-icon">📋</div>
            <h3>Submit Ujian?</h3>
            <p>Anda telah menjawab <strong>{answeredCount}/{questions.length}</strong> soal.</p>
            <p style={{color: "#7090b0", fontSize: "13px"}}>Tindakan ini tidak dapat dibatalkan.</p>
            <div className="confirm-btns">
              <button className="cancel-btn" onClick={() => setShowSubmitConfirm(false)}>Review</button>
              <button className="warning-btn" onClick={() => doSubmit("manual")}>Submit Sekarang</button>
            </div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="exam-topbar">
        <div className="topbar-left">
          <div className="exam-logo">
            <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="6" fill="#00BCEB"/>
              <path d="M8 28 L24 16 L40 28" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 34 L24 24 L36 34" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
            </svg>
            <span className="exam-title-text">CCNA 200-301</span>
          </div>
          <div className="student-tag">
            <span className="s-name">{student.name}</span>
            <span className="s-class">{student.classRoom} • {student.examId}</span>
          </div>
        </div>
        <div className="topbar-center">
          <div className="progress-info">
            <span>Soal {currentIndex + 1} dari {questions.length}</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
        <div className="topbar-right">
          <div className={`timer-block ${isWarning ? "warn" : ""} ${isDanger ? "danger" : ""}`}>
            <div className="timer-ring">
              <svg viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="18" className="ring-bg"/>
                <circle cx="22" cy="22" r="18" className="ring-fill"
                  strokeDasharray={`${113 * percentage / 100} 113`}
                  transform="rotate(-90 22 22)"
                />
              </svg>
              <span className="timer-text">{formattedTime}</span>
            </div>
            <span className="timer-label">Sisa Waktu</span>
          </div>
          <div className="violation-indicator">
            <span className="vi-label">Pelanggaran</span>
            <div className="vi-dots">
              {Array(MAX_VIOLATIONS).fill(null).map((_, i) => (
                <div key={i} className={`vi-dot ${i < violations.length ? "active" : ""}`} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Exam Area */}
      <div className="exam-body">
        <div className="exam-main">
          <div className="question-panel">
            <div className="q-meta">
              <span className="q-category">{currentQ.category}</span>
              <div className="q-meta-right">
                {currentQ.multiAnswer && (
                  <span className="multi-badge">Pilih {correctCount} Jawaban</span>
                )}
                <span className="q-number">Soal {currentIndex + 1}</span>
              </div>
            </div>

            {/* Exhibit Image */}
            {exhibitImg && (
              <div className="exhibit-container">
                <div className="exhibit-label">📊 Exhibit</div>
                <img src={exhibitImg} alt={`Exhibit untuk Soal ${currentIndex + 1}`} className="exhibit-img" />
              </div>
            )}

            <div className="q-text">{currentQ.question}</div>

            {currentQ.multiAnswer && (
              <div className="multi-hint">
                Pilih <strong>{correctCount}</strong> jawaban yang benar
                {Array.isArray(currentAnswer) && currentAnswer.length > 0 && (
                  <span className="multi-selected"> — {currentAnswer.length} dipilih</span>
                )}
              </div>
            )}

            <div className="options-list">
              {currentQ.options.map((opt, idx) => {
                const letter = ["A","B","C","D","E"][idx];
                let selected, dimmed;
                if (currentQ.multiAnswer) {
                  selected = Array.isArray(currentAnswer) && currentAnswer.includes(opt.id);
                  dimmed = false;
                } else {
                  selected = currentAnswer === opt.id;
                  dimmed = !!currentAnswer && !selected;
                }
                return (
                  <div
                    key={opt.id}
                    className={`option-item ${selected ? "selected" : ""} ${dimmed ? "dimmed" : ""}`}
                    onClick={() => handleAnswer(opt.id)}
                  >
                    <div className="option-letter">{letter}</div>
                    <div className="option-text">{opt.text}</div>
                    {selected && (
                      <div className="option-check">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M13.5 3.5L6 11 2.5 7.5l-1 1 4.5 4.5 8.5-8.5z"/>
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="q-footer">
              <div className="answered-info">
                <div className="answered-bar">
                  <div style={{ width: `${answeredPct}%` }} />
                </div>
                <span>{answeredCount}/{questions.length} dijawab</span>
              </div>
              <button
                className={`next-btn ${isAnswered ? "ready" : ""}`}
                onClick={handleNext}
              >
                {isLastQuestion ? "Submit Ujian" : "Soal Berikutnya"}
                <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 18l8-8-8-8-1.4 1.4L15.2 9H2v2h13.2l-6.6 6.6z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="exam-sidebar">
          <div className="sidebar-card">
            <h3>Lembar Jawaban</h3>
            <div className="answer-grid">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const answered = q.multiAnswer ? (Array.isArray(ans) && ans.length > 0) : !!ans;
                return (
                  <div key={q.id} className={`ag-cell ${answered ? "answered" : ""} ${idx === currentIndex ? "current" : ""}`}>
                    {idx + 1}
                  </div>
                );
              })}
            </div>
            <div className="legend">
              <div className="l-item"><div className="l-dot answered"/>Dijawab</div>
              <div className="l-item"><div className="l-dot current"/>Aktif</div>
              <div className="l-item"><div className="l-dot"/>Belum</div>
            </div>
          </div>
          <div className="sidebar-card info-card">
            <div className="info-row"><span>Total Soal</span><strong>{questions.length}</strong></div>
            <div className="info-row"><span>Dijawab</span><strong>{answeredCount}</strong></div>
            <div className="info-row"><span>Nilai Lulus</span><strong>70%</strong></div>
          </div>
          <button className="submit-early-btn" onClick={() => setShowSubmitConfirm(true)}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9 12l-4-4 1.4-1.4L9 9.2l4.6-4.6L15 6l-6 6z"/>
              <path d="M10 0C4.5 0 0 4.5 0 10s4.5 10 10 10 10-4.5 10-10S15.5 0 10 0zm0 18C5.6 18 2 14.4 2 10S5.6 2 10 2s8 3.6 8 8-3.6 8-8 8z"/>
            </svg>
            Submit Ujian
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExamPage;
