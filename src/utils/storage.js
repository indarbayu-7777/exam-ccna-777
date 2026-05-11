const STORAGE_KEY = "cbt_ccna_exam";
const RESULTS_KEY = "cbt_ccna_results";

export const saveExamState = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Could not save exam state:", e);
  }
};

export const loadExamState = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const clearExamState = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
};

export const saveResult = (result) => {
  try {
    const results = getAllResults();
    results.push({ ...result, timestamp: Date.now() });
    localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
  } catch {}
};

export const getAllResults = () => {
  try {
    const data = localStorage.getItem(RESULTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const clearAllResults = () => {
  try {
    localStorage.removeItem(RESULTS_KEY);
  } catch {}
};
