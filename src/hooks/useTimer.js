import { useState, useEffect, useRef, useCallback } from "react";

export const useTimer = ({ duration, onExpire, isActive }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const savedTimeRef = useRef(duration);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = savedTimeRef.current - elapsed;
      if (remaining <= 0) {
        setTimeLeft(0);
        clearInterval(intervalRef.current);
        onExpire();
      } else {
        setTimeLeft(remaining);
      }
    }, 500);
  }, [onExpire]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      savedTimeRef.current = timeLeft;
      clearInterval(intervalRef.current);
    }
  }, [timeLeft]);

  useEffect(() => {
    if (isActive) {
      start();
    } else {
      stop();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const percentage = (timeLeft / duration) * 100;
  const isWarning = timeLeft <= 300; // 5 minutes warning
  const isDanger = timeLeft <= 60; // 1 minute danger

  return { timeLeft, formattedTime: formatTime(timeLeft), percentage, isWarning, isDanger };
};
