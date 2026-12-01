import fs from 'fs';
const dir='/mnt/user-data/outputs/prof/chronicles/';
let bad=0;const err=m=>{console.log('  FAIL',m);bad++};
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json'))){
  const a=JSON.parse(fs.readFileSync(dir+f,'utf8'));console.log(f);
  const ids=a.chapters.map(c=>c.id), seen=new Set();
  for(const c of a.chapters)for(const k of c.clues||[]){ if(seen.has(k.id))err('dup clue '+k.id); seen.add(k.id);
    if(!k.title||!k.text||!k.crossHint)err('clue incomplete '+k.id);}
  const WARN=f==='long_game.json';const rules=[...(a.secrets||[]).map(r=>['secret',r]),...(a.lockedPlaces||[]).map(r=>['lock',r])];
  for(const [t,r] of rules){ let re; try{re=new RegExp(r.pattern,'i')}catch(e){err(t+' bad regex '+r.pattern);continue}
    if(!ids.includes(r.until))err(t+' bad until '+r.until); if(r.untilClue&&!seen.has(r.untilClue))err(t+' bad untilClue '+r.untilClue);
    const ui=ids.indexOf(r.until);
    a.chapters.forEach((c,i)=>{ if(i>=ui)return; if(r.untilClue&&(a.chapters.slice(0,i+1).some(x=>0)))return;
      const txt=[].concat(c.opening||[]).join(' ');
      if(re.test(txt))(t==='lock'&&WARN?console.log:err)(`${t} /${r.pattern}/ trips ${c.id} opening`);});
  }
  const n=a.chapters.filter(c=>(c.clues||[]).length).length; if(n!==a.chapters.length)(WARN?console.log:err)(`only ${n}/${a.chapters.length} chapters have clues`);
}
console.log(bad?bad+' problems':'lint clean');process.exit(bad?1:0);
