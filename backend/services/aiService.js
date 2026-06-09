const { Groq } = require('groq-sdk');

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const MODEL = 'llama-3.1-8b-instant';

// Strip markdown fences (```json / ```) that the model wraps around JSON
const stripFences = (text) => {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(json)?\s*\n?/, '');
  cleaned = cleaned.replace(/\n?```\s*$/, '');
  return cleaned.trim();
};

// Find the outermost balanced JSON region starting from the FIRST
// top-level [ or { in the string (depth == 1 at that point).
// Depth-walking from there correctly captures the entire outer [...]
// or {...} block even when nested arrays/objects exist inside.
// If no balanced closing bracket is found (truncated response), falls
// back to greedy-regex and auto-closes any unclosed brackets.
const findJSON = (text) => {
  // Locate the first [ or { in the string
  const firstOpen = (() => {
    const a = text.indexOf('[');
    const b = text.indexOf('{');
    if (a === -1 && b === -1) return -1;
    if (a === -1) return b;
    if (b === -1) return a;
    return Math.min(a, b);
  })();

  if (firstOpen === -1) return null;

  const openChar = text[firstOpen]; // '[' or '{'
  const closeChar = openChar === '[' ? ']' : '}';

  let depth = 0;
  let inStr = false;
  let strChar = '';
  let foundIdx = -1;

  for (let i = firstOpen; i < text.length; i++) {
    const ch = text[i];

    if (inStr) {
      if (ch === '\\') { i++; continue; }
      if (ch === strChar) { inStr = false; }
      continue;
    }

    if (ch === '"' || ch === "'") { inStr = true; strChar = ch; continue; }

    if (ch === '[' || ch === '{') { depth++; continue; }
    if (ch === ']' || ch === '}') { depth--; if (depth === 0) { foundIdx = i; break; } continue; }
  }

  if (foundIdx >= 0) return text.slice(firstOpen, foundIdx + 1);

  // Truncated — greedy fallback with auto-close
  let tail = text.slice(firstOpen);
  const oc = (tail.match(/[\[\{]/g) || []).length;
  const cc = (tail.match(/[\]\}]/g) || []).length;
  if (oc > cc) {
    tail += closeChar.repeat(oc - cc);
  }
  return tail;
};

const parseJSON = (text) => {
  // 1. Strip markdown fences
  const stripped = text.replace(/```json?\s*\n?/g, '').replace(/\n?```\s*/g, '').trim();

  // 2. Extract balanced JSON block
  const raw = findJSON(stripped);
  if (!raw) {
    console.error('Raw response (no JSON found):\n', text);
    throw new Error('Could not parse AI response as JSON');
  }

  // 3. Collapse raw newlines/control chars inside string values
  let inStr = false, strChar = '', result = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (!inStr && (ch === '"' || ch === "'")) { inStr = true; strChar = ch; result += ch; continue; }
    if (inStr && ch === strChar && raw[i - 1] !== '\\') { inStr = false; result += ch; continue; }
    if (inStr && ch.charCodeAt(0) < 32) { result += ' '; continue; }
    result += ch;
  }

  try {
    return JSON.parse(result);
  } catch (e) {
    console.error('Failed to parse after cleanup:', e.message, 'raw match was:\n', raw);
    throw new Error('Could not parse AI response as JSON');
  }
};

const getCompletion = async (prompt, maxTokens) => {
  const message = await client.chat.completions.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });
  return message.choices[0].message.content;
};

const generateRoadmap = async (topic, level, goal) => {
  try {
    const prompt = `Generate a structured learning roadmap for the topic: "${topic}" at ${level} level with goal: "${goal}".

Return ONLY a valid JSON array (no markdown, no code blocks, just pure JSON) with exactly 5-7 steps. Each step must have these exact fields:
- step: (number starting from 1)
- title: (clear topic name)
- description: (2-3 sentences about what to learn)
- difficulty: (Beginner/Intermediate/Advanced)
- duration: (e.g., "3 Days", "1 Week")

Example format (return similar structure):
[
{
"step": 1,
"title": "Fundamentals",
"description": "Learn the basic concepts and theory.",
"difficulty": "Beginner",
"duration": "3 Days"
}
]

Generate ${level === 'Beginner' ? '5' : level === 'Intermediate' ? '6' : '7'} steps that progressively increase in difficulty.`;

    const responseText = await getCompletion(prompt, 1024);
    const roadmapData = parseJSON(responseText);
    return roadmapData;
  } catch (error) {
    console.error('Error generating roadmap:', error);
    throw error;
  }
};

const generateQuiz = async (topic, stepTitle, difficulty) => {
  try {
    const prompt = `Generate a quiz with 5 multiple-choice questions for the topic: "${topic}", Step: "${stepTitle}" at ${difficulty} level.

Return ONLY a valid JSON array (no markdown, no code blocks, just pure JSON). Each question must have these exact fields:
- question: (the question text)
- options: (array of exactly 4 options as strings)
- correctAnswer: (the correct option as a string, must be one of the 4 options)
- explanation: (1-2 line explanation of why the correct answer is right and optionally why others are wrong)

Example format:
[
{
"question": "What is...?",
"options": ["Option A", "Option B", "Option C", "Option D"],
"correctAnswer": "Option B",
"explanation": "Option B is correct because..."
}
]

Generate 5 questions for this topic at ${difficulty} level. Ensure each question is unique and tests different concepts.`;

    const responseText = await getCompletion(prompt, 2048);
    const quizData = parseJSON(responseText);
    return quizData;
  } catch (error) {
    console.error('Error generating quiz:', error);
    throw error;
  }
};

const generateRecommendation = async (userProgress, weakAreas, strongAreas) => {
  try {
    const prompt = `Based on a learner's progress data, provide 2-3 specific, actionable recommendations to improve their learning.

User Data:
- Progress: ${userProgress}%
- Weak Areas: ${weakAreas.join(', ')}
- Strong Areas: ${strongAreas.join(', ')}

Provide recommendations that are:
1. Specific and actionable
2. Based on their weak areas
3. Encouraging and motivating

Return ONLY a JSON object (no markdown) with this structure:
{
"recommendations": [
"Recommendation 1",
"Recommendation 2",
"Recommendation 3"
]
}`;

    const responseText = await getCompletion(prompt, 512);
    const recommendationData = parseJSON(responseText);
    return recommendationData.recommendations;
  } catch (error) {
    console.error('Error generating recommendation:', error);
    throw error;
  }
};

const generateStudyMaterial = async (topic, stepTitle, difficulty, description) => {
  try {
    const prompt = `You are an expert educator. Write a comprehensive study summary for the topic "${topic}", step "${stepTitle}" (${difficulty} level).

Write exactly 2 paragraphs covering:
1. Key concepts and definitions related to this topic.
2. Practical context and real-world applications.

Plain text only, no markdown, no bullet points, no code blocks.`;

    const responseText = await getCompletion(prompt, 1024);
    return responseText.trim();
  } catch (error) {
    console.error('Error generating study material:', error);
    throw error;
  }
};

module.exports = {
  generateRoadmap,
  generateQuiz,
  generateRecommendation,
  generateStudyMaterial,
};
