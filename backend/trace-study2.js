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

const fo = Math.min(stripped.indexOf('['), stripped.indexOf('{'));
const oc = stripped[fo] === '[' ? ']' : '}';
let depth=0,inStr=false,sc='',fi=-1;
for(let i=fo;i<stripped.length;i++){
  const ch=stripped[i];
  if(inStr){if(ch==='\\'){i++;continue;}if(ch===sc){inStr=false;}continue;}
  if(ch==='"'||ch==="'"){inStr=true;sc=ch;continue;}
  if(ch==='['||ch==='{'){depth++;continue;}
  if(ch===']'||ch==='}'){depth--;if(depth===0){fi=i;break;}continue;}
}
const raw = fi>=0 ? stripped.slice(fo, fi+1) : (()=>{let t=stripped.slice(fo);let o=(t.match(/[\[\{]/g)||[]).length,c2=(t.match(/[\]\}]/g)||[]).length;if(o>c2)t+=oc.repeat(o-c2);return t;})();

console.log('raw[950:960]:', JSON.stringify(raw.substring(950,960)));
console.log('raw[955:965]:', JSON.stringify(raw.substring(955,965)));
console.log('raw[956]:', JSON.stringify(raw[956]));
// So position 956 inside raw = some character

// Now what does the fixer do?
let r = raw.trim();
console.log('trimmed raw ends with:', JSON.stringify(r.slice(-5)));
console.log('last 10 chars:', JSON.stringify(r.slice(-10)));

// Does fixOrphanedStrings actually catch the orphan?
const explStart = r.indexOf('"explanation"');
const q1 = r.indexOf('"', explStart + 14);
console.log('explStart:', explStart, 'q1:', q1);

// find closing quote of explanation
let inStr2=false,sc2='',qEnd=-1;
for(let i=q1+1;i<r.length;i++){
  const ch=r[i];
  if(inStr2){if(ch==='\\'){i++;continue;}if(ch===sc2){qEnd=i;break;}continue;}
  if(ch==='"'||ch==="'"){inStr2=true;sc2=ch;continue;}
}
console.log('qEnd:', qEnd);

// videos position
const vStart = r.indexOf('"videos"', qEnd);
console.log('videos at:', vStart);

// gap between qEnd and videos
const gap = r.substring(qEnd+1, vStart);
console.log('gap:', JSON.stringify(gap.substring(0, 200)));
console.log('gap.trim:', JSON.stringify(gap.trim().substring(0,200)));
