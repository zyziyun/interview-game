import { createRun, currentSpec, answer, finishDodge, chooseOffer, corporateIndex, questionById } from '../src/core/engine';
import { makeRng } from '../src/core/rng';
const strategies: Record<string,(q:string,r:any)=>number> = {
  corporate: (q)=>corporateIndex(questionById(q)),
  honest: (q)=>{const o=questionById(q).opts; let b=0; o.forEach((x,i)=>{if(x.s>o[b].s)b=i}); return b},
  random: (_q,r)=>r.int(3),
};
for (const hits of [0,1,2]) for (const [name,f] of Object.entries(strategies)) {
  const end: Record<string,number> = {}; const preS:number[]=[]; const preV:number[]=[];
  for (let i=0;i<300;i++){ const r=makeRng('x'+i); let s=createRun('daily','daily:sim:'+i,'2026-12-08');
    while(s.phase==='round'){const sp=currentSpec(s); s= sp.kind==='question'?answer(s,f(sp.qid,r),5000):finishDodge(s,hits,0);}
    if(s.phase==='offer'){preS.push(s.sanity);preV.push(s.vibes); s=chooseOffer(s, s.offers[r.int(3)]);}
    end[s.ending!]=(end[s.ending!]||0)+1;}
  const avg=(a:number[])=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
  console.log(`hits=${hits} ${name.padEnd(9)} V${avg(preV)} S${avg(preS)}`, JSON.stringify(end));
}
