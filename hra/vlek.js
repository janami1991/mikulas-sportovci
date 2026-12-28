/* Mikulášská obchůzka – LYŽAŘSKÝ VLEK (jen strany, které mají v mapě M.vlek = {a:[x,z] dolní stanice, b:[x,z] horní stanice}).
   Načítá se po doprava.js (sdílí proměnné hra.js).
   – kotvy jezdí pořád dokola (poloha jen podle času hry → ve více hráčích všude stejně)
   – lyžaři (počítač) jezdí vlekem nahoru a sjíždějí dolů po sjezdovce, dole čekají na kotvu
   – kdokoli (i napalovač): dole u stojanu L / tlačítko „Lyže“ = nazout lyže (2,5 s), u nástupiště L = chytit kotvu,
     nahoře se kotva pustí a jede se dolů (směr jako chůze, z kopce zrychluje, napříč svahem zpomalí); L = zout lyže
   Více hráčů: zprávy {t:'vlek',a:'ski',v} a {t:'vlek',a:'on',k}/{a:'off'}, ve snímku hostitele vk (stav všech postav). */
'use strict';
const VLC={v:4,sp:14,off:1.6,hSt:4.2,hTw:6.5,nazout:2.5,lyzaru:8,reach:6,board:4,vmax:16,
  cols:[0xe11d48,0x2563eb,0xf59e0b,0x10b981,0x7c3aed,0x0ea5e9,0xf97316,0x111827]};
