global.window=global; const fs=require('fs'); const Sim=require('../www/js/sim.js'); eval(fs.readFileSync(__dirname+'/../www/js/cases.js','utf8'));
const i=+process.argv[2]; const L=Sim.build(CASES[i].ops);
const m={}; for(const e of L.ents){(m[e.t]=m[e.t]||[]).push(Math.round((e.x||e.trig||e.a*16||0)/16));}
console.log(CASES[i].id,'W',L.W,JSON.stringify(m));
