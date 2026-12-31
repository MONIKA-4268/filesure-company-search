/*
 FileSure Company Search
 - Loads ./companies.csv by default (place the official CSV beside index.html).
 - Also supports manual CSV upload.
 - Header mapping is deliberately flexible; inspect the official CSV headers and
   refine FIELD_ALIASES if the dataset uses unusual column names.
*/
const FIELD_ALIASES = {
  name: ["company name","name","registered name","legal name","entity name"],
  oldName: ["old name","previous name","former name","company old name","previous company name"],
  number: ["cin","llpin","company number","registration number","company id","corporate identity number"],
  state: ["state","registered state","roc state","registration state"],
  status: ["status","company status","llp status","company state"],
  type: ["company type","entity type","class","company category"],
  date: ["date of incorporation","incorporation date","registration date","incorporated on"],
  address: ["registered office address","address","registered address","office address"]
};
const $ = id => document.getElementById(id);
let companies = [];
let filtered = [];
let debounceTimer;

function norm(value){return String(value??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function keyNorm(value){return norm(value).replace(/\s+/g,"");}
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function findColumn(headers, aliases){
  const normalized=headers.map(h=>norm(h));
  for(const alias of aliases){const i=normalized.indexOf(norm(alias));if(i>=0)return headers[i];}
  for(let i=0;i<normalized.length;i++){if(aliases.some(a=>normalized[i].includes(norm(a))))return headers[i];}
  return null;
}
// CSV parser handles quoted commas, escaped quotes and newlines.
function parseCSV(text){
  const rows=[];let row=[],cell="",quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i],n=text[i+1];
    if(quoted){if(c==='"'&&n==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
    else if(c==='"')quoted=true;
    else if(c===","){row.push(cell);cell="";}
    else if(c==="\n"){row.push(cell.replace(/\r$/,""));if(row.some(v=>v.trim()))rows.push(row);row=[];cell="";}
    else cell+=c;
  }
  if(cell.length||row.length){row.push(cell.replace(/\r$/,""));if(row.some(v=>v.trim()))rows.push(row);}
  if(!rows.length)return [];
  const headers=rows.shift().map(h=>h.trim().replace(/^\uFEFF/,""));
  const map={};for(const [field,aliases] of Object.entries(FIELD_ALIASES))map[field]=findColumn(headers,aliases);
  return rows.map(values=>{const raw={};headers.forEach((h,i)=>raw[h]=(values[i]??"").trim());const item={raw};for(const f of Object.keys(map))item[f]=map[f]?raw[map[f]]:"";return item;}).filter(x=>x.name||x.number);
}
function levenshtein(a,b){
  if(a===b)return 0;if(!a)return b.length;if(!b)return a.length;
  if(a.length>b.length)[a,b]=[b,a];
  let prev=Array.from({length:a.length+1},(_,i)=>i);
  for(let j=1;j<=b.length;j++){const cur=[j];for(let i=1;i<=a.length;i++)cur[i]=Math.min(cur[i-1]+1,prev[i]+1,prev[i-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}
  return prev[a.length];
}
function similarity(a,b){
  a=norm(a);b=norm(b);if(!a||!b)return 0;if(a===b)return 1;
  if(a.includes(b)||b.includes(a))return Math.min(.98,Math.min(a.length,b.length)/Math.max(a.length,b.length)+.12);
  const distance=levenshtein(a,b);return 1-distance/Math.max(a.length,b.length);
}
function scoreCompany(company,query){
  const q=norm(query);const compact=keyNorm(query);if(!q)return 1;
  const candidates=[["name",company.name],["old name",company.oldName],["number",company.number]];
  let best={score:0,field:""};
  for(const [field,value] of candidates){
    if(!value)continue;
    const v=norm(value),vc=keyNorm(value);
    let score=0;
    if(vc===compact)score=1;
    else if(v.includes(q))score=.94;
    else if(q.includes(v)&&v.length>3)score=.88;
    else{
      const qTokens=q.split(" "),vTokens=v.split(" ");
      const tokenScores=qTokens.map(t=>Math.max(...vTokens.map(x=>similarity(t,x)),0));
      const tokenFit=tokenScores.reduce((a,b)=>a+b,0)/tokenScores.length;
      const whole=similarity(q,v);
      score=Math.max(whole,tokenFit*.92);
      // Tolerate a small typo while avoiding unrelated one-character matches.
      const threshold=q.length<=4?.78:.62;
      if(score<threshold)score=0;
    }
    if(score>best.score)best={score,field};
  }
  return best;
}
function statusClass(status){const s=norm(status);if(s.includes("active"))return "";if(s.includes("inactive")||s.includes("strike")||s.includes("dissolv")||s.includes("closed"))return "inactive";return "other";}
function populateFilters(){
  const states=[...new Set(companies.map(c=>c.state).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const statuses=[...new Set(companies.map(c=>c.status).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  $("stateFilter").innerHTML='<option value="">All states</option>'+states.map(s=>`<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join("");
  $("statusFilter").innerHTML='<option value="">All statuses</option>'+statuses.map(s=>`<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join("");
}
function render(){
  const query=$("searchInput").value.trim(),state=$("stateFilter").value,status=$("statusFilter").value;
  $("clearBtn").hidden=!query;
  const scored=companies.map(company=>({company,match:scoreCompany(company,query)}))
    .filter(x=>(!query||x.match.score>=.55)&&(!state||x.company.state===state)&&(!status||x.company.status===status))
    .sort((a,b)=>b.match.score-a.match.score||String(a.company.name).localeCompare(String(b.company.name)));
  filtered=scored;
  const list=scored.slice(0,60);
  $("resultSummary").textContent=query?`${scored.length} matching ${scored.length===1?"company":"companies"}${scored.length>60?" · showing first 60":""}`:`${companies.length} companies in the directory`;
  $("results").innerHTML=list.map(({company:c,match})=>{
    const meta=[c.number&&["ID",c.number],c.state&&["State",c.state],c.type&&["Type",c.type],c.date&&["Incorporated",c.date],c.address&&["Registered office",c.address]].filter(Boolean);
    return `<article class="company-card"><div class="card-top"><h3 class="company-name">${escapeHTML(c.name||"Unnamed company")}</h3>${c.status?`<span class="status ${statusClass(c.status)}">${escapeHTML(c.status)}</span>`:""}</div><div class="company-meta">${meta.map(([k,v])=>`<span class="meta-item"><span class="meta-icon">${escapeHTML(k)}:</span> ${escapeHTML(v)}</span>`).join("")}</div>${c.oldName?`<div class="old-name"><strong>Previous name:</strong> ${escapeHTML(c.oldName)}</div>`:""}${query&&match.field?`<div class="match-label">Matched by ${escapeHTML(match.field)}</div>`:""}</article>`;
  }).join("");
  const empty=scored.length===0;
  $("emptyState").hidden=!empty;$("results").hidden=empty;
  if(empty){
    const hasFilters=!!(state||status);
    $("emptyTitle").textContent=query?"No close matches found":"No companies match these filters";
    $("emptyMessage").textContent=query?"Try fewer words, a shorter part of the name, check the spelling, or search by CIN/LLPIN. You can also clear the filters.":hasFilters?"Try selecting a different state or status, or clear the filters to see all companies.":"Enter a company name or registration number to begin.";
  }
}
async function loadCSVFile(file){
  try{const text=await file.text();const parsed=parseCSV(text);if(!parsed.length)throw new Error("No company rows found. Check that this is the supplied CSV file.");companies=parsed;populateFilters();render();$("dataStatus").textContent=`Loaded ${companies.length} company records from ${file.name}.`;$("notice").hidden=false;$("notice").textContent=`Dataset loaded successfully: ${companies.length} company records.`;}
  catch(err){$("dataStatus").textContent="Could not load the company dataset.";$("notice").hidden=false;$("notice").textContent=err.message;}
}
async function init(){
  $("dataStatus").textContent="Looking for companies.csv…";
  try{const response=await fetch("./companies.csv");if(!response.ok)throw new Error("CSV not found");const text=await response.text();const parsed=parseCSV(text);if(!parsed.length)throw new Error("CSV has no usable rows");companies=parsed;populateFilters();$("dataStatus").textContent=`Loaded ${companies.length} company records from companies.csv.`;$("notice").hidden=true;}
  catch(e){companies=[];$("dataStatus").textContent="Add the official companies.csv file beside index.html, or use Upload company CSV."; $("notice").hidden=false;$("notice").textContent="Company data has not been loaded yet. Download the official CSV from FileSure and upload it below, or place it in this project as companies.csv.";}
  render();
}
$("searchInput").addEventListener("input",()=>{clearTimeout(debounceTimer);debounceTimer=setTimeout(render,100);});
$("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")render();if(e.key==="Escape"){$("searchInput").value="";render();}});
$("clearBtn").addEventListener("click",()=>{$("searchInput").value="";render();$("searchInput").focus();});
$("stateFilter").addEventListener("change",render);$("statusFilter").addEventListener("change",render);
$("resetBtn").addEventListener("click",()=>{$("searchInput").value="";$("stateFilter").value="";$("statusFilter").value="";render();});
$("csvUpload").addEventListener("change",e=>{if(e.target.files[0])loadCSVFile(e.target.files[0]);});
init();
