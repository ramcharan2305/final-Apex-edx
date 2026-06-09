const RAW = ` {
"explanation": "Machine learning is a subset of artificial intelligence that involves the use of algorithms and statistical models to enable machines to learn from data, make decisions, and improve their performance over time. It has various applications in image and speech recognition, natural language processing, decision-making, and predictive modeling, among others. At a fundamental level, machine learning involves training a model on a dataset to learn patterns and correlations, and then using this knowledge to make predictions or decisions on new, unseen data.",
"Machines are trained on large datasets to learn relationships and make predictions or decisions. This is achieved through different algorithms such as Neural Networks, Decision Trees, and Support Vector Machines. The accuracy of the models depends on various factors including the quality of data, the choice of algorithm, the model complexity, and the amount of training data.",
"videos": [
{"title": "Machine Learning for Beginners | Siraj Raval", "url": "https://www.youtube.com/watch?v=1mVfQY2sZ3o"},
{"title": "Introduction to Machine Learning", "url": "https://www.youtube.com/watch?v=0M6gP8Fk2tU"},
{"title": "Machine Learning for Everyone - Andrew Ng | Machine Learning Tutorial", "url": "https://www.youtube.com/results?search_query=machine+learning+tutorial+andrew+ng"}
]`;

function strip(t) { let c=t.trim();c=c.replace(/^```(json)?\s*\n?/,'');c=c.replace(/\n?```\s*$/,'');return c.trim(); }
const stripped = strip(RAW);
const fo = Math.min(stripped.indexOf('['), stripped.indexOf('{'));
const oc = stripped[fo]==='['?']':'}';
let dp=0,iS=false,sc,fi=-1;
for(let i=fo;i<stripped.length;i++){
  const ch=stripped[i];
  if(iS){if(ch==='\\'){i++;continue;}if(ch===sc){iS=false;}continue;}
  if(ch==='"'||ch==="'"){iS=true;sc=ch;continue;}
  if(ch==='['||ch==='{'){dp++;continue;}
  if(ch===']'||ch==='}'){dp--;if(dp===0){fi=i;break;}continue;}
}
let r = fi>=0 ? stripped.slice(fo,fi+1) : (()=>{let t=stripped.slice(fo);let o=(t.match(/[\[\{]/g)||[]).length,c2=(t.match(/[\]\}]/g)||[]).length;if(o>c2)t+=oc.repeat(o-c2);return t;})();
r = r.trim();
if(r.startsWith('{')&&!r.endsWith('}')) r+='}';

const vidIdx = r.indexOf('"videos"');
console.log('vidIdx:', vidIdx);
const explK = r.indexOf('"explanation"');
const explStart = r.indexOf('"', explK + 14);
console.log('explStart:', explStart, 'char:', JSON.stringify(r[explStart]));
let explClose = -1;
for (let i = explStart + 1; i < vidIdx; i++) {
  if (r[i] === '"' && r[i - 1] !== '\\') { explClose = i; break; }
}
console.log('explClose:', explClose, '=', JSON.stringify(r[explClose]));
const afterExpl = r.substring(explClose + 1, vidIdx);
console.log('afterExpl length:', afterExpl.length);
console.log('afterExpl[:60]:', JSON.stringify(afterExpl.substring(0, 60)));
console.log('afterExpl[58:]:', JSON.stringify(afterExpl.substring(afterExpl.length-10)));

// The orphan is at the end of afterExpl: "Orphan text",
const orphanMatch = afterExpl.match(/"([^"]+)\s*,\s*$/);
console.log('orphanMatch:', orphanMatch ? 'yes' : 'no');
if (orphanMatch) console.log('orphan[:60]:', orphanMatch[1].substring(0,60));