const VL={on:false};
(function vlekInit(){const V=M.vlek;if(!V)return;
  const A=V.a,B=V.b,L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,rx=-dz,rz=dx;   /* r = vpravo při jízdě nahoru */
  Object.assign(VL,{on:true,A,B,L,dx,dz,rx,rz,t:0,anchors:[],skiers:[],grp:new THREE.Group()});
  const N=Math.max(6,Math.round(2*L/VLC.sp));VL.N=N;VL.sp=2*L/N;VL.loop=2*L;
  /* podpěry: stanice + stožáry, lano aspoň 3 m nad terénem */
  const P=s=>[A[0]+dx*s,A[1]+dz*s],gh=s=>{const p=P(s);return groundH(p[0],p[1])};
  let sup=[[0,gh(0)+VLC.hSt],[L,gh(L)+VLC.hSt]];const nt=Math.max(1,Math.round(L/55));
  for(let j=1;j<=nt;j++){const s=j*L/(nt+1);sup.push([s,gh(s)+VLC.hTw])}
  const cab=s=>{sup.sort((a,b)=>a[0]-b[0]);for(let i=1;i<sup.length;i++)if(s<=sup[i][0]){const a=sup[i-1],b=sup[i],u=(s-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*u}return sup[sup.length-1][1]};
  for(let it=0;it<20;it++){let bad=-1,worst=3;for(let s=2;s<L-2;s+=4){const c=cab(s)-gh(s);if(c<worst){worst=c;bad=s}}if(bad<0)break;sup.push([bad,gh(bad)+VLC.hTw])}
  sup.sort((a,b)=>a[0]-b[0]);VL.sup=sup;VL.cabH=cab;VL.P=P;
  const g=VL.grp,steel=lam(0x6b7280),dark=lam(0x374151),yel=lam(0xfacc15),wood=lam(0x8b5a2b),roof=lam(0x7f1d1d),face=Math.atan2(dx,dz);
  const add=(o,x,y,z,ry)=>{o.position.set(x,y,z);if(ry!==undefined)o.rotation.y=ry;g.add(o);return o};
  /* stožáry */
  for(const[s,c]of sup){const[x,z]=P(s),y0=gh(s),h=c-y0;
    add(new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,h+.4,8),steel),x,y0+h/2,z);
    const arm=add(box(VLC.off*2+.8,.18,.25,dark,0,0,0),x,c+.1,z,face+Math.PI/2);
    for(const sd of[-1,1])add(new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.12,10),yel),x+rx*VLC.off*sd,c+.05,z+rz*VLC.off*sd)}
  /* stanice: vodorovné kolo lana + boudička (dole) a kladka (nahoře) */
  for(const[s,big]of[[0,1],[L,0]]){const[x,z]=P(s),y=gh(s),c=cab(s);
    const wh=add(new THREE.Mesh(new THREE.CylinderGeometry(VLC.off+.15,VLC.off+.15,.18,24),dark),x,c,z);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,c-y,8),steel),x,y+(c-y)/2,z);
    if(big){const hx=x-dx*4-rx*5,hz=z-dz*4-rz*5,hy=groundH(hx,hz);
      const hut=new THREE.Group();hut.add(box(3,2.4,2.6,wood,0,1.2,0));const rf=box(3.6,.18,3.3,roof,0,2.55,0);rf.rotation.x=.12;hut.add(rf);
      hut.add(box(1.2,.8,.06,lam(0xbfe3ff),0,1.45,1.31));add(hut,hx,hy,hz,face+Math.PI);
      VL.hut=[hx,hz]}}
  /* lano (obě větve) */
  const lineM=new THREE.LineBasicMaterial({color:0x222222});
  for(const sd of[1,-1]){const pts=[];for(const[s,c]of sup){const[x,z]=P(s);pts.push(new THREE.Vector3(x+rx*VLC.off*sd,c,z+rz*VLC.off*sd))}g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lineM))}
  /* stojan s lyžemi (tady se nazouvá) a místo nástupu */
  const rk=[A[0]-dx*2.5+rx*4.4,A[1]-dz*2.5+rz*4.4];VL.rack=rk;VL.boardP=[A[0]+rx*VLC.off,A[1]+rz*VLC.off];
  {const st=new THREE.Group(),ry=groundH(rk[0],rk[1]);st.add(box(2.6,.12,.12,wood,0,1.1,0),box(.12,1.2,.12,wood,-1.25,.6,0),box(.12,1.2,.12,wood,1.25,.6,0));
    for(let i=0;i<6;i++){const sk=box(.09,1.7,.03,lam(VLC.cols[i]),-1+i*.4,.85,.12);sk.rotation.x=-.12;st.add(sk)}
    add(st,rk[0],ry,rk[1],face)}
  /* cedule */
  {const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#1e3a8a';x.fillRect(0,0,256,64);x.fillStyle='#fff';x.font='bold 34px sans-serif';x.textAlign='center';x.fillText('VLEK  ⛷',128,44);
    const tx=new THREE.CanvasTexture(c),pl=new THREE.Mesh(new THREE.PlaneGeometry(2,.5),new THREE.MeshBasicMaterial({map:tx}));const sx=A[0]-dx*2-rx*1.2,sz=A[1]-dz*2-rz*1.2;
    add(pl,sx,groundH(sx,sz)+2.6,sz,face+Math.PI);add(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.4,6),steel),sx,groundH(sx,sz)+1.2,sz)}
  /* kotvy */
  for(let k=0;k<N;k++){const a=new THREE.Group(),rod=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1,6),steel);rod.position.y=-.5;
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.55,6),yel);bar.rotation.z=Math.PI/2;
    const spr=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.45,8),dark);spr.position.y=-.2;a.add(rod,bar,spr);g.add(a);VL.anchors.push({g:a,rod,bar})}
  scene.add(g);
  /* lyžaři: dráha sjezdu (jižní strana sjezdovky, oblouky), cyklus = jízda + sjezd + čekání (násobek odstupu kotev) */
  const T0=VL.sp/VLC.v,ride=L/VLC.v,boardA=VL.boardP;
  for(let i=0;i<VLC.lyzaru;i++){const k=3+(i%3),ph=i*1.7,pts=[];
    for(let j=0;j<=60;j++){const u=j/60,b=Math.pow(Math.sin(Math.PI*Math.min(1,u*1.08)),.7),lat=-(5+20*b*(.55+.45*Math.sin(2*Math.PI*k*u+ph))),s=L-4-(L-14)*u;
      pts.push([A[0]+dx*s+rx*lat,A[1]+dz*s+rz*lat])}
    let len=0;for(let j=1;j<pts.length;j++)len+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]);
    const spd=7.5+(i%4)*.6,D=len/spd,C=Math.ceil((ride+D+6)/T0)*T0;
    const kinds=['m','z','k','m','h','m','z','m'],m=makePerson(kinds[i%kinds.length],900+i*7);vlSkis(m,VLC.cols[i%VLC.cols.length],true);m.rotation.order='YXZ';scene.add(m);
    VL.skiers.push({m,pts,len,D,C,o:Math.round(i*C/VLC.lyzaru/T0)*T0,ride,pos:new THREE.Vector3(),face:0,ph:Math.random()*6})}
})();

