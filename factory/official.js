/* قارئ تقرير التقييم الرسمي. يعمل على نص الملف داخل المتصفح، بدون ذكاء اصطناعي */
const OFFICIAL_DIMS=['Vertical Integration','Horizontal Integration','Integrated Product Lifecycle','Shop Floor Automation','Enterprise Automation','Facility Automation','Shop Floor Connectivity','Enterprise Connectivity','Facility Connectivity','Shop Floor Intelligence','Enterprise Intelligence','Facility Intelligence','Workforce Learning & Development','Leadership Competency','Inter- & Intra-Company Collaboration','Strategy & Governance'];
/* النص المستخرج يحوي مسافات داخل الكلمات، فنقارن الحروف ونتجاهل المسافات */
const loose=s=>[...s.replace(/\s/g,'')].map(c=>c.replace(/[.*+?^${}()|[\]\\]/,'\\$&')+'\\s*').join('');
const DIM_RE=OFFICIAL_DIMS.map(n=>n.startsWith('Inter-')?`Inter\\s*-\\s*(?:&|and)\\s*Intra\\s*-\\s*Company\\s*Collaboration\\s*`:loose(n));
const isOfficial=t=>new RegExp(loose('Official SIRI Assessment Report'),'i').test(t)&&new RegExp(loose('Assessment Matrix Results'),'i').test(t);
function readOfficial(t){
  const tidy=s=>s.replace(/\s+/g,' ').replace(/ ?- ?(?=\w)/g,'-').replace(/ ([.,)])/g,'$1').trim();
  const after=(label,end)=>{const m=t.match(new RegExp(loose(label)+'[:\\s]*([\\s\\S]*?)\\s*(?='+end+')','i'));return m?tidy(m[1]):''};
  const part=(from,to)=>{const a=t.search(new RegExp(loose(from),'i'));if(a<0)return'';const s=t.slice(a),b=s.slice(20).search(new RegExp(loose(to),'i'));return b<0?s:s.slice(0,b+20)};
  const table=part('Assessment Matrix Results','Prioritised SIRI Dimensions'),lv={};
  DIM_RE.forEach((r,i)=>{const m=table.match(new RegExp(r+'([0-5])(?!\\d)','i'));if(m)lv[i]=+m[1]});
  const score=+(t.match(new RegExp(loose('SIRI Emblem Score')+':?\\s*([\\d.]+)','i'))?.[1]??NaN);
  const costs=part('Cost Categories Vertical','KPI Categories')||part('Cost Categories','KPI Categories'),kpis=part('KPI Categories','Insights');
  const cost={},wide=s=>loose(s).replace(/\\s\*$/,'');
  COSTS.forEach((c,k)=>{const m=costs.match(new RegExp(wide(c.en)+'[^%\\d]{0,40}?\\(?\\s*(\\d+(?:\\.\\d+)?)\\s*%','i'));if(m)cost[k]=Math.round(+m[1]*10)/10});
  const kpi=KPIS.map((x,k)=>k).filter(k=>new RegExp(loose(KPIS[k].en),'i').test(kpis));
  const rec=part('Recommended Dimension for Prioritization','Cost Categories');
  const pr=DIM_RE.map((r,i)=>[i,rec.search(new RegExp(r,'i'))]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  const clean=s=>tidy(s.replace(/Official\s+SIRI\s+Assessment\s+Report\s+\d+/gi,' '));
  const notesText=clean(part('Assessor Notes on the 16','ANNEX C')),note={};
  DIM_RE.forEach((r,i)=>{const next=i<15?`\\d+\\s*\\.\\s*${DIM_RE[i+1]}`:'$',m=notesText.match(new RegExp(r+'Band\\s*:?\\s*[0-5]\\s*([\\s\\S]*?)\\s*(?='+next+')','i'));if(m?.[1])note[i]=m[1].slice(0,600)});
  const road=clean(part('Transformation Roadmap','OFFICIAL ASSESSMENT REPORT').replace(/OFFICIAL\s+ASSESSMENT\s+REPORT\s*$/i,'')),steps={};
  pr.forEach((d,k)=>{const from=road.search(new RegExp(`${k+1}\\s*\\.\\s*${DIM_RE[d]}`,'i')),to=pr[k+1]==null?-1:road.search(new RegExp(`${k+2}\\s*\\.\\s*${DIM_RE[pr[k+1]]}`,'i'));
    if(from>=0)steps[d]=road.slice(from,to>from?to:undefined).split('•').slice(1).map(s=>s.replace(/^[\s-]+/,'').trim()).filter(s=>s.length>8).slice(0,8)});
  const award=after('Date of Award','Certificate').match(/\d{1,2} \w{3} (\d{4})/);
  const horizon=after('planning horizon for this assessment is','\\.').toLowerCase();
  return{lv,score,cost,kpi,pr,note,steps,hz:Math.max(0,['strategic','tactical','operational'].indexOf(horizon)),
    name:after('Company:','Assessment\\s+Record').slice(0,80),
    sector:after('For the following scope of products',loose('Date of Assessment')),
    workers:+(after('Employment Size','\\s\\D').replace(/\D/g,''))||null,record:(t.match(/OSA\s*(\d{8,})/)||[])[1]||'',
    until:award?award[0].replace(award[1],+award[1]+2):'',above:+(t.match(/has\s+(\d+)\s+dimensions\s+performing\s+On\s+Par/i)?.[1]??NaN)};
}
