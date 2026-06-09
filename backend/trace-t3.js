// Embed the EXACT code from aiService.js and run against the exact failing raw
const RAW = ` {
"explanation": "Machine learning is a subset of artificial intelligence that involves the use of algorithms and statistical models to enable machines to learn from data, make decisions, and improve their performance over time. It has various applications in image and speech recognition, natural language processing, decision-making, and predictive modeling, among others. At a fundamental level, machine learning involves training a model on a dataset to learn patterns and correlations, and then using this knowledge to make predictions or decisions on new, unseen data.",
"Machines are trained on large datasets to learn relationships and make predictions or decisions. This is achieved through different algorithms such as Neural Networks, Decision Trees, and Support Vector Machines. The accuracy of the models depends on various factors including the quality of data, the choice of algorithm, the model complexity, and the amount of training data.",
"videos": [
{"title": "Machine Learning for Beginners | Siraj Raval", "url": "https://www.youtube.com/watch?v=1mVfQY2sZ3o"},
{"title": "Introduction to Machine Learning", "url": "https://www.youtube.com/watch?v=0M6gP8Fk2tU"},
{"title": "Machine Learning for Everyone - Andrew Ng | Machine Learning Tutorial", "url": "https://www.youtube.com/results?search_query=machine+learning+tutorial+andrew+ng"}
]`;

// ---- EXACT code from aiService.js ----
const MODEL = 'x';
function getCompletion(prompt, maxTokens) { return prompt; }
const MODEL = 'llama-3.1-8b-instant';
const getCompletion = (prompt) => prompt;

const stripFences = (text) => {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(json)?\s*\n?/, '');
  cleaned = cleaned.replace(/\n?```\s*$/, '');
  return cleaned.trim();
};

const findJSON = (text, _isArrayHint = true) => {
  const firstOpen = (() => {
    const a = text.indexOf('['), b = text.indexOf('{');
    if (a === -1 && b === -1) return -1;
    if (a === -1) return b;
    if (b === -1) return a;
    return Math.min(a, b); // <--- BUG: takes minimum, but { might be inside a value before the ]
  })();

  if (firstOpen === -1) return null;
  const openChar = text[firstOpen];
  const closeChar = openChar === '[' ? ']' : '}';
  let depth = 0, inStr = false, strChar = '', foundIdx = -1;

  for (let i = firstOpen; i < text.length; i++) {
    const ch = text[i];
    if (inStr) { if (ch === '\\') { i++; continue; } if (ch === strChar) { inStr = false; } continue; }
    if (ch === '"' || ch === "'") { inStr = true; strChar = ch; continue; }
    if (ch === '[' || ch === '{') { depth++; continue; }
    if (ch === ']' || ch === '}') { depth--; if (depth === 0) { foundIdx = i; break; } continue; }
  }

  if (foundIdx >= 0) return text.slice(firstOpen, foundIdx + 1);
  let tail = text.slice(firstOpen);
  const oc = (tail.match(/[\[\{]/g) || []).length, cc = (tail.match(/[\]\}]/g) || []).length;
  if (oc > cc) tail += closeChar.repeat(oc - cc);
  return tail;
};

const parseJSON = (text, isArray = true) => {
  const stripped = stripFences(text);
  const raw = findJSON(stripped, isArray);
  if (!raw) { throw new Error('Could not parse AI response as JSON'); }
  let cleaned = raw.trim().replace(/[""]/g, '"').replace(/['']/g, "'").replace(/,\s*(\]|\})/g, '$1');
  let inStr = false, strChar = '', result = '';
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (!inStr && (ch === '"' || ch === "'")) { inStr = true; strChar = ch; result += ch; continue; }
    if (inStr && ch === strChar && cleaned[i - 1] !== '\\') { inStr = false; result += ch; continue; }
    if (inStr && ch.charCodeAt(0) < 32) { result += ' '; continue; }
    result += ch;
  }
  try { return JSON.parse(result); }
  catch (e) { console.error('Failed to parse after cleanup, raw match was:\n', raw); throw new Error('Could not parse AI response as JSON'); }
};
// ---- END ----

// Run
try { console.log('PARSE OK'); } catch (e) { console.error('FAIL:', e.message); }
console.log('First open index:', Math.min(RAW.indexOf('['), RAW.indexOf('{')));
console.log('First [ at', RAW.indexOf('['), 'First { at', RAW.indexOf('{'));