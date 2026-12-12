import React from 'react';

/**
 * Reusable form section allowing a teacher to pick:
 * - No time limit ('none')
 * - Total quiz duration in minutes ('quiz')
 * - Time limit per question in seconds ('question')
 */
const QuizTimerSettings = ({
  timerMode,
  setTimerMode,
  quizTimeLimit,
  setQuizTimeLimit,
  questionTimeLimit,
  setQuestionTimeLimit,
}) => {
  return (
    <div className="timer-settings-box">
      <div className="form-group">
        <label htmlFor="timerMode">Timer Mode</label>
        <select
          id="timerMode"
          value={timerMode}
          onChange={(e) => setTimerMode(e.target.value)}
          className="select-input"
        >
          <option value="none">No Time Limit (Untimed)</option>
          <option value="quiz">Total Time for Entire Quiz (Minutes)</option>
          <option value="question">Time Limit Per Question (Seconds)</option>
        </select>
      </div>

      {timerMode === 'quiz' && (
        <div className="form-group">
          <label htmlFor="quizTimeLimit">Total Quiz Duration (Minutes) *</label>
          <input
            type="number"
            id="quizTimeLimit"
            min="1"
            max="180"
            value={quizTimeLimit}
            onChange={(e) => setQuizTimeLimit(e.target.value)}
            placeholder="e.g., 10"
            required
          />
          <small className="input-hint">
            Quiz will automatically submit when the total countdown reaches 00:00 (1 to 180 minutes).
          </small>
        </div>
      )}

      {timerMode === 'question' && (
        <div className="form-group">
          <label htmlFor="questionTimeLimit">Time Per Question (Seconds) *</label>
          <input
            type="number"
            id="questionTimeLimit"
            min="5"
            max="300"
            value={questionTimeLimit}
            onChange={(e) => setQuestionTimeLimit(e.target.value)}
            placeholder="e.g., 30"
            required
          />
          <small className="input-hint">
            Students see one question at a time; it automatically moves to the next question when time runs out (5 to 300 seconds).
          </small>
        </div>
      )}
    </div>
  );
};

export default QuizTimerSettings;
