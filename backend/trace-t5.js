const RAW = ` {
"explanation": "Machine learning is a subset of artificial intelligence that involves the use of algorithms and statistical models to enable machines to learn from data, make decisions, and improve their performance over time. It has various applications in image and speech recognition, natural language processing, decision-making, and predictive modeling, among others. At a fundamental level, machine learning involves training a model on a dataset to learn patterns and correlations, and then using this knowledge to make predictions or decisions on new, unseen data.",
"Machines are trained on large datasets to learn relationships and make predictions or decisions. This is achieved through different algorithms such as Neural Networks, Decision Trees, and Support Vector Machines. The accuracy of the models depends on various factors including the quality of data, the choice of algorithm, the model complexity, and the amount of training data.",
"videos": [
{"title": "Machine Learning for Beginners | Siraj Raval", "url": "https://www.youtube.com/watch?v=1mVfQY2sZ3o"},
{"title": "Introduction to Machine Learning", "url": "https://www.youtube.com/watch?v=0M6gP8Fk2tU"},
{"title": "Machine Learning for Everyone - Andrew Ng | Machine Learning Tutorial", "url": "https://www.youtube.com/results?search_query=machine+learning+tutorial+andrew+ng"}
]`;

const strip = t => { let c=t.trim(); c=c.replace(/^```(json)?\s*\n?/, ''); c=c.replace(/\n?```\s*$/, ''); return c.trim(); };

const stripped = strip(RAW);

// findJSON
const fo = Math.min(stripped.indexOf('['), stripped.indexOf('{'));
const oc = stripped[fo] === '[' ? ']' : '}';
let depth=0,inStr=false,sc,fi=-1;
for(let i=fo;i<stripped.length;i++){
  const ch=stripped[i];
  if(inStr){if(ch==='\\'){i++;continue;}if(ch===sc){inStr=false;}continue;}
  if(ch==='"'||ch==="'"){inStr=true;sc=ch;continue;}
  if(ch==='['||ch==='{'){depth++;continue;}
  if(ch===']'||ch==='}'){depth--;if(depth===0){fi=i;break;}continue;}
}
const raw = fi>=0 ? stripped.slice(fo,fi+1) : (()=>{let t=stripped.slice(fo);let o=(t.match(/[\[\{]/g)||[]).length,c2=(t.match(/[\]\}]/g)||[]).length;if(o>c2)t+=oc.repeat(o-c2);return t;})();
let r = raw.trim();
if(r.startsWith('{')&&!r.endsWith('}')) r+='}';

// Find orphan positions
const vidIdx = r.indexOf('"videos"');
const orphanClose = (()=>{for(let i=vidIdx-1;i>=0;i--){if(r[i]==='"'&&r[i-1]!=='\\') return i;}return -1;})();
const orphanOpen = r.lastIndexOf('"', orphanClose-1);
const explClose = (()=>{for(let i=orphanOpen-1;i>=0;i--){if(r[i]==='"'&&r[i-1]!=='\\') return i;}return -1;})();

console.log('orphanOpen char:', JSON.stringify(r[orphanOpen]));
console.log('chars around orphanOpen:', JSON.stringify(r.substring(orphanOpen-5, orphanOpen+10)));
console.log('orphan content[:80]:', r.substring(orphanOpen+1, orphanOpen+80));
// Detect any raw \n inside the orphan without being a JSON newline
const orphanText = r.substring(orphanOpen+1, orphanClose);
console.log('orphan length:', orphanText.length);
// Look for raw newlines
const nlCount = (orphanText.match(/\n/g)||[]).length;
console.log('raw newlines in orphan:', nlCount, 'at first:', orphanText.indexOf('\n'));

// The orphan contains a raw newline at position ~900 in the original raw at position 577
// So the orphan is a split multi-line string in JSON which is invalid
// The LLM split the second paragraph across two string values in the JSON object
// Solution: the orphan string value has raw newlines which JSON cannot handle
// We need to gather the literal content (which is already a string) and merge