/* lyže (a hůlky) na postavu */
function vlSkis(m,col,poles){const u=m.userData;if(u.skis)return u.skis;const g=new THREE.Group(),c=lam(col||0x1d4ed8);
  for(const x of[-.12,.12]){const s=box(.09,.035,1.7,c,x,.02,.15);g.add(s);const tip=box(.09,.035,.2,c,x,.07,1.02);tip.rotation.x=-.5;g.add(tip)}
  m.add(g);u.skis=g;
  if(poles){const pm=lam(0x9ca3af);u.poles=[];for(const a of[u.gripL||u.armL,u.gripR||u.armR]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1.15,5),pm);if(u.gripL){p.position.set(0,-.4,-.12);p.rotation.x=.3}else p.position.set(0,-.95,.1);a.add(p);u.poles.push(p)}}
  return g}
function vlSkisShow(e,on){const u=e.mesh.userData;if(on){vlSkis(e.mesh,VLC.cols[(e.pid?String(e.pid).length:3)%VLC.cols.length],true);e.mesh.rotation.order='YXZ'}
  if(u.skis)u.skis.visible=!!on;if(u.poles)u.poles.forEach(p=>p.visible=!!on)}

/* kotva k: poloha (vzdálenost s po smyčce) */
const vlS=k=>((VL.t*VLC.v+k*VL.sp)%VL.loop+VL.loop)%VL.loop;
function vlUpPos(s){const p=VL.P(s);return [p[0]+VL.rx*VLC.off,p[1]+VL.rz*VLC.off]}

/* ---------- ovládání hráče ---------- */
function vlNear(p,q,r){return Math.hypot(p.x-q[0],p.z-q[1])<r}
function vlekKey(){const P=player;if(!VL.on||state!=='play'||!P||P.dpf||P.gone>0)return;
  if(P.vlek){vlOff(P,true);NET.send({t:'vlek',a:'off'});toast('Pustil ses kotvy',900);return}
  if(P.lyzeT>0)return;
  if(!P.ski){if(!vlNear(P.pos,VL.rack,VLC.reach)){toast('Lyže se nazouvají dole u vleku (u stojanu)',1500);return}
    if(P.carry){toast(isKidO(P.carry)?'Nejdřív hoď napalovače':'Nejdřív hoď popelnici',900);return}if(P.bike)offBike();if(P.ride)return;
    P.lyzeT=VLC.nazout;toast('Nazouváš lyže…',VLC.nazout*1000);return}
  if(vlNear(P.pos,VL.boardP,VLC.board)||vlNear(P.pos,VL.A,VLC.board)){vlWait(P);return}
  if((P.sv||0)>2.5){toast('Nejdřív zastav',900);return}
  vlSki(P,false);NET.send({t:'vlek',a:'ski',v:0});toast('Zul sis lyže',900)}
function vlSki(e,on){e.ski=!!on;e.sv=0;if(!on)e.vlek=null;vlSkisShow(e,on)}
/* počkat na nejbližší kotvu, která přijíždí k nástupu */
function vlWait(P){let bk=-1,bd=1e9;for(let k=0;k<VL.N;k++){const s=vlS(k),d=(VL.loop-s)%VL.loop;if(d>.3&&d<bd){bd=d;bk=k}}
  P.vlek={k:bk,wait:true};P.pos.x=VL.boardP[0]-VL.dx*.4;P.pos.z=VL.boardP[1]-VL.dz*.4;P.face=Math.atan2(VL.dx,VL.dz);P.sv=0;
  toast('Čekáš na kotvu…',Math.max(900,bd/VLC.v*1000))}
