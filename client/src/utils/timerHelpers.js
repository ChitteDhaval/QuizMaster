/**
 * Format a human-readable summary of a quiz's timer settings.
 */
export const formatQuizTimerLabel = (quiz) => {
  if (!quiz || !quiz.timerMode || quiz.timerMode === 'none') {
    return 'No Time Limit';
  }
  if (quiz.timerMode === 'quiz') {
    const mins = quiz.quizTimeLimit || 10;
    return `${mins} min (Whole Quiz)`;
  }
  if (quiz.timerMode === 'question') {
    const secs = quiz.questionTimeLimit || 30;
    return `${secs}s / Question`;
  }
  return 'No Time Limit';
};

/**
 * Format seconds into MM:SS string (e.g., 125 -> "02:05").
 */
export const formatCountdown = (totalSeconds) => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * Validate teacher timer settings before sending to API.
 * Returns an error string or null if valid.
 */
export const validateTimerFields = (timerMode, quizTimeLimit, questionTimeLimit) => {
  if (timerMode === 'quiz') {
    const mins = Number(quizTimeLimit);
    if (!Number.isFinite(mins) || mins < 1 || mins > 180) {
      return 'Total quiz duration must be between 1 and 180 minutes.';
    }
  }
  if (timerMode === 'question') {
    const secs = Number(questionTimeLimit);
    if (!Number.isFinite(secs) || secs < 5 || secs > 300) {
      return 'Time per question must be between 5 and 300 seconds.';
    }
  }
  return null;
};
