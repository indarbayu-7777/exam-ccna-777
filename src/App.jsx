import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import ExamPage from "./pages/ExamPage";
import ResultPage from "./pages/ResultPage";
import Dashboard from "./pages/Dashboard";
import MobileBlock from "./components/MobileBlock";
import { clearExamState } from "./utils/storage";

const VIEWS = { LOGIN: "login", EXAM: "exam", RESULT: "result", DASHBOARD: "dashboard" };

function App() {
  const [view, setView] = useState(VIEWS.LOGIN);
  const [student, setStudent] = useState(null);
  const [result, setResult] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (window.location.hash === "#dashboard") {
      setView(VIEWS.DASHBOARD);
    }
  }, []);

  const handleStart = (studentData) => {
    setStudent(studentData);
    clearExamState();
    setView(VIEWS.EXAM);
  };

  const handleComplete = (examResult) => {
    setResult(examResult);
    setView(VIEWS.RESULT);
  };

  const handleRetry = () => {
    clearExamState();
    setView(VIEWS.LOGIN);
  };

  if (isMobile && view !== VIEWS.DASHBOARD) {
    return <MobileBlock />;
  }

  if (view === VIEWS.DASHBOARD) {
    return <Dashboard onBack={() => setView(VIEWS.LOGIN)} />;
  }

  if (view === VIEWS.LOGIN) {
    return <LoginPage onStart={handleStart} onDashboard={() => setView(VIEWS.DASHBOARD)} />;
  }

  if (view === VIEWS.EXAM) {
    return <ExamPage student={student} onComplete={handleComplete} />;
  }

  if (view === VIEWS.RESULT) {
    return <ResultPage result={result} onRetry={handleRetry} onDashboard={() => setView(VIEWS.DASHBOARD)} />;
  }

  return null;
}

export default App;
