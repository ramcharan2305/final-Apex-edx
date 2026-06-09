const RAW = ` {
"explanation": "Machine learning is a subset of artificial intelligence that involves the use of algorithms and statistical models to enable machines to learn from data, make decisions, and improve their performance over time. It has various applications in image and speech recognition, natural language processing, decision-making, and predictive modeling, among others. At a fundamental level, machine learning involves training a model on a dataset to learn patterns and correlations, and then using this knowledge to make predictions or decisions on new, unseen data.",
"Machines are trained on large datasets to learn relationships and make predictions or decisions. This is achieved through different algorithms such as Neural Networks, Decision Trees, and Support Vector Machines. The accuracy of the models depends on various factors including the quality of data, the choice of algorithm, the model complexity, and the amount of training data.",
"videos": [
{"title": "Machine Learning for Beginners | Siraj Raval", "url": "https://www.youtube.com/watch?v=1mVfQY2sZ3o"},
{"title": "Introduction to Machine Learning", "url": "https://www.youtube.com/watch?v=0M6gP8Fk2tU"},
{"title": "Machine Learning for Everyone - Andrew Ng | Machine Learning Tutorial", "url": "https://www.youtube.com/results?search_query=machine+learning+tutorial+andrew+ng"}
]`;

// REWRITTEN: find the closing quote of "explanation" by scanning BACKWARD from "videos"
function findExplAndOrphan(s) {
  // Locate "videos" key
  const vidIdx = s.indexOf('"videos"');
  console.log('videos at:', vidIdx);

  // Find the last '"' before "videos" that is NOT escaped — that closes the orphan
  for (let i = vidIdx - 1; i >= 0; i--) {
    const ch = s[i];
    if (ch === '"' && s[i - 1] !== '\\') {
      console.log('orphan closing " at', i, 'context:', JSON.stringify(s.substring(i - 5, i + 5)));
      // Now find "videos" key backwards from here to find orphan start
      const orphanStart = s.lastIndexOf('"', i - 1);
      if (orphanStart > 0) {
        const orphanContent = s.substring(orphanStart + 1, i);
        console.log('orphanContent[:80]:', orphanContent.substring(0, 80));
      }
      break;
    }
  }

  // Now find the explanation field opening quote
  const explIdx = s.indexOf('"explanation"');
  console.log('explanation at:', explIdx);
  const explValueStart = s.indexOf('"', explIdx + 14);
  console.log('explanation value opening " at:', explValueStart);

  // Find closing " of explanation by walking back from orphan start
  const vidCloseQuote = (() => {
    for (let i = vidIdx - 1; i >= 0; i--) {
      if (s[i] === '"' && s[i - 1] !== '\\') return i;
    }
    return -1;
  })();
  console.log('orphan/videos closing " at:', vidCloseQuote);
  const orphanOpener = s.lastIndexOf('"', vidCloseQuote - 1);
  console.log('orphan opener at:', orphanOpener);
  if (orphanOpener > 0) {
    // graft orphan into explanation
    const explClose = s.lastIndexOf('"', orphanOpener - 1);
    console.log('explanation real close at:', explClose);
    // Replace the gap
    const before = s.substring(0, explClose + 1);
    const orphan = s.substring(orphanOpener + 1, vidCloseQuote);
    const after = s.substring(vidCloseQuote); // includes the closing " of orphan
    console.log('BEFORE[:80]:', before.slice(-80));
    console.log('ORPHAN[:80]:', orphan.substring(0, 80));
    console.log('AFTER[:60]:', after.substring(0, 60));

    const merged = before + orphan + '\n\n' + after;
    // What does it parse to?
    try { const p = JSON.parse(merged); console.log('MERGED PARSE OK'); console.log('explanation[:200]:', p.explanation?.substring(0, 200)); console.log('videos:', p.videos?.length); }
    catch (e2) { console.error('MERGED PARSE FAIL:', e2.message); }
  }
}

const stripFences = (text) => { let c=text.trim(); c=c.replace(/^```(json)?\s*\n?/, ''); c=c.replace(/\n?```\s*$/, ''); return c.trim(); };
const stripped = stripFences(RAW);

const fo = Math.min(stripped.indexOf('['), stripped.indexOf('{'));
const oc = stripped[fo] === '[' ? ']' : '}';
let depth = 0, inStr = false, sc = '', fi = -1;
for (let i = fo; i < stripped.length; i++) {
  const ch = stripped[i];
  if (inStr) { if (ch === '\\') { i++; continue; } if (ch === sc) { inStr = false; } continue; }
  if (ch === '"' || ch === "'") { inStr = true; sc = ch; continue; }
  if (ch === '[' || ch === '{') { depth++; continue; }
  if (ch === ']' || ch === '}') { depth--; if (depth === 0) { fi = i; break; } continue; }
}
const raw = fi >= 0 ? stripped.slice(fo, fi + 1) : (() => { let t = stripped.slice(fo); let o = (t.match(/[\[\{]/g) || []).length, c = (t.match(/[\]\}]/g) || []).length; if (o > c) t += oc.repeat(o - c); return t; })();

findExplAndOrphan(raw);
