'use strict';
global.DATA = require('../js/data.js');
const D = global.DATA;
const SIM = require('../js/sim.js');
let pass=0,fail=0;
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL:',m)}};
const s=SIM.create();
ok(s.phase==='title','title');
SIM.start(s);ok(s.phase==='play','start');
ok(s.s.rides.length===4,'4 rides');
const NOP={clickX:null,clickY:null};
for(let i=0;i<300;i++)SIM.step(s,NOP,1/60);
ok(s.s.guests.length>0,'guests spawn');
ok(s.s.dayT<D.DAY_LEN,'day timer runs');
// guest walks toward ride
const g=s.s.guests[0];const gx0=g.x,gy0=g.y;
for(let i=0;i<120;i++)SIM.step(s,NOP,1/60);
ok(Math.hypot(g.x-gx0,g.y-gy0)>10||g.state!=='toRide','guest moves/rides');
// ride boost via click
const r=s.s.rides[0];r.boostT=0;
SIM.step(s,{clickX:r.x,clickY:r.y},1/60);
ok(r.boostT>0,'click ride boosts');
// balloon on guest
s.s.balloons=3;
const g2=s.s.guests.find(x=>x.state==='toRide'||x.state==='wait'||x.state==='riding');
ok(!!g2,'active guest exists');
if(g2){const pat=g2.patience;s.s.balloons=3;
SIM.step(s,{clickX:g2.x,clickY:g2.y},1/60);
ok(g2.patience>pat,'balloon restores patience');}
// revenue accrues over a full simulated day with god-mode clicks
const s2=SIM.create();SIM.start(s2);
let guard=0;
while(s2.phase==='play'&&guard++<20000){
  // boost all rides periodically, balloon guests
  for(const r of s2.s.rides)if(r.boostT<=0)SIM.step(s2,{clickX:r.x,clickY:r.y},1/60);
  const g=s2.s.guests.find(x=>x.state!=='leave');
  if(g&&s2.s.balloons>0&&Math.random()<0.02)SIM.step(s2,{clickX:g.x,clickY:g.y},1/60);
  SIM.step(s2,NOP,1/60);
}
ok(s2.phase==='win'||s2.phase==='lose','day ends -> win or lose');
// revenue should be substantial
ok(s2.s.revenue>50,'revenue earned');
ok(s2.s.happy>0,'guests rode');
// lose path: no clicks, short patience? just verify lose possible by zero revenue target hack
const s3=SIM.create();SIM.start(s3);
// force all guests to leave angry instantly
for(let i=0;i<100;i++){for(const g of s3.s.guests){g.patience=0;}SIM.step(s3,NOP,1/60);}
ok(s3.s.angry>0,'angry guests tracked');
console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
