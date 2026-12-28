/* Hra Jízda – zvuky ze skutečných nahrávek (složka jizda/zvuky/, původ viz ZDROJE níže).
   Motor = několik smyček srovnaných na stálou výšku, podle otáček se prolínají a mění rychlost přehrávání; otáčky počítá jednoduchá převodovka.
   Hlasitost podle vzdálenosti, směr podle kamery, u projíždějících vozidel změna tónu (Doppler). N = zvuk zapnout / vypnout.
   ZDROJE (Pixabay Content License, sestříhané a upravené): auto – Honda Engine Start and Rev, Car Engine Start Idle and Revving, Import car revs on Chassis Dyno with Turbo;
   traktor – Diesel tractor 2; Tatra, náklaďák, autobus, bagr – chugging diesel (bus) and rev; letadlo – Small plane (Cessna) engine start, idle, and takeoff;
   sirény – Police siren (sofialomba), police siren one loop (szpary); řeka – River Stream 07 (Charlie_Raven);
   smyk – Chrysler LHS tire squeal 03, Nissan Maxima handbrake turn (audible-edge); oheň – fire roar and crackle; voda hasičů – Karcher Pressure Hose; vlak – Train Passing UK. */
'use strict';
const ZVUK=(()=>{const O={ok:false},HY=Math.hypot;let ctx=null,hl=null,zap=true;try{zap=localStorage.getItem('jizda-zvuk')!=='0'}catch(e){}
/* délky smyček [s]; v souboru je před smyčkou a za ní kus navíc, aby nevadil posun mp3 */
const SM={auto0:3.18304,autob0:3.53469,auto1:3.21814,auto2:2.56535,auto3:1.55048,traktor0:4.10558,traktor1:2.0185,traktor2:4.79946,tatra0:4.00472,tatra1:2.17379,tatra2:2.39664,letadlo0:6.4273,letadlo1:6.53524,reka:14.19102,sirena:10.35791,sirena2:2.80762,smyk1:1.00617,smyk2:0.68961,ohen:13.66295,vodah:3.6624,vlak:11.51075},AA=.25;
/* motory: smyčky [soubor, otáčky při původní rychlosti]; v = převody (m/s při ot. mx), dr = dosah */
const A3=[['auto1',2590],['auto2',3580],['auto3',5540]];
const MOT={auto:{s:[['auto0',760],...A3],id:800,mx:6000,up:[2300,3300],dn:1350,v:[13,24,35,46,60],h:.5,dr:7},
 autob:{s:[['autob0',1335],...A3],id:850,mx:5200,up:[2200,2700],dn:1300,v:[11,20,30,40,54],h:.45,dr:7},
 tatra:{s:[['tatra0',650],['tatra1',958],['tatra2',1235]],id:600,mx:2000,up:[1350,500],dn:850,v:[4,7,11,16,22,31],h:.85,dr:12},
 traktor:{s:[['traktor0',800],['traktor1',1290],['traktor2',1566]],id:760,mx:2150,up:[1650,400],dn:1000,v:[3,6,9,12.6],h:.75,dr:11},
 letadlo:{s:[['letadlo0',1225],['letadlo1',2400]],id:900,mx:2550,h:.75,dr:32}};
const DR={auto:v=>v.druh==='policie'||v.id%3===0||!v.npc&&v.druh==='auto'?'auto':'autob',dodavka:()=>'autob',policie:()=>'auto',autobus:()=>'tatra',nakladak:()=>'tatra',tatra:()=>'tatra',hasici:()=>'tatra',bagr:()=>'tatra',traktor:()=>'traktor',letadlo:()=>'letadlo'};
const BUF={};async function nacti(){await Promise.all(Object.keys(SM).map(async n=>{try{const r=await fetch('jizda/zvuky/'+n+'.mp3?v='+(window.VERZE||''));if(!r.ok)throw r.status;const b=await r.arrayBuffer();BUF[n]=await new Promise((a,z)=>ctx.decodeAudioData(b,a,z))}catch(e){console.warn('zvuk',n,e)}}));O.ok=true}
/* spustit smí jen klepnutí / klávesa */
O.start=()=>{if(ctx){if(ctx.state==='suspended')ctx.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{ctx=new AC()}catch(e){return}hl=ctx.createGain();hl.gain.value=0;const k=ctx.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.attack.value=.005;k.release.value=.2;hl.connect(k);k.connect(ctx.destination);ctx.resume&&ctx.resume();nacti()};
for(const t of['pointerdown','keydown'])addEventListener(t,()=>{if(ctx&&ctx.state==='suspended'&&!document.hidden)ctx.resume()});
document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden)ctx.suspend();else ctx.resume()}});
/* hlas: několik smyček → filtr → směr → celková hlasitost */
class Hlas{constructor(N){this.g=ctx.createGain();this.g.gain.value=0;this.f=ctx.createBiquadFilter();this.f.type='lowpass';this.f.frequency.value=12000;this.p=ctx.createStereoPanner?ctx.createStereoPanner():null;this.g.connect(this.f);if(this.p){this.f.connect(this.p);this.p.connect(hl)}else this.f.connect(hl);
    this.S=N.map(n=>{const b=BUF[n];if(!b)return null;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.loopStart=AA;s.loopEnd=AA+SM[n];g.gain.value=0;s.connect(g);g.connect(this.g);s.start(0,AA+Math.random()*SM[n]*.9);return{s,g}});this.dop=1;this.d0=null}
  set(q,v,t){q.setTargetAtTime(v,ctx.currentTime,t||.04)}
  smy(i,g,r){const s=this.S[i];if(!s)return;this.set(s.g.gain,g);if(r)this.set(s.s.playbackRate,clamp(r*this.dop,.25,3))}
  /* poloha: d vzdálenost, ref dosah, m síla */
  misto(x,y,z,ref,m,dt,svuj,tl){const c=camera,dx=x-c.position.x,dy=y-c.position.y,dz=z-c.position.z,d=HY(dx,dy,dz);let vr=this.d0===null||dt<=0?0:(d-this.d0)/dt;this.d0=d;if(Math.abs(vr)>75||svuj)vr=0;this.dop+=((343/(343+vr))-this.dop)*Math.min(1,dt*6);
    const e=c.matrixWorld.elements,pn=svuj?0:clamp((dx*e[0]+dy*e[1]+dz*e[2])/Math.max(d,.1),-1,1)*.75*Math.min(1,d/8),k=svuj?1:1/(1+Math.pow(d/ref,1.55));this.set(this.g.gain,m*k,.05);if(this.p)this.set(this.p.pan,pn);this.set(this.f.frequency,Math.min(tl||16000,svuj?16000:16000/(1+Math.pow(d/(ref*7),1.3))),.08);return k}
  konec(){this.set(this.g.gain,0,.08);const S=this.S,g=this.g;setTimeout(()=>{for(const s of S)if(s)try{s.s.stop();s.s.disconnect()}catch(e){}g.disconnect()},500)}}
