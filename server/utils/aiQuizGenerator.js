/**
 * AI Quiz Generator Utility using Google Gemini REST API
 * Keeps API keys strictly on the backend (server/.env).
 */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Generate multiple-choice quiz questions using Gemini API.
 * @param {Object} params
 * @param {string} params.subject - Subject name (required)
 * @param {string} params.chapter - Chapter name (required)
 * @param {string} [params.topics] - Optional single or multiple comma-separated topics
 * @param {number} [params.numQuestions=5] - Number of questions (1 to 20)
 * @param {string} [params.difficulty='Medium'] - Easy, Medium, or Hard
 */
async function generateQuizWithAI({
  subject,
  chapter,
  topics = '',
  numQuestions = 5,
  difficulty = 'Medium',
}) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || !apiKey.trim()) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your free Google AI Studio API key in server/.env and restart the server.'
    );
    err.statusCode = 400;
    throw err;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const count = Math.min(20, Math.max(1, Number(numQuestions) || 5));
  const cleanTopics = topics ? topics.trim() : '';

  const topicInstruction = cleanTopics
    ? `Focus specifically on the following topic(s): ${cleanTopics}. If multiple topics are listed, distribute questions evenly across them.`
    : `Cover the core concepts across the entire chapter "${chapter.trim()}".`;

  const prompt = `
You are an experienced college professor creating an academic multiple-choice quiz.

Subject: ${subject.trim()}
Chapter: ${chapter.trim()}
${topicInstruction}
Difficulty Level: ${difficulty}
Number of Questions: ${count}

Requirements:
- Generate exactly ${count} multiple-choice questions.
- Each question must have exactly 4 distinct options.
- "correctAnswer" must be the 0-based index (0, 1, 2, or 3) of the single correct option in "options".
- Also provide a concise, clear "title" for this quiz.
- Make questions clear, accurate, and appropriate for college students.
`.trim();

  // Structured JSON schema so Gemini returns valid JSON matching our Quiz schema
  const requestBody = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          questions: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                questionText: { type: 'STRING' },
                options: {
                  type: 'ARRAY',
                  items: { type: 'STRING' },
                },
                correctAnswer: { type: 'INTEGER' },
              },
              required: ['questionText', 'options', 'correctAnswer'],
            },
          },
        },
        required: ['title', 'questions'],
      },
    },
  };

  const url = `${GEMINI_API_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  const data = await response.json();

  if (!response.ok) {
    const apiMessage = data?.error?.message || 'Failed to generate quiz from Gemini API.';
    const err = new Error(`AI Service Error: ${apiMessage}`);
    err.statusCode = response.status === 400 || response.status === 401 || response.status === 403 ? 400 : 502;
    throw err;
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    const err = new Error('AI returned an empty response. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    const err = new Error('AI response could not be parsed as valid quiz JSON. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  // Sanitize and validate generated questions to match Quiz schema (4 options, valid correctAnswer 0..3)
  const validQuestions = (Array.isArray(parsed.questions) ? parsed.questions : [])
    .map((q) => {
      const options = Array.isArray(q.options)
        ? q.options.map((opt) => String(opt).trim()).filter(Boolean).slice(0, 4)
        : [];
      const correctIdx = Number(q.correctAnswer);

      if (
        !q.questionText ||
        !String(q.questionText).trim() ||
        options.length !== 4 ||
        !Number.isInteger(correctIdx) ||
        correctIdx < 0 ||
        correctIdx > 3
      ) {
        return null;
      }

      return {
        questionText: String(q.questionText).trim(),
        options,
        correctAnswer: correctIdx,
      };
    })
    .filter(Boolean);

  if (validQuestions.length === 0) {
    const err = new Error('AI did not return valid 4-option questions. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  const defaultTitle = cleanTopics
    ? `${subject.trim()}: ${chapter.trim()} (${cleanTopics})`
    : `${subject.trim()}: ${chapter.trim()}`;

  return {
    title: parsed.title && String(parsed.title).trim() ? String(parsed.title).trim() : defaultTitle,
    questions: validQuestions,
  };
}

module.exports = { generateQuizWithAI };