function vlOff(e,keepPos){e.vlek=null;e.sv=keepPos?0:1.2}
function vlMsg(m,e){if(!e||e.isPlayer)return;if(m.a==='ski')vlSki(e,m.v);else if(m.a==='on'){if(!e.ski)vlSki(e,1);e.vlek={k:m.k}}else if(m.a==='off')e.vlek=null}
/* snímek hostitele: 0 bez lyží, 1 lyže, 2+k na kotvě k */
function vlSnap(){return VL.on?ents.map(e=>e.vlek&&!e.vlek.wait?2+e.vlek.k:e.ski?1:0):0}
function vlApply(a){if(!VL.on||!a)return;a.forEach((v,i)=>{const e=ents[i];if(!e||e.isPlayer||!e.human)return;const sk=v>0;if(!!e.ski!==sk)vlSki(e,sk);e.vlek=v>=2?{k:v-2}:null})}

/* pohyb hráče: vrací true, když pohyb řídí vlek/lyže (hra.js pak nepoužije chůzi) */
function vlekMove(P,ix,iz,il,running,dt){if(!VL.on)return false;
  if((P.dpf||P.gone>0||napBusy(P))&&(P.ski||P.vlek||P.lyzeT)){P.lyzeT=0;if(P.ski){vlSki(P,false);NET.send({t:'vlek',a:'ski',v:0});toast('Ztratil jsi lyže',1200)}P.vlek=null;return false}
  if(P.lyzeT>0){P.lyzeT-=dt;P.spd=0;if(P.lyzeT<=0){P.lyzeT=0;vlSki(P,true);NET.send({t:'vlek',a:'ski',v:1});
      toast(isTouch?'Máš lyže! Jeď k nástupišti a stiskni Vlek':'Máš lyže! Jeď k nástupišti vleku a stiskni L',2600)}return true}
  if(P.vlek&&(P.dpf||P.gone>0)){P.vlek=null}
  if(P.vlek){const V=P.vlek,s=vlS(V.k);P.spd=0;
    if(V.wait){if(s<VL.L*.5&&s>=0){V.wait=false;NET.send({t:'vlek',a:'on',k:V.k});toast('Jedeš vlekem nahoru!',1500)}return true}
    if(s>=VL.L-3||s>VL.L){P.vlek=null;NET.send({t:'vlek',a:'off'});const p=VL.P(VL.L-5);P.pos.x=p[0]-VL.rx*2.5;P.pos.z=p[1]-VL.rz*2.5;P.face=Math.atan2(-VL.rx,-VL.rz);P.sv=1;
      toast(isTouch?'Nahoře! Sjeď dolů – joystick = směr':'Nahoře! Sjeď dolů – W/A/S/D směr jízdy',2600);return true}
    const[x,z]=vlUpPos(s);P.pos.x=x+VL.dx*.25;P.pos.z=z+VL.dz*.25;P.face=Math.atan2(VL.dx,VL.dz);P.spd=VLC.v;return true}
  if(!P.ski)return false;
  /* jízda na lyžích: rychlost jen ve směru lyží (carving), z kopce zrychluje, napříč/do kopce zpomalí */
  if(il>.05){const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),fx=-sy*(-iz)+cy*ix,fz=-cy*(-iz)-sy*ix;const tf=Math.atan2(fx,fz);let d=tf-P.face;d=Math.atan2(Math.sin(d),Math.cos(d));
    P.face+=clamp(d,-3.2*dt,3.2*dt);P.phase+=dt*4}
  const f=[Math.sin(P.face),Math.cos(P.face)],e=1.2,gx=(groundH(P.pos.x+e,P.pos.z)-groundH(P.pos.x-e,P.pos.z))/(2*e),gz=(groundH(P.pos.x,P.pos.z+e)-groundH(P.pos.x,P.pos.z-e))/(2*e);
  const down=-(gx*f[0]+gz*f[1]);let v=P.sv||0;
  v+=down*9.81*.85*dt;
  if(il>.05&&v<3)v+=2.2*dt*(running?1.6:1);                 /* odpich hůlkami po rovině */
  v-=(.35+.004*v*v+(il>.05?0:.3))*dt;if(running&&il>.05)v+=.6*dt;
  v=clamp(v,0,VLC.vmax);
  const ox=P.pos.x,oz=P.pos.z;P.pos.x+=f[0]*v*dt;P.pos.z+=f[1]*v*dt;pushOut(P.pos,.45);
  const mv=Math.hypot(P.pos.x-ox,P.pos.z-oz);if(v*dt>.01&&mv<v*dt*.5)v*=.5;     /* náraz do zdi */
  P.sv=v;P.spd=v;return true}