/* otáčky vozidla */
function otacky(v,M,dt){const r=v.zv,vz=Math.abs(v.npc&&v.v!==undefined?v.v:HY(v.vx||0,v.vz||0));if(v.druh==='letadlo'){const o=clamp((v.ot-.0)/1,0,1.05);r.ot=o<.03?0:M.id*Math.min(1,o/.2)+(M.mx-M.id)*Math.max(0,(o-.2)/.8);r.z=.35+.65*clamp(v.plyn||0,0,1);return}
  const me=P.vuz===v,bezi=me||v.npc||r.dob>0;r.dob=me||v.npc?3:Math.max(0,(r.dob||0)-dt);let pl=me?Math.max(0,Math.abs(v.ovl.g)):v.npc?clamp((vz-(r.v0||0))/Math.max(dt,.004)*.35+.25,0,1):0;r.v0=vz;if(v.druh==='bagr'&&me)pl=Math.max(pl,.35,Math.min(1,(Math.abs(v.va||0)+Math.abs(v.vb||0)+Math.abs(v.vl||0)+Math.abs(v.vt||0))*1.6));if(v.druh==='hasici'&&(v.voda||v.npc&&vz<.3))pl=Math.max(pl,.55);if(me&&v.sk&&typeof NEHODY!=='undefined'&&!NEHODY.vykon(v))pl=0;
  const d=Math.abs(pl-r.z);r.z+=(pl-r.z)*Math.min(1,dt*(pl>r.z?7:4));const n=M.v.length;r.p=clamp(r.p||0,0,n-1);let o=vz/M.v[r.p]*M.mx;r.t=(r.t||0)-dt;if(r.t<0){if(o>M.up[0]+M.up[1]*r.z&&r.p<n-1&&vz>1){r.p++;r.t=.55;r.sp=.28}else if(o<M.dn+M.up[1]*.25*r.z&&r.p>0){r.p--;r.t=.4}}o=vz/M.v[r.p]*M.mx;r.sp=Math.max(0,(r.sp||0)-dt);
  /* rozjezd a volnoběh: spojka prokluzuje */const mn=M.id+(M.mx-M.id)*(r.p===0||vz<1?.28*r.z:0);let c=bezi?Math.max(o,mn):0;if(v.air&&me)c=Math.max(c,M.id+(M.mx-M.id)*.9*r.z);c=Math.min(c,M.mx*1.08);r.ot+=(c-r.ot)*Math.min(1,dt*(c>r.ot?7:v.d.m>5e3?3.2:5));if(r.sp>0)r.zs=.35;else r.zs=1}
