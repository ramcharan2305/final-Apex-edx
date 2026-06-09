// Exact raw from the error message - embedded to avoid file deps
const RAW = ` {
"explanation": "Machine learning is a subset of artificial intelligence that involves the use of algorithms and statistical models to enable machines to learn from data, make decisions, and improve their performance over time. It has various applications in image and speech recognition, natural language processing, decision-making, and predictive modeling, among others. At a fundamental level, machine learning involves training a model on a dataset to learn patterns and correlations, and then using this knowledge to make predictions or decisions on new, unseen data.",
"Machines are trained on large datasets to learn relationships and make predictions or decisions. This is achieved through different algorithms such as Neural Networks, Decision Trees, and Support Vector Machines. The accuracy of the models depends on various factors including the quality of data, the choice of algorithm, the model complexity, and the amount of training data.",
"videos": [
{"title": "Machine Learning for Beginners | Siraj Raval", "url": "https://www.youtube.com/watch?v=1mVfQY2sZ3o"},
{"title": "Introduction to Machine Learning", "url": "https://www.youtube.com/watch?v=0M6gP8Fk2tU"},
{"title": "Machine Learning for Everyone - Andrew Ng | Machine Learning Tutorial", "url": "https://www.youtube.com/results?search_query=machine+learning+tutorial+andrew+ng"}
]`;

const stripFences = (text) => { let c = text.trim(); c = c.replace(/^```(json)?\s*\n?/, ''); c = c.replace(/\n?```\s*$/, ''); return c.trim(); };
const stripped = stripFences(RAW);
console.log('len:', stripped.length);
console.log('First char:', JSON.stringify(stripped[0]));
console.log('Char 1 (idx=0):', JSON.stringify(stripped[0]));

// Do the depth walk with debug
let depth = 0, inStr = false, strChar = '', fi = -1;
for (let i = 0; i < stripped.length; i++) {
  const ch = stripped[i];
  if (inStr) { if (ch === '\\') { i++; continue; } if (ch === strChar) { inStr = false; } continue; }
  if (ch === '"' || ch === "'") { inStr = true; strChar = ch; if (i < 20 || i > stripped.length-20) console.log('STR OPEN', i, 'context:', JSON.stringify(stripped.substring(Math.max(0,i-5), i+10))); continue; }
  if (ch === '[' || ch === '{') { depth++; if (depth <= 3) console.log('UP', i, ch, 'depth='+depth, 'ctx:', JSON.stringify(stripped.substring(Math.max(0,i-5), i+5))); continue; }
  if (ch === ']' || ch === '}') { depth--; if (depth <= 3) console.log('DOWN', i, ch, 'depth='+depth, 'ctx:', JSON.stringify(stripped.substring(Math.max(0,i-5), i+5))); if (depth === 0) { console.log('>>> FOUND CLOSE at', i); fi = i; break; } continue; }
}
console.log('fi:', fi, 'textLen:', stripped.length, 'starts with:', JSON.stringify(stripped.slice(0,3)), 'ends with:', JSON.stringify(stripped.slice(-5)));
