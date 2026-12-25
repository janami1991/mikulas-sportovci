/* Hra Jízda – modely: Tatra (sklápěč), bagr, letadlo ve stylu Čmeláka, kočárek, koloběžka, kolo. Přídí k +z, počátek na zemi. Vlastní tvary, bez značek. */
'use strict';
const JMOD=(()=>{const G=GFX,{rbox,cyl,sph,dome,tor,lath,tube,loft,bar,quad,lump}=G,PI=Math.PI,H=PI/2,X={},K=c=>new THREE.Color(c),mix=(a,b,t)=>K(a).lerp(K(b),t),dk=0x17191d;
/* kolo s těžkou pneumatikou (osa x), střed v kloubu */
const kolo=(M,r,w,rim,o)=>{const t=lath([[r*.55,-w/2],[r*.9,-w/2],[r,-w*.36],[r,w*.36],[r*.9,w/2],[r*.55,w/2]],26);t.rotateZ(H);M.add(t,'m',0x141518);for(let i=0;i<18;i++){const a=i/18*PI*2;M.add(rbox(w*.9,.03,r*.13,.008),'m',0x0c0d0f,0,Math.cos(a)*r*.985,Math.sin(a)*r*.985,a)}
  for(const s of[-1,1]){M.add(cyl(r*.58,r*.58,.03,22),'s',rim,s*w*.38,0,0,0,0,H);M.add(tor(r*.55,.03,6,22),'s',mix(rim,0,.2),s*w*.46,0,0,0,H,0);M.add(cyl(r*.2,r*.24,.08,14),'s',mix(rim,0,.35),s*w*.46,0,0,0,0,H);for(let i=0;i<8;i++){const a=i/8*PI*2;M.add(cyl(.022,.022,.03,6),'c',0x9aa0a8,s*w*.46,Math.cos(a)*r*.36,Math.sin(a)*r*.36,0,0,H)}}};
const svetla=(M,xs,y,z,zb,yb,xb)=>{for(const x of xs)for(const s of[-1,1]){M.add(cyl(.12,.12,.06,18),'g',0x2a3038,s*x,y,z,H);M.add(cyl(.095,.095,.03,18),'e',0xfff8e2,s*x,y,z+.03,H)}if(zb!==undefined)for(const s of[-1,1])M.add(rbox(.3,.12,.05,.02),'s',0xb0201c,s*xb,yb,zb)};
/* ---------- Tatra: třínápravový terénní sklápěč ---------- */
X.tatra=(c,kb)=>{const m=G.model('tatra:'+c+':'+kb,M=>{
  M.add(cyl(.16,.16,6.6,14),'m',dk,0,.74,-.4,H);for(const s of[-1,1])M.add(rbox(.09,.26,7.1,.02),'m',0x24272c,s*.42,1.02,-.35);for(const z of[2.45,-1.35,-2.7])M.add(cyl(.09,.12,1.9,10),'m',dk,0,.66,z,0,0,H);
  /* kabina: hranatá, předsunutá, s oblým předkem */
  M.add(loft([{z:1.6,w:1.18,a:1.25,b:2.98,r:.12,t:1.08},{z:1.75,w:1.22,a:1.12,b:3.04,r:.14,t:1.1},{z:3.05,w:1.22,a:1.12,b:3.02,r:.16,t:1.1},{z:3.42,w:1.2,a:1.0,b:2.55,r:.18,t:1.12},{z:3.55,w:1.14,a:1.02,b:2.2,r:.16,t:1.1}],4),'p',c);
  M.add(rbox(2.02,.78,.05,.06,2),'g',0x111924,0,2.43,3.31,-.46);M.add(rbox(.03,.8,.06,.01),'m',dk,0,2.43,3.34,-.46);for(const s of[-1,1]){M.add(rbox(.03,.66,.86,.05),'g',0x111924,s*1.165,2.42,2.62,0,0,s*.1);M.add(rbox(.02,1.6,.025,.005),'m',dk,s*1.205,1.95,2.12,0,0,s*.05);M.add(rbox(.02,1.6,.025,.005),'m',dk,s*1.205,1.95,3.1,0,0,s*.05);M.add(rbox(.03,.04,.2,.012),'c',0x90969e,s*1.235,1.82,2.3);M.add(rbox(.1,.5,.22,.04),'m',dk,s*1.5,2.35,3.35);M.add(bar([s*1.15,2.75,3.1],[s*1.5,2.6,3.33],.035),'m',dk);
    M.add(rbox(.42,.05,.46,.02),'m',0x33373e,s*1.02,.72,2.0);M.add(rbox(.5,.34,1.3,.05),'m',0x2a2e34,s*.98,1.0,.35);M.add(tor(.74,.06,5,18,PI),'m',dk,s*1.0,.68,2.45,0,H,0,1,1,4.4)}
  M.add(rbox(1.9,.34,.06,.04),'m',dk,0,1.62,3.57);for(let i=0;i<4;i++)M.add(rbox(1.8,.03,.04,.01),'c',0x8d949d,0,1.5+i*.08,3.6);M.add(rbox(2.46,.34,.3,.08,2),'m',0x2b2f36,0,.98,3.52);M.add(rbox(.52,.12,.02,.008),'m',0xf1f1ec,0,.95,3.68);svetla(M,[.86],1.28,3.56,-3.95,.98,.9);
  M.add(cyl(.09,.09,1.5,12),'c',0x7b8088,-1.0,2.55,1.35);M.add(cyl(.42,.42,.5,18),'m',0x3a3f46,.75,2.2,1.33);M.add(rbox(1.8,.35,.3,.05),'m',0x2a2e34,0,1.4,1.42);for(const x of[-.6,0,.6])M.add(rbox(.13,.06,.06,.02),'e',0xffb74a,x,3.07,2.75);
  /* korba: otočná kolem zadního čepu */
  M.at('korba',0,1.22,-3.35);const kz=(x)=>x+3.35-1.22*0;M.add(rbox(2.36,.12,5.1,.03),'m',mix(kb,0,.3),0,.12,2.2);for(const s of[-1,1]){M.add(rbox(.07,.95,5.1,.02),'m',kb,s*1.19,.62,2.2);M.add(rbox(.1,.1,5.14,.03),'m',mix(kb,0,.25),s*1.2,1.1,2.2);for(let i=0;i<7;i++)M.add(rbox(.07,.92,.09,.02),'m',mix(kb,0,.18),s*1.24,.6,-.2+i*.8)}
  M.add(rbox(2.42,1.5,.08,.02),'m',kb,0,.88,4.74);M.add(rbox(2.4,.06,.95,.02),'m',kb,0,1.62,5.15);M.add(rbox(2.36,.95,.07,.02),'m',mix(kb,0,.12),0,.62,-.36);for(const s of[-1,1])M.add(bar([s*.5,-.05,-.3],[s*.5,.02,4.6],.12),'m',dk);
  M.at('naklad',0,.18,2.2,'korba');M.add(lump(sph(1,18,10),.12,5),'m',p=>mix(0x6b5138,0x8a6b4a,Math.sin(p.x*9+p.z*7)*.5+.5),0,0,0,0,0,0,1.08,.95,2.35);
  [[2.45,-1],[2.45,1],[-1.35,-1],[-1.35,1],[-2.7,-1],[-2.7,1]].forEach(([z,s],i)=>{M.at('w'+i,s*1.02,.62,z);kolo(M,.62,.38,mix(c,0,.45))})});
  m.g.userData={wheels:[0,1,2,3,4,5].map(i=>m.j['w'+i]),st:[0,1],r:.62,korba:m.j.korba,naklad:m.j.naklad};m.j.naklad.visible=false;return m.g};
/* ---------- bagr: kolové rypadlo ---------- */
X.bagr=c=>{const m=G.model('bagr:'+c,M=>{
  M.add(rbox(1.5,.5,4.3,.08,2),'m',0x33373e,0,.95,0);M.add(cyl(.62,.7,.3,24),'m',dk,0,1.32,0);for(const z of[1.45,-1.45])M.add(cyl(.12,.12,2,10),'m',dk,0,.55,z,0,0,H);M.add(rbox(2.3,.62,.09,.03),'s',mix(c,0,.12),0,.62,-2.55);for(const s of[-1,1]){M.add(bar([s*.5,.85,-1.9],[s*.6,.7,-2.5],.14),'m',0x33373e);M.add(rbox(.5,.06,.7,.02),'m',0x2a2e34,s*1.0,1.02,.1)}
  M.at('vez',0,1.45,0);M.add(rbox(2.4,.22,3.6,.07,2),'m',0x2c3036,0,.12,-.55);M.add(loft([{z:-2.6,w:1.12,a:.2,b:1.15,r:.25},{z:-2.3,w:1.2,a:.18,b:1.35,r:.22},{z:-.6,w:1.2,a:.2,b:1.38,r:.12},{z:-.5,w:1.2,a:.22,b:1.3,r:.1}],4),'p',c);M.add(rbox(1.1,.95,1.5,.1,2),'p',c,.62,.72,.35);for(let i=0;i<6;i++)M.add(rbox(.02,.05,1.1,.01),'m',dk,1.215,.6+i*.1,-1.5);M.add(cyl(.06,.06,.5,10),'c',0x6d737b,.7,1.6,-1.7);
  /* kabina vlevo */
  const kx=-.68;M.add(rbox(1.0,.7,1.75,.08,2),'p',c,kx,.55,.35);for(const s of[-1,1])for(const z of[-.45,1.12])M.add(rbox(.07,1.15,.07,.02),'m',dk,kx+s*.46,1.45,z);M.add(rbox(1.06,.09,1.78,.04,2),'p',c,kx,2.05,.35);M.add(rbox(.9,1.06,.03,.02),'g',0x15202c,kx,1.45,1.16);M.add(rbox(.9,1.0,.03,.02),'g',0x15202c,kx,1.45,-.47);for(const s of[-1,1])M.add(rbox(.03,1.05,1.5,.02),'g',0x15202c,kx+s*.485,1.45,.33);M.add(sph(.08,10,8),'e',0xffa22c,kx,2.16,-.2);
  for(const s of[-1,1]){M.add(cyl(.07,.07,.05,12),'e',0xfff6da,kx+s*.36,2.0,1.27,H)}
  /* rameno → násada → lopata */
  M.at('rameno',.15,.75,1.0,'vez');M.add(tube([[0,0,0,.2],[0,.75,.9,.24],[0,1.35,2.1,.21],[0,1.25,3.3,.15]],14,10),'p',c);for(const s of[-1,1])M.add(rbox(.06,.4,.4,.03),'m',dk,s*.22,1.25,3.3);M.add(bar([.0,-.2,.35],[0,.9,1.55],.13),'c',0xa9afb7);M.add(bar([0,1.75,1.5],[0,1.7,3.1],.11),'c',0xa9afb7);
  M.at('nasada',0,1.25,3.3,'rameno');M.add(loft([{z:0,w:.13,a:-2.3,b:.45,r:.04}, {z:.01,w:.14,a:-2.3,b:.45,r:.04},{z:.26,w:.14,a:-2.2,b:.4,r:.04},{z:.27,w:.12,a:-2.2,b:.4,r:.04}],2),'p',c,0,0,-.13);M.add(bar([0,.1,.2],[0,-1.75,.32],.09),'c',0xa9afb7);
  M.at('lopata',0,-2.25,0,'nasada');M.add(loft([{z:-.5,w:.5,a:-.72,b:.05,r:.06},{z:-.46,w:.5,a:-.82,b:.1,r:.12},{z:.18,w:.5,a:-.86,b:.1,r:.2},{z:.3,w:.48,a:-.7,b:-.05,r:.16}],3),'m',0x3b3f46);M.add(rbox(.86,.04,.62,.02),'m',0x0f1012,0,.06,-.18);for(let i=0;i<5;i++)M.add(rbox(.08,.06,.24,.015),'c',0x9aa0a8,-.4+i*.2,-.76,-.58,.25);
  M.at('hlina',0,.02,-.15,'lopata');M.add(lump(sph(.42,12,8),.08,3),'m',0x6b5138,0,.02,0,0,0,0,1.05,.55,.85);
  [[1.45,-1],[1.45,1],[-1.45,-1],[-1.45,1]].forEach(([z,s],i)=>{M.at('w'+i,s*.98,.55,z);kolo(M,.55,.42,mix(c,0,.1))})});
  m.g.userData={wheels:[0,1,2,3].map(i=>m.j['w'+i]),st:[0,1],r:.55,vez:m.j.vez,rameno:m.j.rameno,nasada:m.j.nasada,lopata:m.j.lopata,hlina:m.j.hlina};m.j.hlina.visible=false;return m.g};
/* ---------- letadlo: práškovací dolnoplošník s hvězdicovým motorem a ostruhou (rozpětí 12,2 m, délka 8,55 m) ---------- */
X.cmelak=()=>{const m=G.model('cmelak',M=>{const ye=0xf0b51e,rd=0xb3261e,wh=0xf3f0e6,gr=0x8b9098;
  /* počátek trupu = osa mezi hlavními koly; trup se kreslí ve vodorovné poloze a celý kloub „trup“ se sklání na ostruhu */
  M.at('trup',0,0,0);
  const tr=[{z:2.35,w:.6,a:1.1,b:2.2,r:.5},{z:1.9,w:.66,a:.98,b:2.34,r:.5},{z:1.3,w:.62,a:.95,b:2.42,r:.34},{z:.7,w:.6,a:.92,b:2.5,r:.3},{z:-.9,w:.58,a:.95,b:2.62,r:.34},{z:-1.8,w:.5,a:1.05,b:2.5,r:.36},{z:-3.4,w:.32,a:1.32,b:2.16,r:.26},{z:-5.2,w:.12,a:1.6,b:1.92,r:.1}];
  M.add(loft(tr,5),'l',ye);M.add(loft([{z:2.1,w:.675,a:1.42,b:1.56,r:.03},{z:-.9,w:.6,a:1.5,b:1.64,r:.03},{z:-3.4,w:.345,a:1.62,b:1.74,r:.03}],2),'l',rd);
  /* motor: kryt, válce, vrtulový kužel */
  M.add(lath([[.5,-.55],[.68,-.5],[.73,-.2],[.73,.2],[.64,.42],[.52,.46],[.5,.38]],30).clone().rotateX(H),'l',ye,0,1.66,2.6);M.add(cyl(.5,.5,.1,24),'m',0x15171a,0,1.66,2.75,H);for(let i=0;i<9;i++){const a=i/9*PI*2;M.add(cyl(.09,.1,.3,8),'c',0x7d838b,Math.sin(a)*.36,1.66+Math.cos(a)*.36,2.86,0,0,-a)}M.add(cyl(.2,.26,.3,16),'m',0x3a3e45,0,1.66,2.95,H);
  M.add(tube([[.45,1.05,2.3,.06],[.6,.95,1.7,.06],[.62,.93,1.2,.055]],8,8),'m',0x4a4038);
  /* kabina vpředu nahoře, za ní hrb se zásobníkem */
  M.add(loft([{z:1.55,w:.5,a:2.2,b:2.46,r:.08,t:.42},{z:1.2,w:.55,a:2.2,b:2.95,r:.14,t:.4},{z:.2,w:.55,a:2.2,b:3.05,r:.16,t:.42},{z:-.05,w:.54,a:2.2,b:3.0,r:.16,t:.42}],4),'g',0x1b2a38);for(const z of[1.2,.62,.02])M.add(tube([[-.57,2.3,z,.025],[-.5,2.85,z,.025],[-.3,3.06,z,.025],[.3,3.06,z,.025],[.5,2.85,z,.025],[.57,2.3,z,.025]],14,6),'l',ye);
  M.add(loft([{z:-.04,w:.54,a:2.2,b:3.0,r:.2},{z:-.9,w:.5,a:2.2,b:2.88,r:.24},{z:-2.2,w:.34,a:2.1,b:2.45,r:.14}],4),'l',ye);
  /* křídlo: střed vodorovně, vnější části do V */
  const kr=(s,tp)=>{const sec=(x,y,z,c,t)=>[[x,y,z+c*.32],[x,y+t*.55,z+c*.2],[x,y+t*.62,z-c*.05],[x,y+t*.3,z-c*.42],[x,y,z-c*.68],[x,y-t*.25,z-c*.3],[x,y-t*.35,z+c*.1]],A=tp?[sec(s*5.3,1.525,.305,1.8,.235),sec(s*5.6,1.55,.3,1.75,.22),sec(s*6.0,1.62,.22,1.35,.12),sec(s*6.11,1.64,.1,.8,.04)]:[sec(s*.5,1.12,.35,2.1,.36),sec(s*1.7,1.1,.35,2.1,.36),sec(s*5.3,1.525,.305,1.8,.235)],P=[],I=[],n=7;for(const q of A)for(const v of q)P.push(...v);for(let i=0;i<A.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;s>0?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
  for(const s of[-1,1]){M.add(kr(s),'l',ye);M.add(kr(s,1),'l',rd);M.add(sph(.07,10,8),'e',s<0?0x30e060:0xff3a30,s*6.1,1.64,.25);
    /* podvozek: šikmé nohy, tlumič, kolo v botce */M.add(bar([s*1.35,1.1,.55],[s*1.5,.42,.5],.13),'l',ye);M.add(bar([s*1.35,1.05,-.1],[s*1.5,.45,.45],.07),'m',dk);M.add(rbox(.08,.35,.5,.04),'l',ye,s*1.72,.62,.5);
    /* ocasní plochy */M.add(loft([{z:-5.55,w:.02,a:-.02,b:.02,r:.01},{z:-5.0,w:1,a:-.03,b:.03,r:.03},{z:-4.4,w:.92,a:-.03,b:.03,r:.03}],2),'l',ye,s*1.0,1.98,0,0,0,0,1.05,1,1);M.add(bar([s*.1,1.55,-4.6],[s*1.1,1.96,-4.75],.045),'m',dk)}
  M.add(loft([{z:-5.95,w:.04,a:1.8,b:3.15,r:.04},{z:-5.2,w:.06,a:1.7,b:3.2,r:.05},{z:-4.6,w:.05,a:1.85,b:2.7,r:.05},{z:-3.9,w:.04,a:1.95,b:2.1,r:.03}],2),'l',ye);
  M.add(bar([0,1.55,-4.7],[0,1.17,-4.95],.06),'m',dk);M.add(cyl(.14,.14,.09,14),'m',0x141518,0,1.13,-5.0,0,0,H);
  /* rozmetadlo pod trupem a trysky na odtokové hraně */M.add(loft([{z:-1.5,w:.75,a:-.09,b:.09,r:.03},{z:-.5,w:.35,a:-.14,b:.14,r:.05}],2),'m',gr,0,.86,0);for(const s of[-1,1])M.add(bar([s*.6,1.0,-1.15],[s*5.2,1.45,-1.05],.045),'m',gr);
  M.at('klapL',-3.6,1.3,-1.02,'trup');M.add(rbox(3.4,.05,.42,.02),'l',mix(ye,0,.06),0,0,-.12,0,0,-.115);M.at('klapR',3.6,1.3,-1.02,'trup');M.add(rbox(3.4,.05,.42,.02),'l',mix(ye,0,.06),0,0,-.12,0,0,.115);
  M.at('vysk',0,1.98,-5.45,'trup');M.add(rbox(4.0,.05,.5,.02),'l',mix(ye,0,.08),0,0,-.2);M.at('smer',0,2.45,-5.9,'trup');M.add(rbox(.05,1.35,.5,.02),'l',mix(rd,0,.05),0,0,-.2);
  M.at('vrtule',0,1.66,3.2,'trup');M.add(dome(.2,16,8),'l',rd,0,0,0,H);for(let i=0;i<2;i++){const a=i*PI;M.add(loft([{z:.1,w:.07,a:-.05,b:.05,r:.03},{z:.6,w:.12,a:-.03,b:.03,r:.02},{z:1.1,w:.12,a:-.02,b:.02,r:.015},{z:1.32,w:.05,a:-.012,b:.012,r:.01}],2),'m',p=>Math.hypot(p.x,p.y)>1.18?K(0xe8c21c):K(0x23262b),0,0,.05,a-H,0,0)}
  M.at('disk',0,1.66,3.24,'trup');
  for(const s of[-1,1]){M.at('w'+(s<0?0:1),s*1.58,.42,.5,'trup');kolo(M,.42,.22,gr)}});
  const d=new THREE.Mesh(new THREE.CircleGeometry(1.33,36),new THREE.MeshBasicMaterial({color:0x30343a,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));d.visible=false;m.j.disk.add(d);
  m.g.userData={trup:m.j.trup,wheels:[m.j.w0,m.j.w1],r:.42,vrtule:m.j.vrtule,disk:d,klapL:m.j.klapL,klapR:m.j.klapR,vysk:m.j.vysk,smer:m.j.smer};return m.g};
/* ---------- drobná vozítka ---------- */
X.kocarek=c=>G.model('koc:'+c,M=>{for(const s of[-1,1]){M.add(bar([s*.22,.95,-.42],[s*.22,.28,.3],.025),'c',0xaab0b8);M.add(bar([s*.22,.7,.1],[s*.22,.16,-.28],.025),'c',0xaab0b8);for(const z of[-.3,.34]){M.add(tor(.13,.022,6,18),'m',0x1a1b1e,s*.26,.15,z,0,H,0);M.add(cyl(.02,.02,.06,8),'c',0xaab0b8,s*.25,.15,z,0,0,H)}}M.add(rbox(.5,.035,.035,.015),'m',dk,0,.96,-.43);
  M.add(loft([{z:-.36,w:.2,a:.46,b:.74,r:.1},{z:-.25,w:.23,a:.42,b:.76,r:.12},{z:.3,w:.23,a:.42,b:.76,r:.12},{z:.42,w:.18,a:.48,b:.73,r:.1}],4),'m',c);M.add(sph(.28,16,10),'m',mix(c,0,.18),0,.78,-.12,0,0,0,.88,1,.95);M.add(rbox(.4,.03,.4,.02),'m',mix(c,0xffffff,.55),0,.78,.18)}).g;
X.kolobezka=c=>{const m=G.model('kol:'+c,M=>{M.add(rbox(.13,.035,.6,.015),'s',c,0,.13,0);M.add(bar([0,.14,.3],[0,.3,.4],.045),'s',c);M.add(bar([0,.12,.44],[0,.86,.33],.035),'c',0xb4bac2);M.add(cyl(.015,.015,.4,8),'c',0xb4bac2,0,.86,.33,0,0,H);for(const s of[-1,1])M.add(cyl(.022,.022,.1,10),'m',0xd23a55,s*.17,.86,.33,0,0,H);for(const z of[-.33,.46]){M.add(tor(.085,.025,6,18),'m',0x1a1b1e,0,.11,z,0,H,0);M.add(cyl(.07,.07,.02,14),'c',0xb4bac2,0,.11,z,0,0,H)}});return m.g};
X.kolo=c=>{const m=G.model('bic:'+c,M=>{for(const z of[-.52,.54]){M.add(tor(.33,.022,6,28),'m',0x1a1b1e,0,.35,z,0,H,0);M.add(tor(.3,.008,4,24),'c',0xb4bac2,0,.35,z,0,H,0);for(let i=0;i<8;i++){const a=i/8*PI;M.add(bar([0,.35+Math.cos(a)*.3,z+Math.sin(a)*.3],[0,.35-Math.cos(a)*.3,z-Math.sin(a)*.3],.006),'c',0xb4bac2)}}
  const P={o:[0,.32,-.05],s:[0,.82,-.18],h:[0,.86,.38],r:[0,.35,-.52],f:[0,.35,.54]},b=(a,q,w)=>M.add(bar(P[a],P[q],w||.032),'s',c);b('o','s');b('o','h');b('s','h');b('r','o',.022);b('r','s',.02);b('h','f',.026);M.add(rbox(.13,.05,.24,.025),'m',dk,0,.9,-.2);M.add(cyl(.013,.013,.46,8),'c',0xb4bac2,0,1.0,.34,0,0,H);for(const s of[-1,1])M.add(cyl(.02,.02,.1,8),'m',dk,s*.2,1.0,.34,0,0,H);M.add(tor(.09,.01,5,18),'c',0x7d838b,.03,.32,-.05,0,H,0)});return m.g};
return X})();