const HL=new Map();   /* vozidlo → hlas motoru */
function motor(v,dt,kab){const M=MOT[v.zv.m],h=HL.get(v),r=v.zv,me=P.vuz===v,o=Math.max(r.ot,1),S=M.s;let i=0;while(i<S.length-1&&o>S[i+1][1])i++;const a=S[i][1],b=i<S.length-1?S[i+1][1]:0;let t=b?clamp(Math.log(o/a)/Math.log(b/a),0,1):0;t=clamp((t-.3)/.45,0,1);t=t*t*(3-2*t);const bez=r.ot<M.id*.45?0:1;
  for(let k=0;k<S.length;k++)h.smy(k,bez*(k===i?Math.cos(t*Math.PI/2):k===i+1?Math.sin(t*Math.PI/2):0),o/S[k][1]);
  const z=r.z*r.zs,q=Math.min(1,o/M.mx);h.misto(v.x,v.y+1,v.z,M.dr,M.h*(.34+.36*z+.34*q)*(me?.8:1),dt,me&&(JZH.kam===2||M.dr>30),(me?2600+9000*Math.max(z,q*.6):7000)*(me&&kab?.32:1))}
/* siréna */
const SI=new Map();function sireny(dt,kab){const L=[];for(const v of VOZY)if(v.u.maj&&v.u.maj.on&&!v.sirV){const d=HY(v.x-camera.position.x,v.z-camera.position.z);if(d<900&&(P.vuz===v||HY(v.vx,v.vz)>1.2||v.druh==='policie'))L.push([d,v])}L.sort((a,b)=>a[0]-b[0]);L.length=Math.min(L.length,2);
  for(const[v,h]of SI)if(!L.some(q=>q[1]===v)){h.konec();SI.delete(v)}
  for(const[d,v]of L){let h=SI.get(v);if(!h){h=new Hlas(v.druh==='policie'?['sirena','sirena2']:['sirena']);h.t=Math.random()*8;SI.set(v,h)}h.t+=dt;const y=v.druh==='policie'&&h.t%13>9?1:0,r=v.druh==='hasici'?.93:1;h.smy(0,1-y,r);h.smy(1,y,r);const me=P.vuz===v;h.misto(v.x,v.y+1.8,v.z,34,me?.3:.62,dt,me,kab?2600:12000)}}
/* řeka: jen pěšky a těsně u vody (do 9 m od břehu, plná hlasitost u vody) */
let RE=null,reT=0,reG=0,reB=null;const TOK=[];for(const w of M.w)for(let i=1;i<w.p.length;i++)TOK.push([...w.p[i-1],...w.p[i],w.w||3]);
function reka(dt){reT-=dt;if(reT<0){reT=.2;let bd=9;reB=null;reG=0;if(!P.vuz&&!P.pad)for(const s of TOK){if(Math.min(s[0],s[2])-16>P.x||Math.max(s[0],s[2])+16<P.x||Math.min(s[1],s[3])-16>P.z||Math.max(s[1],s[3])+16<P.z)continue;const q=closestOnSeg(P.x,P.z,s[0],s[1],s[2],s[3]),d=Math.max(0,HY(P.x-q[0],P.z-q[1])-s[4]/2);if(d<bd){bd=d;reB=[q[0],SVET.gz(q[0],q[1]),q[1]];const k=1-d/9;reG=k*k*clamp(.35+s[4]*.05,.4,.75)}}}
  if(!reB){if(RE){RE.konec();RE=null}return}if(!RE)RE=new Hlas(['reka']);RE.dop=1;RE.d0=null;RE.smy(0,1,1);RE.misto(reB[0],reB[1],reB[2],400,reG,dt,false,14000)}