/* ---------- každý snímek ---------- */
function vlekUpd(dt){if(!VL.on)return;const T=Math.max(0,CFG.limit-timeLeft);if(Math.abs(VL.t-T)>.6)VL.t=T;else VL.t+=dt+(T-VL.t)*.05;
  const loaded=new Set();
  /* lyžaři počítače */
  const T0=VL.sp/VLC.v;
  for(const S of VL.skiers){const u=((VL.t-S.o)%S.C+S.C)%S.C,m=S.m,ud=m.userData;let lean=.2,arms=-.45,on=false;
    if(u<S.ride){const s=u*VLC.v,[x,z]=vlUpPos(s);S.pos.set(x+VL.dx*.25,0,z+VL.dz*.25);S.face=Math.atan2(VL.dx,VL.dz);loaded.add(Math.round(((s-VL.t*VLC.v)%VL.loop+VL.loop)%VL.loop/VL.sp)%VL.N);lean=-.12;on=true}
    else if(u<S.ride+S.D){const q=(u-S.ride)/S.D*(S.pts.length-1),j=Math.min(S.pts.length-2,Math.floor(q)),w=q-j,a=S.pts[j],b=S.pts[j+1];
      S.pos.set(a[0]+(b[0]-a[0])*w,0,a[1]+(b[1]-a[1])*w);const nf=Math.atan2(b[0]-a[0],b[1]-a[1]);let d=nf-S.face;d=Math.atan2(Math.sin(d),Math.cos(d));S.face+=d*Math.min(1,dt*6);m.rotation.z=clamp(-d*2,-.35,.35);lean=.28}
    else{const q=clamp((u-S.ride-S.D)/(S.C-S.ride-S.D),0,1),a=S.pts[S.pts.length-1],b=[VL.boardP[0]-VL.dx*.4,VL.boardP[1]-VL.dz*.4],w=q*q*(3-2*q);
      S.pos.set(a[0]+(b[0]-a[0])*w,0,a[1]+(b[1]-a[1])*w);const nf=q>.9?Math.atan2(VL.dx,VL.dz):Math.atan2(b[0]-a[0],b[1]-a[1]);let d=nf-S.face;d=Math.atan2(Math.sin(d),Math.cos(d));S.face+=d*Math.min(1,dt*4);m.rotation.z=0;lean=.05;
      S.ph+=dt*5;ud.legL.rotation.x=Math.sin(S.ph)*.25;ud.legR.rotation.x=-Math.sin(S.ph)*.25}
    if(on)m.rotation.z=0;
    m.position.set(S.pos.x,groundH(S.pos.x,S.pos.z)+.06,S.pos.z);m.rotation.y=S.face;m.rotation.x=lean;
    if(u<S.ride+S.D){ud.legL.rotation.x=0;ud.legR.rotation.x=0}
    ud.armL.rotation.x=on?-.9:arms;ud.armR.rotation.x=on?-1.6:arms+Math.sin(VL.t*3+S.ph)*.15}
  /* postavy (hráči) na lyžích / na vleku */
  for(const e of ents){if(!e.ski&&!e.vlek&&!e.lyzeT)continue;const m=e.mesh,u=m.userData;
    if(e.vlek&&!e.vlek.wait&&!e.isPlayer){const s=vlS(e.vlek.k);if(s<VL.L){const[x,z]=vlUpPos(s);e.pos.x=x+VL.dx*.25;e.pos.z=z+VL.dz*.25;e.face=Math.atan2(VL.dx,VL.dz);
        m.position.set(e.pos.x,groundH(e.pos.x,e.pos.z)+.08,e.pos.z);m.rotation.y=e.face}}
    if(e.vlek&&!e.vlek.wait)loaded.add(e.vlek.k);
    if(e.lyzeT>0){m.rotation.x=.5;u.armL.rotation.x=u.armR.rotation.x=-1;continue}
    if(!e.ski)continue;
    if(!u.skis||!u.skis.visible)vlSkisShow(e,true);
    const fast=(e.spd||0)>2.5;
    if(e.vlek&&!e.vlek.wait){m.rotation.x=-.12;u.legL.rotation.x=u.legR.rotation.x=-.12;if(u.shinL)u.shinL.rotation.x=u.shinR.rotation.x=.2;if(!u.attack){u.armR.rotation.x=-1.6;u.armL.rotation.x=-.9}}
    else{m.rotation.x=fast?.25:.1;if(fast){u.legL.rotation.x=u.legR.rotation.x=-.42;if(u.shinL)u.shinL.rotation.x=u.shinR.rotation.x=.62}if(!u.attack){u.armL.rotation.x=-.45;u.armR.rotation.x=-.45+(fast?0:Math.sin(e.phase||0)*.4)}}}
  for(const e of ents)if(!e.ski&&e.mesh.userData.skis&&e.mesh.userData.skis.visible){vlSkisShow(e,false);e.mesh.rotation.x=0}
  /* kotvy: na laně, s jezdcem natažené k zemi, jinak stažené */
  for(let k=0;k<VL.N;k++){const A=VL.anchors[k],s=vlS(k);let x,z,ss;
    if(s<VL.L){[x,z]=vlUpPos(s);ss=s}else{ss=VL.loop-s;const p=VL.P(ss);x=p[0]-VL.rx*VLC.off;z=p[1]-VL.rz*VLC.off}
    const c=VL.cabH(ss)-.15,gr=groundH(x,z),len=loaded.has(k)&&s<VL.L?Math.max(1,c-gr-.85):1.3;
    A.g.position.set(x,c,z);A.rod.scale.y=len;A.rod.position.y=-len/2;A.bar.position.y=-len;A.g.rotation.y=Math.atan2(VL.dx,VL.dz)}
  /* nápověda a tlačítko */
  const P=player;if(!P)return;const nr=vlNear(P.pos,VL.rack,VLC.reach),nb=vlNear(P.pos,VL.boardP,VLC.board+1);
  const txt=P.vlek?(P.vlek.wait?'Čekáš na kotvu…':(isTouch?'Tlačítko Pustit: pustit kotvu':'L: pustit kotvu')):P.lyzeT>0?'Nazouváš lyže…':
    P.ski?(nb?(isTouch?'Tlačítko Vlek: chytit kotvu':'L: chytit kotvu'):(P.sv||0)<1&&!nb?(isTouch?'Lyže: tlačítko Zout':'L: zout lyže · W/A/S/D: jízda'):''):nr?(isTouch?'Tlačítko Lyže: nazout lyže':'L: nazout lyže'):'';
  const h=$('lyzeHint');if(h){h.classList.toggle('hide',!txt||isTouch);h.textContent=txt}
  const tb=$('tLyze');if(tb){tb.classList.toggle('hide',!txt||!isTouch||P.lyzeT>0||(P.vlek&&P.vlek.wait));tb.textContent=P.vlek?'Pustit':P.ski?(nb?'Vlek':'Zout'):'Lyže'}}

function vlekReset(){if(!VL.on)return;VL.t=Math.max(0,CFG.limit-timeLeft);for(const e of ents){e.ski=false;e.vlek=null;e.lyzeT=0;e.sv=0;if(e.mesh&&e.mesh.userData.skis)vlSkisShow(e,false)}}
function vlekMap(mx,bx,f){if(!VL.on)return;mx.strokeStyle='#111';mx.lineWidth=1.6*f;mx.beginPath();mx.moveTo(VL.A[0]-bx[0],VL.A[1]-bx[1]);mx.lineTo(VL.B[0]-bx[0],VL.B[1]-bx[1]);mx.stroke();
  mx.fillStyle='#111';for(const[s]of VL.sup){const p=VL.P(s);mx.beginPath();mx.arc(p[0]-bx[0],p[1]-bx[1],1.1*f,0,Math.PI*2);mx.fill()}
  mx.fillStyle='#38bdf8';for(const S of VL.skiers){mx.beginPath();mx.arc(S.pos.x-bx[0],S.pos.z-bx[1],1.5*f,0,Math.PI*2);mx.fill()}}
window.__vlek=VL;
