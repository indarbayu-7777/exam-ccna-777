import { useEffect, useCallback } from "react";

export const useAntiCheat = ({ onViolation, maxViolations = 3, isActive }) => {
  const handleViolation = useCallback(
    (type) => {
      if (!isActive) return;
      onViolation(type);
    },
    [isActive, onViolation]
  );

  // Block right-click
  useEffect(() => {
    if (!isActive) return;
    const handler = (e) => {
      e.preventDefault();
      handleViolation("right_click");
      return false;
    };
    document.addEventListener("contextmenu", handler);
    return () => document.removeEventListener("contextmenu", handler);
  }, [isActive, handleViolation]);

  // Block keyboard shortcuts
  useEffect(() => {
    if (!isActive) return;
    const handler = (e) => {
      const blockedKeys = [
        { key: "F12" },
        { ctrl: true, shift: true, key: "I" },
        { ctrl: true, shift: true, key: "J" },
        { ctrl: true, shift: true, key: "C" },
        { ctrl: true, key: "u" },
        { ctrl: true, key: "U" },
        { ctrl: true, key: "c" },
        { ctrl: true, key: "C" },
        { ctrl: true, key: "v" },
        { ctrl: true, key: "V" },
        { ctrl: true, key: "s" },
        { ctrl: true, key: "S" },
        { ctrl: true, key: "a" },
        { ctrl: true, key: "A" },
        { ctrl: true, key: "p" },
        { ctrl: true, key: "P" },
        { key: "PrintScreen" },
        { key: "F5" },
        { ctrl: true, key: "r" },
        { ctrl: true, key: "R" },
        { ctrl: true, key: "F5" },
      ];

      const isBlocked = blockedKeys.some((combo) => {
        if (combo.ctrl && !e.ctrlKey) return false;
        if (combo.shift && !e.shiftKey) return false;
        if (combo.alt && !e.altKey) return false;
        return e.key === combo.key;
      });

      if (isBlocked) {
        e.preventDefault();
        e.stopPropagation();
        handleViolation("keyboard_shortcut");
        return false;
      }
    };
    document.addEventListener("keydown", handler, true);
    return () => document.removeEventListener("keydown", handler, true);
  }, [isActive, handleViolation]);

  // Detect tab switching / visibility change
  useEffect(() => {
    if (!isActive) return;
    const handler = () => {
      if (document.hidden) {
        handleViolation("tab_switch");
      }
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [isActive, handleViolation]);

  // Detect window blur (alt-tab, minimize)
  useEffect(() => {
    if (!isActive) return;
    const handler = () => handleViolation("window_blur");
    window.addEventListener("blur", handler);
    return () => window.removeEventListener("blur", handler);
  }, [isActive, handleViolation]);

  // Fullscreen management
  const requestFullscreen = useCallback(() => {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
  }, []);

  const isFullscreen = useCallback(() => {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement
    );
  }, []);

  // Detect fullscreen exit
  useEffect(() => {
    if (!isActive) return;
    const handler = () => {
      if (!isFullscreen()) {
        handleViolation("fullscreen_exit");
      }
    };
    document.addEventListener("fullscreenchange", handler);
    document.addEventListener("webkitfullscreenchange", handler);
    document.addEventListener("mozfullscreenchange", handler);
    return () => {
      document.removeEventListener("fullscreenchange", handler);
      document.removeEventListener("webkitfullscreenchange", handler);
      document.removeEventListener("mozfullscreenchange", handler);
    };
  }, [isActive, isFullscreen, handleViolation]);

  // Block text selection
  useEffect(() => {
    if (!isActive) return;
    document.body.style.userSelect = "none";
    document.body.style.webkitUserSelect = "none";
    return () => {
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";
    };
  }, [isActive]);

  return { requestFullscreen, isFullscreen };
};