/* smyk: hráč a nejbližší další vozidlo; mírné pískání v zatáčce → plný smyk */
const SK=[null,null];function smyky(dt,kab){let b=null,bd=90;for(const v of VOZY)if(v!==P.vuz&&v.skr>.1&&!v.spi){const d=HY(v.x-camera.position.x,v.z-camera.position.z);if(d<bd){bd=d;b=v}}[P.vuz,b].forEach((v,i)=>{const k=v&&!v.air&&v.druh!=='letadlo'&&v.druh!=='kolo'?v.skr||0:0;let h=SK[i];if(k<.06){if(h){h.konec();SK[i]=null}return}if(!h)h=SK[i]=new Hlas(['smyk1','smyk2']);const t=clamp((k-.35)/.4,0,1),vz=HY(v.vx,v.vz),r=(v.d.L>3.5?.74:1)*(.9+Math.min(.2,vz*.008));h.smy(0,Math.cos(t*1.5708),r);h.smy(1,Math.sin(t*1.5708),r*.97);const me=P.vuz===v;h.misto(v.x,v.y+.3,v.z,11,Math.min(1,k*1.25)*(me?.42:.6),dt,me,kab?3000:14000)})}
/* požár, voda hasičů, vlak */
let OH=null,VH=null,VK=null;const jeden=(h,n,x,y,z,ref,m,dt,sv,tl)=>{if(!h)h=new Hlas([n]);h.smy(0,1,1);h.misto(x,y,z,ref,m,dt,sv,tl);return h},pryc=h=>{if(h)h.konec();return null};
function ostatni(dt,kab){const a=ZASAH.POZ.a,c=ZASAH.CAS.v,D=(x,z)=>HY(x-camera.position.x,z-camera.position.z),tl=kab?1800:14000;OH=a&&D(a.x,a.z)<260?jeden(OH,'ohen',a.x,a.top,a.z,17,(.35+.65*Math.min(1,a.i))*.85,dt,false,tl):pryc(OH);
  const st=c&&(P.vuz===c?c.voda:a&&ZASAH.CAS.st==='hasi'&&a.voda>.5);VH=st&&D(c.x,c.z)<220?jeden(VH,'vodah',c.x,c.y+2.5,c.z,P.vuz===c?14:11,.5,dt,false,tl):pryc(VH);
  const V=PROVOZ.vlak;let b=null,bd=420;if(V&&V.s>=0)for(const g of V.m)if(g.visible){const d=D(g.position.x,g.position.z);if(d<bd){bd=d;b=g.position}}VK=b?jeden(VK,'vlak',b.x,b.y+1,b.z,24,.95,dt,false,kab?1600:12000):pryc(VK)}
/* každý snímek */
const MAXH=SVET.Q===2?6:SVET.Q===1?5:3;let vyT=0,VY=[];
O.upd=dt=>{if(!ctx||!O.ok)return;const hraje=zap&&JZH.bezi&&!JZH.pau&&!JZH.nacita&&!JZH.mapaV;hl.gain.setTargetAtTime(hraje?.9:0,ctx.currentTime,.08);if(!JZH.bezi)return;const kab=!!P.vuz&&JZH.kam===2&&P.vuz.druh!=='kolo';
  vyT-=dt;if(vyT<0){vyT=.25;const L=[];for(const v of VOZY){const f=DR[v.druh];if(!f)continue;const m=v.zv&&v.zv.m||f(v),me=P.vuz===v,d=HY(v.x-camera.position.x,v.z-camera.position.z,(v.y||0)-camera.position.y);if(d>MOT[m].dr*22&&!me)continue;if(!me&&!v.npc&&!(v.zv&&(v.zv.dob>0||v.zv.ot>50))&&!(v.druh==='letadlo'&&v.ot>.03))continue;if(!v.zv)v.zv={m,ot:0,z:0,zs:1};L.push([me?-1:d/MOT[m].dr,v])}L.sort((a,b)=>a[0]-b[0]);VY=L.slice(0,MAXH).map(q=>q[1]);
    for(const[v,h]of HL)if(!VY.includes(v)||!VOZY.includes(v)){h.konec();HL.delete(v)}for(const v of VY)if(!HL.has(v))HL.set(v,new Hlas(MOT[v.zv.m].s.map(q=>q[0])))}
  for(const v of VY){if(!HL.has(v))continue;otacky(v,MOT[v.zv.m],dt);motor(v,dt,kab)}sireny(dt,kab);smyky(dt,kab);ostatni(dt,kab);reka(dt)};
O.prepni=()=>{zap=!zap;try{localStorage.setItem('jizda-zvuk',zap?'1':'0')}catch(e){}O.start();popis();return zap};
const popis=()=>{const b=document.getElementById('bZvuk');if(b)b.textContent='Zvuk: '+(zap?'zapnutý':'vypnutý')};O.popis=popis;
O.stav=()=>({ctx:ctx&&ctx.state,buf:Object.keys(BUF).length,mot:[...HL].map(([v,h])=>v.druh+' '+v.zv.m+' '+Math.round(v.zv.ot)+' ot z'+v.zv.z.toFixed(2)+' p'+(v.zv.p||0)+' '+h.S.map(s=>s?s.g.gain.value.toFixed(2):'-').join('/')+' g'+h.g.gain.value.toFixed(3)),sir:[...SI].map(([v,h])=>v.druh+' g'+h.g.gain.value.toFixed(3)),reka:RE&&RE.g.gain.value.toFixed(3),smyk:SK.map(h=>h&&h.g.gain.value.toFixed(3)),ohen:OH&&OH.g.gain.value.toFixed(3),voda:VH&&VH.g.gain.value.toFixed(3),vlak:VK&&VK.g.gain.value.toFixed(3)});O.ctx=()=>ctx;O.hl=()=>hl;
return O})();
