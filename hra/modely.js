/* Mikulášská obchůzka – Lidečko: MODELY postav, zvířat a vozidel (jen vzhled; stavebnice GFX je v grafika.js)
   Každý model vrací stejné klouby v userData jako dřív (legL, legR, armL, armR, fork, rig, bells, wheels…), takže animace a hra se nemění. */
'use strict';
const MODELY=(()=>{
const {rbox,cyl,sph,dome,tor,lath,tube,loft,bar,quad,bend,lump,weld,rng,ss}=GFX,G=GFX,K=c=>new THREE.Color(c),mix=(a,b,t)=>K(a).lerp(K(b),t),X={};
const PI=Math.PI,H=PI/2;
/* pevná kopie tvaru na místě (podklad pro srst) */
const T=(g,x,y,z,sx,sy,sz,rx)=>{const c=g.clone();c.scale(sx||1,sy||sx||1,sz||sx||1);if(rx)c.rotateX(rx);c.translate(x||0,y||0,z||0);return c};

/* ===================== KOLA ===================== */
/* kolo osobního auta (osa x), r poloměr, w šířka, s = vnější strana */
function wheel(M,r,w,s,o){o=o||{};const tr=o.rim||.66;
  const t=lath([[r*tr,-w/2],[r*.9,-w/2],[r*.985,-w*.36],[r,-w*.2],[r,w*.2],[r*.985,w*.36],[r*.9,w/2],[r*tr,w/2]],o.seg||24);t.rotateZ(H);M.add(t,'m',0x17181b);
  M.add(cyl(r*tr*1.01,r*tr*1.01,w*.7,20),'m',0x0b0c0e,0,0,0,0,0,H);
  const rc=o.c||0xb9bfc8,d=s*w*.36;M.add(tor(r*tr*.95,r*.045,5,22),'c',rc,s*w*.44,0,0,0,H,0);
  M.add(cyl(r*tr*.62,r*tr*.62,.02,20),'c',0x5a5f66,s*w*.1,0,0,0,0,H);const n=o.sp||5;for(let i=0;i<n;i++){const a=i/n*PI*2;if(n===5&&!o.st)for(const e of[-1,1])M.add(rbox(w*.13,r*tr*.86,r*.075,.008),'c',rc,d,Math.cos(a+e*.13)*r*tr*.5,Math.sin(a+e*.13)*r*tr*.5,a+e*.05,0,0);else M.add(rbox(w*.12,r*tr*.88,r*.12,.01),'c',rc,d,Math.cos(a)*r*tr*.48,Math.sin(a)*r*tr*.48,a,0,0)}
  M.add(cyl(r*.15,r*.17,w*.24,12),'c',rc,d,0,0,0,0,H)}
/* kolo nákladního auta / autobusu: plný ocelový disk se šrouby */
function wheelT(M,r,w,s){const t=lath([[r*.56,-w/2],[r*.92,-w/2],[r,-w*.34],[r,w*.34],[r*.92,w/2],[r*.56,w/2]],24);t.rotateZ(H);M.add(t,'m',0x15161a);
  M.add(cyl(r*.58,r*.58,w*.72,20),'m',0x8f959e,0,0,0,0,0,H);M.add(tor(r*.52,r*.05,5,20),'c',0xc4c9d1,s*w*.4,0,0,0,H,0);M.add(cyl(r*.2,r*.26,w*.3,12),'m',0x5a6068,s*w*.42,0,0,0,0,H);
  for(let i=0;i<8;i++){const a=i/8*PI*2;M.add(sph(r*.05,5,4),'c',0xd5d9df,s*w*.38,Math.cos(a)*r*.37,Math.sin(a)*r*.37)}}
/* traktorové kolo se šípovým vzorkem */
function wheelTr(M,r,w,s,rim,n){const t=lath([[r*.56,-w/2],[r*.86,-w/2],[r*.93,-w*.4],[r*.93,w*.4],[r*.86,w/2],[r*.56,w/2]],26);t.rotateZ(H);M.add(t,'m',0x18191c);
  for(let i=0;i<n;i++)for(const q of[-1,1]){const a=(i+(q>0?.5:0))/n*PI*2;const g=rbox(w*.52,r*.1,r*.11,.012).clone();g.rotateY(q*.5);g.translate(q*w*.23,r*.945,0);g.rotateX(a);M.add(g,'m',0x202226)}
  const d=lath([[.001,.02],[r*.2,.02],[r*.28,-.03],[r*.44,-.05],[r*.52,.03],[r*.57,.04],[r*.57,-.05]],22);d.rotateZ(-H*s);M.add(d,'d',rim,s*w*.32,0,0);M.add(cyl(r*.57,r*.57,w*.3,20),'m',mix(rim,0,.35),0,0,0,0,0,H);
  M.add(cyl(r*.13,r*.15,w*.36,12),'m',0xc9ccd2,s*w*.3,0,0,0,0,H);for(let i=0;i<6;i++){const a=i/6*PI*2;M.add(sph(r*.035,5,4),'c',0xd5d9df,s*(w*.32+.03),Math.cos(a)*r*.2,Math.sin(a)*r*.2)}}
const glowM=(c,o)=>new THREE.SpriteMaterial({map:GLOW,color:c,transparent:true,opacity:o||1,blending:THREE.AdditiveBlending,depthWrite:false});let GM=null;
/* záře světlometů a kužel světla na zemi před autem */
function lights(g,w,y,zf,zb,s){GM=GM||{h:glowM(0xfff3d0,.9),t:glowM(0xff3a2a,.55),p:Object.assign(new THREE.MeshBasicMaterial({map:beamTex(),color:0xffe2ae,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false}),{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),pg:(()=>{const p=new THREE.PlaneGeometry(1,1);p.rotateX(-H);return p})()};
  for(const x of[-w,w]){const a=new THREE.Sprite(GM.h);a.scale.set(s,s,1);a.position.set(x,y,zf+.12);const b=new THREE.Sprite(GM.t);b.scale.set(s*.5,s*.5,1);b.position.set(x,y+.08,zb-.08);g.add(a,b)}
  const p=new THREE.Mesh(GM.pg,GM.p);p.scale.set(7,1,14);p.position.set(0,.09,zf+7);p.renderOrder=3;g.add(p)}
function beamTex(){return GFX.pixTex(64,128,(u,v,o)=>{const d=v,w=.1+.38*d,q=Math.abs(u-.5)/w,a=Math.max(0,1-q*q)*ss(0,.06,d)*Math.pow(1-d,1.15)*1.5;const c=255*Math.min(1,a);o[0]=o[1]=o[2]=c})}

/* ===================== NÁKLADNÍ AUTO ===================== */
X.truck=(cab,box)=>{const m=G.model('truck:'+cab+':'+box,M=>{const dk=0x17191d;
    M.add(rbox(.9,.26,9.3,.03),'m',dk,0,.78,-.05);for(const s of[-1,1]){M.add(rbox(.1,.45,3.6,.03),'m',0x2a2e34,s*1.15,.72,.7);M.add(cyl(.26,.26,.9,14),'c',0x9aa1aa,s*.98,.72,2.05,H);for(const z of[-1.9,-3.1])M.add(tor(.6,.05,4,14,PI),'m',dk,s*1.05,.52,z,0,H,0,1,1,5)}
    /* kabina */
    M.add(loft([{z:2.78,w:1.2,a:.95,b:3.12,r:.12},{z:2.9,w:1.22,a:.9,b:3.2,r:.16},{z:4.3,w:1.22,a:.8,b:3.2,r:.18},{z:4.78,w:1.19,a:.75,b:3.05,r:.22},{z:4.9,w:1.12,a:.8,b:2.85,r:.2}],4),'p',cab);
    M.add(rbox(2.06,.86,.05,.02),'g',0x0f1620,0,2.42,4.9,-.09);for(const s of[-1,1]){M.add(rbox(.03,.74,.95,.012),'g',0x0f1620,s*1.222,2.42,4.0);M.add(rbox(.02,1.5,.02,.005),'m',dk,s*1.222,1.95,3.46);M.add(rbox(.03,.04,.18,.01),'m',dk,s*1.23,1.85,3.6);
      M.add(rbox(.1,.46,.2,.04),'m',dk,s*1.4,2.45,4.72);M.add(bar([s*1.2,2.75,4.7],[s*1.4,2.68,4.72],.04),'m',dk);M.add(rbox(.4,.05,.5,.02),'m',0x33373e,s*1.08,.62,3.0);M.add(rbox(.03,.55,.5,.01),'m',dk,s*1.0,.75,2.75)}
    M.add(rbox(2.0,.62,.06,.03),'m',dk,0,1.5,4.93);for(let i=0;i<5;i++)M.add(rbox(1.86,.035,.04,.01),'c',0x9fa6af,0,1.28+i*.11,4.96);
    M.add(rbox(2.42,.36,.3,.08,2),'m',0x2c3037,0,.86,4.84);M.add(rbox(.52,.12,.02,.008),'m',0xf1f1ec,0,.82,5.0);M.add(rbox(2.1,.09,.36,.04),'m',dk,0,2.93,4.98,-.25);if(!G.leto)M.add(lump(rbox(2.2,.12,1.7,.05,2),.03,6),'r',0xeef3fa,0,3.23,3.8);
    for(const x of[-.7,0,.7])M.add(rbox(.12,.05,.05,.015),'e',0xffb74a,x,3.17,4.72);
    /* skříň s lemy, plachtovým prohnutím a zadními vraty */
    M.add(rbox(2.52,2.86,6.9,.05,2),'m',box,0,2.45,-.72);const lm=mix(box,0x222222,.35);for(const s of[-1,1]){for(const y of[1.06,3.84])M.add(rbox(.05,.09,6.9,.02),'c',0xaab0b8,s*1.255,y,-.72);for(let i=0;i<8;i++)M.add(rbox(.02,2.6,.035,.006),'m',lm,s*1.263,2.45,-3.9+i*.91);
      M.add(rbox(.05,2.8,.08,.02),'c',0xaab0b8,s*1.22,2.45,-4.17);M.add(bar([s*.45,1.15,-4.2],[s*.45,3.75,-4.2],.035),'c',0x8d949d);M.add(rbox(.03,.05,4,.01),'s',0xd98a1a,s*1.27,1.15,-1)}
    M.add(rbox(.02,2.7,.02,.004),'m',0x33373d,0,2.45,-4.18);if(!G.leto)M.add(lump(rbox(2.3,.12,6.6,.05,2),.05,7),'r',0xeef3fa,0,3.92,-.72);M.add(rbox(2.4,.16,.1,.03),'m',dk,0,.7,-4.12);M.add(rbox(.52,.12,.02,.008),'m',0xf1f1ec,0,.86,-4.16);
    for(const s of[-1,1]){M.add(rbox(.42,.2,.07,.04,2),'g',0x2a2f38,s*.9,1.05,4.97);M.add(rbox(.3,.13,.04,.03,2),'e',0xfffbe8,s*.9,1.05,5.0);M.add(rbox(.34,.13,.05,.02),'e',0xff3a2c,s*.95,.72,-4.19)}
    [[3.6,-1],[3.6,1],[-1.9,-1],[-1.9,1],[-3.1,-1],[-3.1,1]].forEach(([z,s],i)=>{M.at('w'+i,s*1.05,.5,z);wheelT(M,.5,.34,s)})}),g=m.g;
  lights(g,.9,1.05,5.0,-4.17,1.9);g.userData.wheels=[0,1,2,3,4,5].map(i=>m.j['w'+i]);g.userData.r=.5;return g};
/* ===================== TRAKTORY ===================== */
X.tractor=kind=>{const rd=0xc3201f,m=G.model('trak:'+kind,M=>{const dk=0x1b1d21,gr=0x5e646c;
    /* rám, motor, kapota s maskou */
    M.add(rbox(.5,.42,2.6,.08,2),'m',0x2b2e33,0,.72,.55);M.add(cyl(.09,.09,1.3,10),'m',0x3a3e44,0,.4,1.25,0,0,H);M.add(cyl(.16,.16,1.35,12),'m',0x2b2e33,0,.64,-.55,0,0,H);
    M.add(loft([{z:.12,w:.47,a:.94,b:1.62,r:.2,t:.4},{z:.6,w:.47,a:.92,b:1.57,r:.2,t:.4},{z:1.15,w:.45,a:.92,b:1.46,r:.19,t:.38},{z:1.6,w:.43,a:.93,b:1.33,r:.17,t:.35},{z:1.84,w:.39,a:.95,b:1.21,r:.13,t:.32},{z:1.94,w:.32,a:1.0,b:1.12,r:.06,t:.28}],5),'p',rd);M.add(loft([{z:.2,w:.482,a:.96,b:1.24,r:.04},{z:1.5,w:.452,a:.96,b:1.14,r:.04},{z:1.75,w:.42,a:.97,b:1.06,r:.03}],2),'m',dk);
    M.add(rbox(.56,.2,.1,.04,2),'m',0x0f1012,0,.92,1.86);for(let i=0;i<6;i++)M.add(rbox(.085,.32,.2,.03,2),'m',0x2f3339,-.24+i*.096,.66,2.02);for(const s of[-1,1]){for(let i=0;i<5;i++)M.add(rbox(.02,.018,.95,.005),'m',0x3f444b,s*.478,1.0+i*.036,.78);
      M.add(rbox(.24,.085,.1,.03,2),'g',0x20262e,s*.24,1.12,1.89,0,s*.42,s*.14);M.add(rbox(.17,.035,.05,.015),'e',0xfff8e4,s*.235,1.12,1.93,0,s*.42,s*.14);{const F=[];for(let i=0;i<=6;i++){const a=.35+i/6*1.9;F.push([Math.cos(a)*.43,Math.sin(a)*.43])}for(let i=0;i<6;i++)M.add(bar([s*.68,.36+F[i][1],1.25+F[i][0]],[s*.68,.36+F[i+1][1],1.25+F[i+1][0]],.3,.025),'m',dk)}for(let i=0;i<2;i++)M.add(rbox(.24,.035,.26,.012),'m',0x3a3e44,s*.68,.42+i*.23,.26);
      M.add(bar([s*.2,.45,1.25],[s*.55,.4,1.25],.1,.1),'m',0x3a3e44);
      /* zadní blatníky */const f=[];for(let i=0;i<=8;i++){const a=-.15+i/8*2.6;f.push([Math.cos(a)*.74,Math.sin(a)*.74])}for(let i=0;i<8;i++){const[a0,b0]=f[i],[a1,b1]=f[i+1];M.add(bar([s*.78,.62+b0,-.55+a0],[s*.78,.62+b1,-.55+a1],.46,.035),'p',rd)}M.add(rbox(.05,.12,.05,.01),'e',0xff9a2a,s*.95,1.42,-.3);M.add(rbox(.16,.07,.03,.01),'e',0xff3a2c,s*.86,1.2,-1.22);
      M.add(rbox(.22,.04,.34,.01),'m',gr,s*.62,.52,.32);M.add(rbox(.2,.04,.3,.01),'m',gr,s*.6,.85,.28)}
    /* kabina: sloupky, skla, střecha s majákem a světly, sedadlo a volant */
    const cb=[[-.6,.98,.3],[.6,.98,.3],[-.6,1.0,-1.2],[.6,1.0,-1.2]],ct=[[-.54,2.34,.1],[.54,2.34,.1],[-.54,2.34,-1.16],[.54,2.34,-1.16]];cb.forEach((p,i)=>M.add(bar(p,ct[i],.065),'s',dk));
    M.add(bar([-.61,1.3,-.55],[-.555,2.34,-.57],.05),'s',dk);M.add(bar([.61,1.3,-.55],[.555,2.34,-.57],.05),'s',dk);M.add(rbox(1.18,.05,.05,.015),'s',dk,0,1.6,.21);M.add(rbox(1.18,.06,.06,.02),'s',dk,0,1.32,-1.18);M.add(rbox(1.18,.4,.06,.02),'p',rd,0,1.14,-1.2);
    M.add(loft([{z:-1.36,w:.56,a:2.36,b:2.46,r:.045},{z:-1.25,w:.66,a:2.34,b:2.5,r:.07},{z:.15,w:.66,a:2.34,b:2.5,r:.07},{z:.36,w:.58,a:2.33,b:2.42,r:.04}],4),'p',rd);M.add(rbox(1.16,.05,1.4,.02),'m',dk,0,2.33,-.52);if(!G.leto)M.add(lump(rbox(1.05,.07,1.15,.03,2),.03,9),'r',0xeef3fa,0,2.51,-.55);M.add(cyl(.055,.065,.13,12),'e',0xffa21f,-.45,2.57,-1.05);
    for(const s of[-1,1]){M.add(rbox(.16,.07,.05,.02),'e',0xfff3cf,s*.44,2.38,.34);M.add(rbox(.14,.07,.05,.02),'e',0xfff3cf,s*.44,2.4,-1.36);M.add(rbox(.13,.28,.06,.03),'m',dk,s*.93,2.0,.24);M.add(bar([s*.56,2.15,.14],[s*.93,2.1,.24],.025),'m',dk)}
    M.add(rbox(.46,.12,.42,.05,2),'m',0x26282d,0,1.16,-.62);M.add(rbox(.44,.46,.1,.05,2),'m',0x26282d,0,1.42,-.85,-.12);M.add(tor(.17,.016,6,18),'m',0x101113,0,1.48,-.2,H-.5);M.add(bar([0,1.2,-.02],[0,1.48,-.2],.035),'m',dk);
    /* řidič v montérkách */M.add(rbox(.36,.46,.24,.1,2),'m',0x2f4a72,0,1.46,-.66);M.add(sph(.12,14,10),'m',0xe2b48f,0,1.84,-.62);M.add(dome(.13,14,6),'m',0x3b3f35,0,1.86,-.62);M.add(rbox(.16,.02,.1,.01),'m',0x3b3f35,0,1.875,-.49);for(const s of[-1,1])M.add(tube([[s*.18,1.6,-.64,.06],[s*.24,1.42,-.45,.055],[s*.13,1.47,-.24,.045]],6,7),'m',0x2f4a72);
    /* výfuk, závěs, tažné zařízení */M.add(cyl(.05,.05,1.25,12),'c',0x8d949d,.52,1.85,.4);M.add(cyl(.075,.075,.6,12),'m',0x2b2e33,.52,1.6,.4);M.add(cyl(.05,.045,.1,10),'m',0x17181b,.52,2.5,.38,-.5);M.add(rbox(.2,.14,.5,.03),'m',gr,0,.52,-1.42);for(const s of[-1,1])M.add(bar([s*.25,.62,-1.05],[s*.32,.42,-1.55],.05),'m',gr);
    M.add(rbox(.3,.14,.24,.03),'m',0x2b2e33,0,.78,1.86);
    /* skla kabiny jen jako tenké lesklé pásy, ať je vidět dovnitř */
    if(kind==='radlice'){/* zadní šikmá radlice: prohnutý žlutý plech */M.at('blade',0,.05,-1.62,'root',[0,.35,0]);const y=0xf2b705,pr=[];for(let i=0;i<=6;i++){const a=-.95+i/6*1.6;pr.push([.42*(1-Math.cos(a)),.34+.42*Math.sin(a)])}for(let i=0;i<6;i++)M.add(bar([0,pr[i][1],pr[i][0]-.05],[0,pr[i+1][1],pr[i+1][0]-.05],2.4,.05),'s',y);
      M.add(rbox(2.4,.07,.1,.02),'c',0x8d949d,0,.03,.12);M.add(rbox(2.4,.07,.07,.02),'s',mix(y,0,.25),0,.62,.12);for(const x of[-1.1,-.35,.35,1.1])M.add(rbox(.05,.55,.12,.02),'s',mix(y,0,.25),x,.33,.12);for(const s of[-1,1])M.add(bar([s*.3,.4,.15],[s*.3,.55,.6],.07),'m',gr);for(let i=0;i<9;i++)M.add(sph(.12+.05*(i%3),7,5),'r',0xeef3fa,-1.1+i*.27,.05,-.08)}
    [[-.8,.62,-.55,.62,.44,-1,13],[.8,.62,-.55,.62,.44,1,13],[-.67,.36,1.25,.36,.27,-1,11],[.67,.36,1.25,.36,.27,1,11]].forEach(([x,y,z,r,w,s,n],i)=>{M.at('w'+i,x,y,z);wheelTr(M,r,w,s,0xd8372f,n)})}),g=m.g;
  if(!TGL)TGL=new THREE.MeshStandardMaterial({color:0x9fb8cc,transparent:true,opacity:.2,roughness:.06,metalness:.3,side:THREE.DoubleSide,depthWrite:false});
  {const q=TG||(TG=GFX.weld((()=>{const a=[[[-.58,1.6,.21],[.58,1.6,.21],[.54,2.33,.1],[-.54,2.33,.1]],[[.58,1.34,-1.19],[-.58,1.34,-1.19],[-.54,2.33,-1.16],[.54,2.33,-1.16]],[[.605,1.2,.26],[.605,1.2,-1.18],[.55,2.33,-1.14],[.55,2.33,.1]],[[-.605,1.2,-1.18],[-.605,1.2,.26],[-.55,2.33,.1],[-.55,2.33,-1.14]]],P=[];for(const[b,c,d,e]of a)P.push(...b,...c,...d,...b,...d,...e);const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.computeVertexNormals();return ge})()));const me=new THREE.Mesh(q,TGL);me.renderOrder=4;g.add(me)}
  lights(g,.24,1.12,1.95,-1.2,1.1);
  const u={wheels:[0,1,2,3].map(i=>m.j['w'+i]),kind};if(kind==='radlice')u.blade=m.j.blade;
  else{const t=G.model('vlek',M=>{const wd=0x8a5f34,w2=0x74502c;for(let i=0;i<9;i++)M.add(rbox(.2,.07,3.2,.012),'m',i%2?wd:w2,-.84+i*.21,.86,0);M.add(rbox(1.5,.12,.12,.02),'m',0x3a3e44,0,.76,-1.2);M.add(rbox(1.5,.12,.12,.02),'m',0x3a3e44,0,.76,1.2);for(const s of[-1,1]){M.add(rbox(.1,.14,3.2,.02),'m',0x3a3e44,s*.5,.74,0);
          for(let i=0;i<3;i++)M.add(rbox(.045,.125,3.2,.012),'m',i%2?wd:mix(wd,0xffffff,.08),s*.95,.98+i*.135,0);for(const z of[-1.55,-.5,.5,1.55])M.add(rbox(.05,.5,.07,.012),'s',rd,s*.985,1.08,z);M.add(rbox(.06,.05,3.24,.015),'s',rd,s*.95,1.35,0);
          M.add(tor(.52,.03,4,14,PI*.9),'s',rd,s*.95,.42,0,0,H,0,1,1,8);M.add(rbox(.16,.07,.03,.01),'e',0xff3a2c,s*.75,.8,-1.63);M.add(rbox(.07,.07,.02,.01),'s',0xffffff,s*.8,.8,1.63)}
        for(const z of[-1.6,1.6]){for(let i=0;i<3;i++)M.add(rbox(1.9,.125,.045,.012),'m',i%2?w2:wd,0,.98+i*.135,z);M.add(rbox(1.94,.05,.06,.015),'s',rd,0,1.35,z)}
        M.add(cyl(.06,.06,1.8,8),'m',0x3a3e44,0,.42,0,0,0,H);for(const s of[-1,1])M.add(bar([s*.45,.72,1.55],[0,.58,2.75],.07),'m',0x5e646c);M.add(tor(.06,.02,5,10),'m',0x5e646c,0,.58,2.85,H);M.add(bar([0,.55,2.2],[.0,.08,2.2],.05),'m',0x5e646c);
        const R=rng(4);for(let i=0;i<70;i++)M.add(rbox(.02,.012,.28+R()*.2,.004),'m',mix(0xc9a856,0xe6cf86,R()),-.8+R()*1.6,.905+R()*.03,-1.45+R()*2.9,0,R()*3.1,0);
        [[-.92,-1],[.92,1]].forEach(([x,s],i)=>{M.at('w'+i,x,.42,0);wheelTr(M,.42,.26,s,0xd8372f,10)})});g.add(t.g);u.trailerM=t.g;u.twheels=[t.j.w0,t.j.w1];g.userData.trailer=t.g}
  Object.assign(g.userData,u);return g};let TGL=null,TG=null;

/* ===================== POSTAVY ===================== */
const SK=0xe2b08c,SKr=0xd98f77;
/* noha (kloub nahoře): mírně prohnutá, manžeta u boty; h = výška kloubu nad zemí */
function leg(M,n,x,h,c,mt,r0,r1,boot,o){o=o||{};M.kol=M.kol||[];M.kol.push([n,-h*.5,(r0+r1)/2*1.02,mt,c,h]);M.at(n,x,h,0);M.add(tube([[0,.04,0,r0],[0,-h*.28,.012,r0*.96],[0,-h*.5,.018,(r0+r1)/2],[0,-h*.68,.0,r1*1.02],[0,-h*.8,-.01,r1*.98],[0,-h*.88,-.01,.06]],11,10),mt,c);
  const s=o.bs||1,sh=o.shaft||.16;M.add(cyl(.088*s,.095*s,sh,12),'m',boot,0,-h+.09+sh/2,-.01);M.add(tor(.09*s,.018*s,5,14),'m',o.trim||mix(boot,0xffffff,.18),0,-h+.09+sh,-.01,H);
  M.add(loft([{z:-.115*s,w:.062*s,a:-h+.03,b:-h+.13,r:.04},{z:-.07*s,w:.085*s,a:-h+.025,b:-h+.17,r:.05},{z:.06*s,w:.092*s,a:-h+.025,b:-h+.155,r:.06},{z:.16*s,w:.088*s,a:-h+.025,b:-h+.115,r:.045},{z:.225*s,w:.055*s,a:-h+.03,b:-h+.085,r:.025}],3),'m',boot);
  M.add(loft([{z:-.125*s,w:.066*s,a:-h-.005,b:-h+.035,r:.012},{z:0,w:.092*s,a:-h-.005,b:-h+.035,r:.012},{z:.15*s,w:.096*s,a:-h-.005,b:-h+.035,r:.012},{z:.238*s,w:.058*s,a:-h-.005,b:-h+.035,r:.012}],2),'m',0x1a1816)}
/* ruka s rukávem: rameno → loket → zápěstí v (0,-len,0) */
function sleeve(M,s,len,c,mt,r0,r1){const g=tube([[-s*.05,.035,0,r0*.82],[s*.015,-.03,0,r0],[s*.035,-len*.3,-.02,r0*.95],[s*.03,-len*.56,-.03,(r0+r1)/2],[0,-len*.82,-.005,r1],[0,-len,0,r1*1.03]],12,12);M.add(g,mt,c);M.add(sph(r0*.84,12,8),mt,c,-s*.05,.03,0);return g}
/* dlaň s palcem a prsty sevřenými kolem násady */
function hand(M,s,y,c,k){k=k||1;M.add(rbox(.085*k,.1*k,.055*k,.026*k,2),'m',c,0,y,-.004);for(let i=0;i<4;i++)M.add(rbox(.03*k,.034*k-.004,.075*k,.014*k),'m',c,-s*.022*k,y+.036*k-i*.026*k,.036*k);M.add(rbox(.032*k,.07*k,.032*k,.015*k),'m',c,-s*.036*k,y+.03*k,.03*k,.5)}
/* obličej na kouli (střed 0,y,0; poloměr r) */
function face(M,y,r,sk,o){o=o||{};const e=o.e||.37,ez=.86;for(const s of[-1,1]){const x=s*r*e,yy=y+r*.12,z=r*ez;M.add(sph(r*.125,10,8),'s',0xf1eee8,x,yy,z+r*.02,0,0,0,1.2,.8,.55);M.add(sph(r*.082,8,6),'s',o.iris||0x3a5a7a,x*.98,yy-r*.004,z+r*.052,0,0,0,1,1,.6);M.add(sph(r*.046,6,5),'s',0x0b0b0d,x*.975,yy-r*.004,z+r*.084,0,0,0,1,1,.6);M.add(sph(r*.15,12,6),'m',mix(sk,SKr,.22),x,yy+r*.075,z+r*.006,0,0,-s*.1,1.2,.42,.62);M.add(sph(r*.14,10,6),'m',mix(sk,SKr,.12),x,yy-r*.095,z+r*.0,0,0,0,1.15,.3,.55);
    M.add(rbox(r*.34,r*.06,r*.06,r*.028),'m',o.brow||0x4a3220,x,yy+r*.25,z+r*.04,0,0,-s*(o.bt===undefined?.12:o.bt));
    if(!o.noear)M.add(sph(r*.2,8,6),'m',mix(sk,SKr,.3),s*r*.97,y+r*.02,0,0,0,0,.45,1,.7);if(o.cheek)M.add(sph(r*.2,8,6),'m',mix(sk,0xe86a5e,.45),s*r*.55,y-r*.2,r*.75,0,0,0,1,.75,.35)}
  M.add(sph(r*.15,10,8),'m',mix(sk,SKr,.45),0,y-r*.08,r*1.0,0,0,0,.85,1,.95);if(o.mouth!==false){M.add(rbox(r*.42,r*.07,r*.06,r*.03),'m',o.lip||0xa8483f,0,y-r*.42,r*.885);if(o.smile)for(const s of[-1,1])M.add(rbox(r*.12,r*.06,r*.05,r*.025),'m',o.lip||0xa8483f,s*r*.23,y-r*.385,r*.865,0,0,s*.6)}}
function base(m,x){const j=m.j;m.g.userData=Object.assign({legL:j.legL,legR:j.legR,armL:j.armL,armR:j.armR,foreL:j.foreL,foreR:j.foreR,gripL:j.gripL,gripR:j.gripR,shinL:j.shinL,shinR:j.shinR,trup:j.trup,hlava:j.hlava,_H:j.legL&&j.legL.position.y,_S:j.shinL&&j.legL.position.y+j.shinL.position.y,bL:.4,bR:.4},x||{});X.pose(m.g,null,true);return m.g}
/* pěst kolem tyče (osa tyče = z): dlaň, čtyři prsty, palec */
function fist(M,s,y,c,k){k=k||1;const q=(a,b,z,r)=>[s*a*k,y+b*k,z*k,r*k];M.add(rbox(.04*k,.085*k,.105*k,.018*k,2),'m',c,s*.036*k,y+.006*k,0);M.add(tube([q(.02,.1,0,.034),q(.03,.05,0,.036),q(.034,.02,0,.03)],5,8),'m',c);
  for(let i=0;i<4;i++){const z=-.038+i*.025;M.add(tube([q(.036,-.03,z,.0135),q(.012,-.05,z,.0135),q(-.022,-.04,z,.013),q(-.036,-.008,z,.0125),q(-.024,.014,z,.011)],10,7),'m',c)}M.add(tube([q(.028,.045,.03,.016),q(-.004,.046,.05,.015),q(-.03,.024,.045,.0125)],7,7),'m',c)}
/* držení věcí: volná ruka se ohne v lokti, zápěstí drží hůl/kosu/berlu svisle a opřenou o zem; při úderu a zvednutých rukou se paže natáhne.
   Volá se pro všechny postavy těsně před vykreslením; e = postava ve hře (nese popelnici, jede na kole…) */
X.pose=(o,e,snap)=>{const u=o.userData;if(!u||!u.foreR)return;if(!u._kn){if(u.shinL&&!u._drz){u.shinL.rotation.x*=.6;u.shinR.rotation.x*=.6}}else u._kn=0;const bz=!!(e&&(e.carry||e.bike||e.climb));if(u._kr){u._kr=0;if(!bz&&!u.attack)return}const st=!!u.attack,ar=u.armR.rotation,al=u.armL.rotation,f=x=>ss(-1.75,-.8,x);
  let kr=st?0:f(ar.x),kl=st?0:f(al.x);if(e&&e.bike)kr=kl=.12;if(Math.abs(al.z)>.6)kl=0;if(Math.abs(ar.z)>.6)kr=0;const c=st||bz?0:1,a=snap?1:.3;
  u._r=(u._r||0)+(kr-(u._r||0))*a;u._l=(u._l||0)+(kl-(u._l||0))*a;u._c=(u._c||0)+(c-(u._c||0))*(st?.6:a);
  u.foreR.rotation.x=-u.bR*u._r;u.foreL.rotation.x=-u.bL*u._l;
  if(u.gripR){u.gripR.rotation.x=u._c*((u.tilt||0)*u._r-ar.x-u.foreR.rotation.x);u.gripR.rotation.z=u._c*((u.lean||0)*-u._r-ar.z)}
  if(u.gripL)u.gripL.rotation.x=u._c*(-al.x-u.foreL.rotation.x);
  if(u.fork){u.fork.position.y=-(u.slide||0)*u._c*u._r;u.fork.visible=!bz}};
/* ===================== PŘIROZENÁ CHŮZE =====================
   Postavy mají koleno (shinL/shinR), trup (trup) a hlavu (hlava). Krok se počítá podle skutečné chůze: noha dopadne na patu, tělo se přes ni převalí, koleno se zvedne a noha švihne dopředu;
   výška těla vychází z toho, která noha právě stojí na zemi. o = {u fáze kroku 0–1, v rychlost m/s, dt, ot rychlost otáčení, sk sklon do kopce, ruce:false = ruce řídí hra} */
const _g=(u,c,w)=>{let d=u-c;d-=Math.round(d);d/=w;return Math.exp(-d*d)},_her=(p0,m0,p1,m1,s)=>{const a=s*s,b=a*s;return(2*b-3*a+1)*p0+(b-2*a+s)*m0+(3*a-2*b)*p1+(b-a)*m1};
/* kyčel (+ dopředu): st = podíl doby, kdy noha stojí; a dopředu, b dozadu */
const _kyc=(u,st,a,b)=>{if(u<st)return a-(a+b)*u/st;const m=-(a+b)/st*(1-st)*.8;return _her(-b,m,a,m,(u-st)/(1-st))};
X.tempo=v=>1/((1.85*(1-ss(2.7,4.2,v))+3.25*ss(2.7,4.2,v)));   /* kolik kroků (dvojkroků) na metr */
X.chuze=(o,q)=>{const u=o.userData;if(!u||!u.legL)return 0;const dt=q.dt===undefined?.016:q.dt,v=Math.max(0,q.v||0),c=u._ch||(u._ch={w:0,r:0,l:0,n:0,t:Math.random()*20,pv:0,h:0}),e=(k,r)=>Math.min(1,dt*r);
  c.t+=dt;const zr=dt>0?clampN((v-c.pv)/dt,-9,9):0;c.pv=v;c.w+=(ss(.05,1.0,v)-c.w)*e(0,9);c.r+=(ss(2.7,4.2,v)-c.r)*e(0,7);c.l+=((zr*.018)-c.l)*e(0,5);c.n+=(clampN((q.ot||0)*v*.022,-.2,.2)-c.n)*e(0,7);c.h+=((q.sk||0)-c.h)*e(0,5);
  const w=c.w,r=c.r,f=1-.2*(u.fem||0),A=(.2+.13*Math.min(2.2,v))*f*(1-r)+r*.62,Bz=A*(1-r)*.92+r*.5,st=.6-.24*r,t=c.t,L=u._H||.82,T=L-u._S||.41,S=u._S||.41;let mx=-9;const kl=1-w;
  /* v klidu: váha občas přejde z nohy na nohu */const vh=Math.sin(t*.42)+.35*Math.sin(t*1.13+1),va=Math.max(-1,Math.min(1,vh*1.4));
  for(const s of[-1,1]){const l=s<0?u.legL:u.legR,k=s<0?u.shinL:u.shinR,uu=((q.u+(s<0?0:.5))%1+1)%1;
    let h=_kyc(uu,st,A+.04*r,Bz),kn=(1-r)*(.07+.17*_g(uu,.13,.08)+.98*_g(uu,.725,.13)*f)+r*(.3+.3*_g(uu,.16,.1)+1.5*_g(uu,.63,.17));kn*=.35+.65*Math.min(1,v/1.5);
    if(c.h>0){h+=c.h*.35*(uu>st||uu<.2?1:0)*w}
    const uv=Math.max(0,-s*va),h0=.03+.13*uv,k0=.03+.3*uv;h=h*w+h0*kl;kn=kn*w+k0*kl;if(u._d){const d=u._d;h+=d*.9;kn+=d*1.75}
    l.rotation.set(-h,0,s*(.045*kl+.012*w+.05*uv*kl));if(k)k.rotation.x=kn;
    /* nejnižší bod boty */const a=h-kn;for(const[y,z]of[[S,-.07],[S-.01,.15]]){const d=T*Math.cos(h)+y*Math.cos(a)-z*Math.sin(a);if(d>mx)mx=d}}
  /* let mezi kroky při běhu */const vz=r*w*.045*(1-Math.cos(4*PI*(q.u-.17)));if(u._d>0)u._d=Math.max(0,u._d-dt*1.6);
  /* pánev, trup, hlava */const fz=2*PI*q.u,cs=Math.cos(fz),sn=Math.sin(fz),pn=(.09-.02*r)*w*cs,le=.035*w*(1-r)+.17*r+c.l-c.h*.22*w;
  if(u.trup){const tr=u.trup,hl=u.hlava,dy=Math.sin(t*1.55);tr.rotation.set(le+kl*.012*dy,-pn-(.1+.09*r)*w*cs,-c.n*.35+.025*w*(1-r)*sn+kl*va*.028,'YXZ');tr.scale.set(1,1+.004*dy*(1+2*r),1+.012*dy*(1+r));tr.position.x=w*(1-r*.6)*-.018*sn+kl*va*.022;
    /* v klidu se rozhlíží */const lo=t*.23+((c.t0=c.t0||Math.random()*9)),ro=kl*(ss(.35,.7,Math.sin(lo*2.1))*.55-ss(.45,.8,Math.sin(lo*1.37+2))*.6);if(hl){c.hy=(c.hy||0)+(ro-(c.hy||0))*e(0,2.6);hl.rotation.set(-le*.7+kl*.03*Math.sin(t*.5),(pn+(.1+.09*r)*w*cs)*.85+c.hy+clampN((q.ot||0)*.05,-.3,.3)*w,c.n*.3-tr.rotation.z*.7,'YXZ')}}
  /* ruce: proti nohám, v lokti uvolněné, při běhu ohnuté */if(q.ruce!==false&&!u.attack){for(const s of[-1,1]){const a=s<0?u.armL:u.armR,b=s<0?u.foreL:u.foreR,p=s*cs,sw=p*w*((.2+.1*Math.min(2.2,v))*(1-r)+.72*r),dy=Math.sin(t*1.55+s*.4);
      a.rotation.set(-sw+.02*dy*kl-.05*kl+.12*r*w,0,s*(.075+.03*r+.01*dy*kl));if(b)b.rotation.set(-(.2+kl*.06+(.16*(1-r)+.2*r)*Math.max(0,p*w)+.02*dy*kl+1.32*r*w),0,-s*.28*r*w)}u._kr=1}
  u._kn=1;return mx-L+vz};
/* jízda na kole: kolena sledují šlapky, trup předkloněný */
X.slape=(o,f)=>{const u=o.userData,L=u._H||.82,S=u._S||.41,T=L-S;for(const s of[-1,1]){const l=s<0?u.legL:u.legR,k=s<0?u.shinL:u.shinR,a=f+(s<0?0:PI),z=.2+Math.cos(a)*.15,y=-.62-Math.sin(a)*.15,d=Math.min(T+S-.01,Math.hypot(z,y)),al=Math.atan2(z,-y),be=Math.acos(clampN((T*T+d*d-S*S)/(2*T*d),-1,1)),ko=PI-Math.acos(clampN((T*T+S*S-d*d)/(2*T*S),-1,1));l.rotation.set(-(al+be),0,0);if(k)k.rotation.x=ko}
  if(u.trup){u.trup.rotation.set(.3,0,0);u.trup.position.x=0;if(u.hlava)u.hlava.rotation.set(-.26,0,0)}u.armL.rotation.set(-.98,0,0);u.armR.rotation.set(-.98,0,0);if(u.foreL){u.foreL.rotation.set(-.08,0,0);u.foreR.rotation.set(-.08,0,0)}u._kn=1;u._kr=1};
const clampN=(x,a,b)=>x<a?a:x>b?b:x;
/* látka se záhyby: poloměr se vlní podle úhlu, dole víc */
const folds=(P,seg,n,amp,ph)=>{const y0=P[0][1],y1=P[P.length-1][1];const g=lath(P,seg);return weld(bend(g,v=>{const a=Math.atan2(v.x,v.z),r=Math.hypot(v.x,v.z),t=1-(v.y-y0)/(y1-y0),k=1+amp*t*t*(Math.sin(a*n+(ph||0))+.45*Math.sin(a*(n*2-3)+1.3));v.x*=k;v.z*=k}))};

/* roh: silný u kořene, zahnutý dozadu, s vroubky */
function horn(s){const p=[],n=26,path=new THREE.CatmullRomCurve3([[.07*s,0,.02],[.1*s,.25,-.02],[.15*s,.48,-.12],[.2*s,.62,-.28],[.24*s,.66,-.42]].map(q=>new THREE.Vector3(...q)));for(let i=0;i<=n;i++){const t=i/n,q=path.getPoint(t);p.push([q.x,q.y,q.z,.066*(1-t*.86)*(1+(t<.85?(i%2?.09:-.03):0))])}return tube(p,n*2,10)}
/* plechový zvonec se srdcem (závěs v 0,0,0) */
function bell(M,c,k){const b=lath([[0,.0],[.03,.0],[.045,-.02],[.055,-.09],[.07,-.165],[.098,-.225],[.112,-.245],[.104,-.243],[.09,-.215],[.05,-.09],[0,-.03]],14);M.add(b,'o',(p)=>mix(c,0x1c130c,ss(-.02,-.3*k,p.y)*.45),0,0,0,0,0,0,k);M.add(tor(.022,.007,4,8),'o',0x6f6a62,0,.018*k,0,0,0,0,k);M.add(sph(.03*k,7,5),'o',0x1d1712,0,-.225*k,0)}
const BF=[[-.22,1.5,.4,.9],[-.08,1.47,.44,.8],[.07,1.48,.44,.85],[.22,1.5,.4,.9],[-.15,1.3,.44,.55],[0,1.28,.46,.5],[.15,1.3,.44,.55],[-.05,1.12,.45,.35],[.1,1.13,.44,.35]];
const BB=[[-.24,1.5,.4,.85],[-.08,1.46,.43,.75],[.08,1.46,.43,.75],[.24,1.5,.4,.85],[-.14,1.29,.43,.5],[.03,1.27,.44,.45],[.17,1.3,.42,.5]];

/* ČERT Z LIDEČKA (podle předlohy): světlá kožešinová bunda, tmavá dlouhá kožešina, kapuce s rohy, maska, zvonce; prda = bez rohů a zvonců, s čagánem */
X.cert=o=>{o=o||{};const pr=!!o.prda,V=pr?1:(+o.v||1),blk=V===5,m=G.model('cert:'+(pr?'p':V),M=>{
  /* odstíny kožichu podle vzhledu: bunda (J), rukávy (A), dlouhá kožešina (S) */
  const J=[0,0xc79a5c,0x94602f,0xdcc39a,0x8f8068,0x1c1b1b][V],A=[0,0xc79a5c,0x94602f,0xdcc39a,0x8f8068,0xc79a5c][V],S=[0,0x4a3221,0x3a2317,0x6e5a47,0x3f3a36,0x121111][V],lt=c=>mix(c,0xffe6b8,.36),dn=c=>mix(c,0x120a05,.5),cr=0xe2c795;
  M.at('rig',0,0,0,'root');
  leg(M,'legL',-.15,.72,pr?0x33231a:0x33488f,'m',.125,.105,0x6d675c,{shaft:.2});leg(M,'legR',.15,.72,pr?0x33231a:0x33488f,'m',.125,.105,0x6d675c,{shaft:.2});for(const j of M.J)if(j.n==='legL'||j.n==='legR')j.par='rig';
  if(pr)for(const n of['legL','legR']){M.at(n);M.fur(tube([[0,0,0,.13],[0,-.3,.01,.125],[0,-.5,0,.12]],6,10),260,.13,.03,0x20140c,0x5c4430,{seed:n==='legL'?61:62,up:.3})}
  M.at('rig');
  /* dlouhá kožešina od pasu po kolena */
  const sk=T(lump(lath([[.40,.5],[.45,.52],[.44,.75],[.42,.95],[.4,1.04]],24),.05,4),0,0,0,1,1,.86);M.add(sk,'d',dn(S));M.fur(sk,1500,.2,.024,dn(S),lt(S),{seed:21,up:.22});
  /* bunda */
  const jk=T(lump(lath([[.44,.95],[.475,.99],[.455,1.12],[.435,1.27],[.45,1.42],[.43,1.55],[.35,1.66],[.2,1.74]],24),.045,6),0,0,0,1,1,.82);M.add(jk,'m',dn(J));M.fur(jk,2700,.125,.02,mix(J,0x120a05,.28),lt(J),{seed:22,up:.34,skip:v=>v.y>1.68});
  /* opasek s přezkou, řemeny, řetěz, postroj */
  const le=0x4a2f1d,ir=0x9a9a96;M.add(tor(.475,.034,5,32),'s',le,0,1.04,0,H,0,0,1,.84,1.5);M.add(rbox(.12,.1,.03,.02),'c',ir,0,1.04,.41);M.add(rbox(.07,.05,.04,.01),'s',le,0,1.04,.412);
  for(const[x,l]of[[-.05,.4],[.06,.5],[-.21,.34]])M.add(rbox(.045,l,.014,.006),'s',le,x,1.02-l/2,.42+(x<-.1?-.03:0),-.03);for(let i=0;i<9;i++)M.add(tor(.022,.006,4,8),'c',ir,.24+Math.sin(i*.5)*.02,1.4-i*.05,.4+i*.004,0,i%2?H:0,0);
  /* kapuce s pelerínou */
  const cp=T(lump(lath([[.42,1.5],[.43,1.54],[.37,1.66],[.26,1.77],[.2,1.8]],22),.05,8),0,0,0,1,1,.86);M.add(cp,'d',dn(cr));M.fur(cp,950,.12,.02,mix(cr,0x2a1c10,.3),0xf8e6c0,{seed:23,up:.4});
  const mk=(v)=>{const a=Math.abs(Math.atan2(v.x,v.z)),y=v.y;if(y<2.16&&a<.88)return true;if((V===2||V===5)&&a<1.1&&y<2.37)return true;if(V===4&&a<1.0&&y<2.37)return true;return false};
  const hd=lump(lath([[.21,1.74],[.245,1.88],[.252,2.1],[.24,2.28],[.19,2.41],[.1,2.47],[0,2.49]],22),.022,9);M.add(hd,'m',dn(cr));M.fur(hd,1500,.07,.017,mix(cr,0x2a1c10,.25),0xfae9c6,{seed:24,up:.42,skip:mk});
  /* maska: černá kůže, otvory s kůží, bílé zuby, dlouhý červený jazyk */
  const bl=0x1c1b1e,HP=[[1.74,.21],[1.88,.245],[2.1,.252],[2.28,.24],[2.41,.19]],hr=y=>{for(let i=1;i<HP.length;i++)if(y<=HP[i][0]){const[a,ra]=HP[i-1],[b,rb]=HP[i];return ra+(rb-ra)*Math.max(0,(y-a)/(b-a))}return .19};
  const patch=(y0,y1,ph,off)=>{const P=[];for(let k=0;k<=12;k++){const y=y0+(y1-y0)*k/12,e=Math.min(k,12-k)/12;P.push([hr(y)+off*Math.min(1,e*5+.15),y])}const ym=(y0+y1)/2,yh=(y1-y0)/2;M.add(weld(bend(lath(P,24,-ph,ph*2),v=>{const q=Math.abs((v.y-ym)/yh),k=.62+.38*Math.pow(Math.max(0,1-q*q*q*q),.5),a=Math.atan2(v.x,v.z)*k,r=Math.hypot(v.x,v.z);v.x=Math.sin(a)*r;v.z=Math.cos(a)*r})),'l',bl)};
  patch(1.76,2.15,.92,.028);if(V===2||V===5)patch(1.76,2.38,1.12,.036);if(V===3)patch(1.82,2.14,.84,.04);if(V===4)patch(1.93,2.39,.98,.0285);
  const z0=.29+(V===2||V===5||V===3?.008:0);for(const s of[-1,1]){const lc=mix(SK,0x6a3a2a,.3);M.add(sph(.036,12,8),'m',mix(SK,0x5a3022,.22),s*.08,2.04,z0-.013,0,s*.28,-s*.12,1.2,.66,.25);M.add(sph(.0185,10,8),'s',0xe9e4d8,s*.079,2.038,z0-.007,0,s*.28,0,1.25,.82,.5);M.add(sph(.0105,8,6),'s',0x2b1c10,s*.077,2.037,z0+.0005,0,0,0,1,1,.6);M.add(sph(.0055,6,5),'s',0x050505,s*.0765,2.037,z0+.0045);
    M.add(sph(.0235,10,6),'m',lc,s*.08,2.0475,z0-.0065,0,s*.28,-s*.2,1.2,.45,.62);M.add(sph(.022,10,6),'m',lc,s*.08,2.0265,z0-.0085,0,s*.28,s*.08,1.2,.3,.55);M.add(rbox(.11,.026,.034,.012),'m',0x1c1c1f,s*.083,2.082,z0+.002,0,s*.28,s*.3)}
  M.add(rbox(.055,.13,.075,.026,2),'m',0x19191c,0,1.985,z0+.02,-.18);M.add(sph(.036,10,8),'m',SKr,0,1.95,z0+.04);M.add(sph(.06,14,8),'m',0xc0504a,0,1.875,z0-.012,0,0,0,1.2,.6,.36);M.add(sph(.046,12,6),'m',0x2a0b0b,0,1.875,z0-.002,0,0,0,1.2,.5,.34);for(let i=0;i<5;i++)M.add(rbox(.016,.02,.01,.004),'s',0xf5f1e4,-.036+i*.018,1.892,z0+.014);
  {const t=[];for(let i=0;i<=8;i++){const f=i/8;t.push([Math.sin(f*2.4)*.018,1.872-f*.4,z0+.014+Math.sin(f*2.2)*.05,.045*(1-f*.35)])}M.add(weld(bend(tube(t,14,8),v=>{v.z=z0+.02+(v.z-z0-.02)*.5+.0;return v})),'s',0xcf141c)}
  /* klapky přes uši */
  if(!pr)for(const s of[-1,1]){const f=T(lump(sph(.13,12,8),.02,s+20),s*.235,1.83,.05,.72,1.15,.9);f.translate(s*.066,0,0);M.add(f,'m',dn(cr));M.fur(f,260,.075,.017,mix(cr,0x2a1c10,.25),0xfae9c6,{seed:30+s,up:.45})}
  if(!pr){/* rohy, růže a zvonce */
    for(const s of[-1,1])M.add(horn(s),'s',p=>mix(0x54402c,0xd2b78c,ss(0,.62,p.y-2.36)*.9+.1*Math.sin(p.y*70)),0,2.36,0,0,0,0,.76);
    for(const[x,y]of[[-.075,0],[0,.025],[.075,0]]){const Y=2.37+y,Z=.2;M.add(sph(.036,8,6),'m',0xa50d19,x,Y,Z+.02);for(let i=0;i<6;i++){const a=i/6*PI*2;M.add(sph(.032,7,5),'m',i%2?0xd81b28:0xc21521,x+Math.cos(a)*.036,Y+Math.sin(a)*.036,Z+.006,0,0,a,1,.8,.7)}}
    for(const x of[-.036,.036])M.add(sph(.03,7,5),'m',0xf0ae0c,x,2.425,.18);for(const x of[-.12,.12])M.add(rbox(.07,.035,.012,.006),'m',0x2f6b35,x,2.345,.2,0,0,x*4);
    for(const z of[1,-1])for(const s of[-1,1])M.add(tube([[s*.3,1.63,z*.2,.024],[s*.22,1.56,z*.36,.024],[s*.12,1.38,z*.41,.024],[s*.03,1.2,z*.42,.022]],8,6),'s',le);
    [[BF,1],[BB,-1]].forEach(([L,d],k)=>L.forEach(([x,y,z,t],i)=>{const zz=z*d+(d>0?.015:-.015),one=G.q<2;   /* na mobilu se zvonce houpou po dvou trsech (vpředu, vzadu) */if(one)M.at('b'+k,0,1.6,d*.4,'rig');else M.at('b'+(k*9+i),x,y,zz,'rig');const N=new G.Mod(),ox=one?x:0,oy=one?y-1.6:0,oz=one?zz-d*.4:0,n0=M.c.b.o?M.c.b.o.c.length:0;bell(N,i%3?0x7d6346:0x8f744f,1.42);for(const q of N.build()[0].m)M.add(q[1],q[0],0xffffff,ox,oy,oz,-t*d*.55,0,-x*.9*d);
      /* barvy zvonce */for(const mt of['o']){const a=M.c.b[mt];if(!a)continue;const src=N.J[0].b[mt];a.c.length=n0;for(const v of src.c)a.c.push(v)}}))}
  /* rukávy, tmavé manžety, ruce, rozsocha */
  for(const s of[-1,1]){M.at(s<0?'armL':'armR',s*.47,1.58,0,'rig');const a=sleeve(M,s,.62,dn(A),'m',.135,.115);M.fur(a,1000,.115,.02,mix(A,0x120a05,.28),lt(A),{seed:40+s,up:.34});
    const cu=cyl(.125,.135,.15,12).clone();cu.translate(0,-.63,0);M.add(cu,'m',0x24170f);M.fur(cu,240,.1,.02,0x1c120b,0x5f4836,{seed:44+s,up:.45});fist(M,s,-.79,SK,1.12);M.elbow(s<0?'L':'R',-.3,-.79,.118,'m',dn(A))}
  M.at('fork',0,0,0,'gripR',[PI,0,0]);
  if(pr){const w=(p)=>mix(0x6f5230,0xb08d5c,.5+.5*Math.sin(p.y*31+p.x*90));M.add(tube([[0,.95,0,.024],[.014,.4,0,.028],[-.014,-.2,0,.027],[.012,-.8,0,.03],[0,-1.32,0,.034]],22,8),'m',w);M.add(lump(sph(.062,10,8),.02,3),'m',w,0,-1.37,0)}
  else{const w=(p)=>mix(0x8a6c44,0xcfb386,.5+.5*Math.sin(p.y*27+p.x*60));M.add(tube([[0,.95,0,.024],[.018,.4,0,.03],[-.012,-.2,.006,.031],[.012,-.7,0,.031],[0,-1.05,0,.036]],22,8),'m',w);M.add(tube([[0,-1.03,0,.032],[-.045,-1.3,0,.027],[-.085,-1.55,0,.021],[-.09,-1.74,0,.008]],12,7),'m',w);M.add(tube([[0,-1.03,0,.032],[.035,-1.32,0,.027],[.065,-1.6,0,.021],[.07,-1.8,0,.008]],12,7),'m',w)}});
  const b=[];if(!pr)for(let i=0;i<BF.length+BB.length;i++)if(m.j['b'+i])b.push(m.j['b'+i]);return base(m,{fork:m.j.fork,rig:m.j.rig,bells:b,bR:1.25,bL:.55,slide:pr?.12:.12})};

/* KONÍK: zelený pletený svetr, černý obličej a vousy, brýle, červená čepice, červená sukně s koníkem a zvonky, bílá zástěra, dřevěná šavle */
X.konik=()=>{const m=G.model('konik',M=>{const bl=0x17171a,rd=0xc01c26,wh=0xf3f1ec,gn=0x1f5341;M.at('rig',0,0,0,'root');
  for(const[n,x]of[['legL',-.14],['legR',.14]]){M.at(n,x,.72,0,'rig');leg(M,n,x,.72,0x202126,'m',.115,.095,0x121214,{shaft:.26})}M.at('rig');
  const knit=(p)=>mix(gn,0x3b8568,Math.max(0,Math.sin(p.y*150)*.5+.12*Math.sin(Math.atan2(p.x,p.z)*30)));
  M.add(lath([[.34,1.0],[.37,1.08],[.375,1.12],[.375,1.2],[.37,1.28],[.375,1.36],[.37,1.42],[.355,1.48],[.33,1.54],[.29,1.6],[.22,1.66],[.13,1.72],[.12,1.76],[.0,1.77]],26),'m',knit,0,0,0,0,0,0,1,1,.8);M.add(tor(.125,.032,6,16),'m',mix(gn,0x3b8568,.4),0,1.73,0,H);
  const SP=[[.545,.5],[.53,.62],[.5,.78],[.465,.94],[.43,1.06]],sk=folds(SP,48,11,.045);sk.scale(1,1,.9);M.add(sk,'d',p=>(p.y>.56&&p.y<.595)||(p.y>.635&&p.y<.665)?K(wh):K(rd));
  M.add(T(folds([[.552,.545],[.547,.6]],48,11,.045),0,0,0,1,1,.9),'d',wh);M.add(T(folds([[.541,.635],[.536,.67]],48,11,.045),0,0,0,1,1,.9),'d',wh);
  /* zástěra s volánkem */const ap=lath([[.535,.72],[.525,.76],[.5,.88],[.47,1.0],[.445,1.06]],18,-.8,1.6);ap.scale(1,1,.92);M.add(weld(bend(ap,v=>{const a=Math.atan2(v.x,v.z);const k=1+.014*Math.sin(a*22)*ss(1.05,.72,v.y);v.x*=k;v.z*=k})),'d',wh);for(let i=0;i<13;i++){const a=-.8+i/12*1.6;M.add(sph(.03,7,5),'m',wh,Math.sin(a)*.535,.725,Math.cos(a)*.535*.92)}
  M.add(tor(.44,.026,6,30),'m',wh,0,1.055,0,H,0,0,1,.88,1.2);
  /* hlava koníka vpředu */const br=0x7d4c2a,HZ=.5;M.add(tube([[0,.86,HZ-.02,.075],[0,1.02,HZ+.05,.08],[0,1.17,HZ+.12,.078],[0,1.22,HZ+.2,.066],[0,1.14,HZ+.32,.05],[0,1.1,HZ+.37,.046]],16,10),'m',p=>mix(br,0x3a2113,ss(.32,.4,p.z-HZ)*.8));
  for(const s of[-1,1]){M.add(new THREE.ConeGeometry(.024,.09,6),'m',br,s*.042,1.3,HZ+.1,-.2,0,-s*.15);M.add(sph(.017,8,6),'s',0x0c0c0e,s*.062,1.205,HZ+.19);M.add(sph(.009,6,4),'m',0x1c0f09,s*.024,1.115,HZ+.412);M.add(tube([[s*.05,1.12,HZ+.34,.008],[s*.075,1.14,HZ+.2,.008],[s*.07,1.02,HZ-.02,.008]],8,5),'s',0xb01b24)}M.add(tor(.055,.009,5,14),'s',0xb01b24,0,1.135,HZ+.3,.55);
  M.fur(tube([[0,.92,HZ-.06,.03],[0,1.1,HZ+.0,.035],[0,1.25,HZ+.07,.03]],8,6),240,.11,.022,0x0d0a08,0x3a2a1e,{seed:12,up:.55});
  /* hlava: začerněný obličej, vousy, brýle, čepice */
  M.add(sph(.168,18,14),'m',0x1a1718,0,1.88,.0,0,0,0,.95,1.08,1);M.add(sph(.036,8,6),'m',0x2a2423,0,1.86,.172);for(const s of[-1,1]){M.add(tor(.05,.014,6,18),'s',wh,s*.068,1.905,.158,0,s*.28,0);M.add(sph(.044,12,8),'g',0x6d7a88,s*.068,1.905,.15,0,s*.28,0,1,1,.3);M.add(bar([s*.112,1.91,.14],[s*.165,1.92,.0],.012),'s',wh)}M.add(rbox(.04,.012,.012,.005),'s',wh,0,1.915,.172);
  M.add(sph(.036,10,6),'m',0xb3383f,0,1.79,.155,0,0,0,1.25,.55,.5);const bd=T(sph(.15,14,10),0,1.72,.06,1.1,1.05,.8);M.add(bd,'m',0x15100c);M.fur(bd,520,.13,.024,0x0f0b08,0x46362a,{seed:31,up:.3,skip:v=>v.z<-.02||v.y>1.8});M.fur(T(sph(.09,10,6),0,1.822,.115,1.15,.35,.6),90,.06,.018,0x0f0b08,0x46362a,{seed:33,up:.35});
  M.add(dome(.182,18,8),'m',p=>mix(rd,0xe0474c,Math.max(0,Math.sin(Math.atan2(p.x,p.z)*26))*.5),0,1.95,-.005,-.08,0,0,1,1.12,1);M.add(tor(.176,.032,7,22),'m',mix(rd,0xffffff,.1),0,1.955,-.005,H-.08);M.add(sph(.05,9,7),'m',wh,0,2.17,-.02);
  for(const s of[-1,1]){M.at(s<0?'armL':'armR',s*.4,1.58,0,'rig');sleeve(M,s,.64,knit,'m',.112,.088);M.add(tor(.09,.02,6,14),'m',mix(gn,0x3b8568,.5),0,-.63,0,H);fist(M,s,-.79,bl,1.05);M.elbow(s<0?'L':'R',-.3,-.79,.1,'m',mix(gn,0x3b8568,.2))}
  [-.09,0,.09].forEach((x,i)=>{M.at('b'+i,x,.84-(i===1?.03:0),.53,'rig');bell(M,0xd4a62c,.62)});
  /* zahnutá dřevěná šavle s košem */M.at('fork',0,0,0,'gripR',[PI,0,0]);const w=p=>mix(0x7a4220,0xb06c38,.5+.5*Math.sin(p.y*36+p.z*50));M.add(cyl(.024,.027,.2,8),'m',0x3b2414,0,.03,0);M.add(sph(.036,8,6),'m',0xd8ccb0,0,.15,0);M.add(rbox(.09,.03,.17,.014),'m',w,0,-.075,0);M.add(tor(.075,.011,5,12,PI),'c',0xb8923a,0,.02,.02,0,H,-H);
  {const S=[];for(let i=0;i<=11;i++){const f=i/11;S.push({z:-.08-f*.95,w:.012*(1-f*.4),a:-.04*(1-f*.75)-f*f*.36,b:.04*(1-f*.8)-f*f*.36,r:.008})}const g=loft(S,1);g.rotateX(-H);g.rotateZ(0);const gg=bend(g,v=>{const y=v.y,z=v.z;v.y=y>0?-y:y;v.z=z});weld(gg);M.add(gg,'d',w)}});
  return base(m,{fork:m.j.fork,rig:m.j.rig,bells:[m.j.b0,m.j.b1,m.j.b2],bR:1.45,bL:.5,tilt:-.74,lean:.16})};

/* SMRTKA: bílá plachta přes hlavu, maska s dlouhým špičatým nosem, červený věneček a kravata, gumáky, kartáč, bílá dřevěná kosa s nápisem */
X.smrtka=tex=>{const m=G.model('smrtka',M=>{const wh=0xe9e8e2,sh=0xf3f2ee,rd=0xc91c27;M.at('rig',0,0,0,'root');
  for(const[n,x]of[['legL',-.14],['legR',.14]]){M.at(n,x,.72,0,'rig');leg(M,n,x,.72,wh,'m',.12,.105,0x141518,{shaft:.34,trim:0x2a2c30,bs:1.08})}M.at('rig');
  M.add(folds([[.34,.46],[.33,.62],[.31,.95],[.3,1.25],[.29,1.48],[.22,1.62],[.12,1.72]],40,8,.05),'d',p=>mix(0xc9c7c0,wh,ss(.4,.9,p.y)),0,0,0,0,0,0,1,1,.86);
  /* plachta: vpředu otevřená, dole rozcípaná, záhyby */const cl=lath([[.53,.66],[.51,.85],[.49,1.05],[.47,1.3],[.43,1.52],[.35,1.68],[.262,1.8],[.232,1.92],[.226,2.02],[.19,2.12],[.1,2.175],[.0,2.185]],44,.74,PI*2-1.48);
  M.add(bend(cl,v=>{const a=Math.atan2(v.x,v.z),t=ss(1.75,.66,v.y),k=1+.075*t*(Math.sin(a*9)+.5*Math.sin(a*17+1));v.x*=k;v.z*=k*.94;if(v.y<.7)v.y+=.07*Math.sin(a*13)+.05*Math.sin(a*29)}),'d',p=>mix(0xbdbcb8,sh,ss(.62,1.15,p.y)*.8+.2));
  /* maska */M.add(sph(.175,20,14),'m',0xf0eee6,0,1.885,.025,0,0,0,.9,1.14,1);for(const s of[-1,1]){M.add(sph(.05,14,8),'m',0x0a0a0c,s*.066,1.925,.168,0,s*.32,-s*.18,1.15,.92,.35);M.add(sph(.013,7,5),'e',0xf2f2ee,s*.06,1.925,.191);M.add(rbox(.1,.02,.03,.009),'m',0xd8d5ca,s*.07,1.985,.165,0,s*.32,-s*.35);M.add(sph(.05,10,6),'m',0xe3dfd3,s*.095,1.85,.13,0,0,0,1,.7,.5)}
  M.add(tube([[0,1.9,.17,.036],[0,1.875,.26,.034],[0,1.825,.38,.022],[0,1.77,.5,.004]],12,10),'m',p=>mix(0xf0eee6,0xd9a79a,ss(.3,.52,p.z)*.7));M.add(rbox(.12,.016,.03,.006),'m',0x2a0d0f,0,1.79,.168);for(let i=0;i<5;i++)M.add(rbox(.014,.022,.012,.004),'s',0xf7f3e2,-.04+i*.02,1.785,.186);
  /* věneček z květů */for(let i=0;i<13;i++){const a=i/13*PI*2,x=Math.cos(a)*.2,z=Math.sin(a)*.2,y=2.065+Math.sin(i*2.1)*.008;for(let k=0;k<5;k++){const b=k/5*PI*2;M.add(sph(.022,6,4),'m',i%3?rd:0xe04a52,x*1.06+Math.cos(b)*.02,y+Math.sin(b)*.02,z*1.06,0,0,0,1,1,.8)}M.add(sph(.012,5,4),'m',0xf1c232,x*1.2,y,z*1.2);M.add(rbox(.05,.02,.012,.005),'m',0x2f6b35,x*1.02,y-.02,z*1.02,0,-a,.4)}
  /* červená kravata */M.add(loft([{z:0,w:.03,a:-.008,b:.008,r:.006},{z:.27,w:.055,a:-.008,b:.008,r:.006},{z:.335,w:.004,a:-.004,b:.004,r:.002}],1),'m',rd,0,1.57,.29,H+.06);M.add(rbox(.075,.06,.045,.02,2),'m',mix(rd,0,.15),0,1.585,.288);
  for(const s of[-1,1]){M.at(s<0?'armL':'armR',s*.37,1.57,0,'rig');sleeve(M,s,.66,wh,'m',.105,.09);fist(M,s,-.79,0xf4f3ee,1.05)}
  M.at('armL');M.add(rbox(.075,.04,.24,.015),'m',0x9a6636,0,-.83,.08);const R=rng(5);for(let i=0;i<60;i++)M.add(rbox(.007,.05,.007,.002),'m',0x2a2018,-.028+R()*.056,-.87,-.02+R()*.2);M.elbow('L',-.3,-.79,.098,'m',wh);M.elbow('R',-.3,-.79,.098,'m',wh);
  M.at('fork',0,0,0,'gripR',[PI,0,0]);const w=p=>mix(0xd6d2c4,0xf4f2ea,.5+.5*Math.sin(p.y*22+p.x*80));M.add(tube([[0,.7,0,.026],[.01,0,.01,.027],[-.008,-.8,0,.027],[0,-1.62,0,.028]],18,8),'m',w);M.add(bar([0,-.2,0],[0,-.2,.17],.036),'m',w);M.add(cyl(.02,.02,.1,8),'m',w,0,-.2,.17);M.add(rbox(.07,.1,.09,.02),'m',mix(0xd6d2c4,0,.25),0,-1.58,.01)});
  /* čepel s nápisem (textura) */const S=new THREE.Shape();S.moveTo(0,-.065);S.lineTo(.62,-.055);S.quadraticCurveTo(.9,-.02,1.0,.1);S.quadraticCurveTo(.8,.075,.6,.075);S.lineTo(0,.07);const g=new THREE.ExtrudeGeometry(S,{depth:.018,bevelEnabled:false});g.translate(0,0,-.009);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/.95,(p.getY(i)+.065)/.135);
  if(!BLD)BLD=new THREE.MeshStandardMaterial({map:tex,roughness:.85});const bl=new THREE.Mesh(g,BLD),bg=new THREE.Group();bl.castShadow=true;bg.position.set(0,-1.56,0);bg.rotation.y=-H;bg.rotation.x=0;bl.rotation.z=0;bl.rotation.x=PI;bg.add(bl);m.j.fork.add(bg);
  return base(m,{fork:m.j.fork,rig:m.j.rig,bells:[],bR:1.25,bL:.6,slide:.38})};let BLD=null;

/* MIKULÁŠ: bílá alba, zlatý ornát s červeným lemem a křížem, zlatá mitra, světle hnědé vlasy, dlouhé bílé vousy, košík, berla se spirálou */
X.mikulas=()=>{const m=G.model('mikulas',M=>{const wh=0xf0efe9,gd=0xeab63c,rd=0xb8121f,gl=(p,k)=>mix(gd,0xb27d1c,.5+.5*Math.sin(p.y*46)*Math.sin(Math.atan2(p.x,p.z)*22));M.at('rig',0,0,0,'root');
  for(const[n,x]of[['legL',-.14],['legR',.14]]){M.at(n,x,.72,0,'rig');leg(M,n,x,.72,wh,'m',.11,.1,0x201812,{shaft:.12})}M.at('rig');
  M.add(folds([[.45,.07],[.435,.2],[.4,.55],[.37,.9],[.34,1.3],[.33,1.52],[.22,1.68],[.12,1.76]],52,12,.055),'d',p=>mix(0xc4c3bd,wh,ss(.02,.5,p.y)));M.add(T(folds([[.452,.09],[.446,.15]],52,12,.055),0,0,0,1.008,1,1.008),'d',gd);
  /* ornát: přední a zadní díl s výšivkou, lem, kříž s kameny */
  const PR=[[.5,.5],[.485,.62],[.46,.82],[.43,1.1],[.405,1.35],[.385,1.5],[.33,1.62],[.22,1.72],[.13,1.76]];
  for(const a0 of[-1.12,PI-1.12]){const g=lath(PR,26,a0,2.24);const f=v=>{const a=Math.atan2(v.x,v.z),t=ss(1.5,.5,v.y),k=1+.03*t*Math.sin(a*10+1);v.x*=k;v.z*=k*.96};M.add(bend(g,f),'k',p=>{const a=Math.atan2(p.x,p.z),d=Math.abs(Math.atan2(Math.sin(a-a0-1.12),Math.cos(a-a0-1.12)));return p.y<.585||d>1.0?K(rd):gl(p)});
    M.add(bend(lath([[.512,.485],[.51,.52]],26,a0,2.24),f),'k',0xffd768);const F=a0<0?1:-1;
    {const RA=y=>{for(let i=1;i<PR.length;i++)if(y<=PR[i][1]){const[a,p]=PR[i-1],[b,q]=PR[i];return a+(b-a)*(y-p)/(q-p)}return .13},pt=(y0,y1,w)=>{const L=[];for(let i=0;i<=10;i++){const y=y0+(y1-y0)*i/10;L.push([RA(y)+.012,y])}const g=lath(L,12,-w+(F>0?0:PI),w*2);g.scale(1,1,.96);M.add(g,'l',rd)};pt(.82,1.36,.095);pt(1.165,1.25,.4)}if(F>0)for(const[x,y]of[[0,1.207],[-.13,1.207],[.13,1.207],[0,1.05],[0,.9]])M.add(sph(.019,8,6),'c',0xf0cf62,x,y,Math.sqrt(Math.pow(.433+(1.207-y)*.098,2)-x*x)*.96,0,0,0,1,1,.6)}
  M.add(tor(.2,.03,6,22),'s',rd,0,1.685,0,H,0,0,1.15,1.05,1);
  /* hlava */M.add(sph(.158,18,14),'m',SK,0,1.9,.0,0,0,0,.95,1.12,.98);face(M,1.915,.152,SK,{brow:0xf3f0e8,iris:0x35608f,mouth:false,cheek:true,bt:-.1});
  const hr=lath([[.17,2.04],[.192,1.96],[.206,1.85],[.205,1.75],[.19,1.67],[.16,1.62]],20,.95,PI*2-1.9);hr.translate(0,0,-.012);M.add(hr,'d',0x7d5c38);M.fur(hr,420,.12,.022,0x70502f,0xc79e6c,{seed:53,up:.22});
  /* vousy: od nosu přes ornát k horní části kříže */const b0=0xd9d6cc,b1=0xffffff,bA=T(sph(.15,14,10),0,1.76,.085,1.1,1.0,.72),bB=T(sph(.17,14,10),0,1.6,.2,1.05,1.25,.62,-.3);M.add(bA,'m',b0);M.add(bB,'m',b0);const f=v=>v.z<-.02||(v.y>1.84&&Math.abs(v.x)<.1);
  M.fur(bA,420,.15,.026,b0,b1,{seed:51,up:.28,skip:f});M.fur(bB,620,.2,.028,b0,b1,{seed:55,up:.2,skip:v=>v.z<.12});for(const s of[-1,1]){const mu=tube([[0,1.835,.17,.03],[s*.06,1.822,.165,.034],[s*.12,1.785,.13,.018],[s*.15,1.74,.1,.004]],10,8);M.add(mu,'m',0xe8e5dc);M.fur(mu,80,.07,.016,b0,b1,{seed:57+s,up:.2,dir:[s*.8,-.7,0]})}M.add(sph(.03,8,5),'m',0xb2564c,0,1.8,.165,0,0,0,1.15,.45,.5);
  /* mitra: dva cípy, lem s kameny, kříž, stuhy vzadu */const sh=new THREE.Shape();sh.moveTo(-.165,0);sh.lineTo(.165,0);sh.lineTo(.182,.22);sh.quadraticCurveTo(.13,.4,0,.54);sh.quadraticCurveTo(-.13,.4,-.182,.22);sh.lineTo(-.165,0);
  for(const F of[1,-1]){const g=new THREE.ExtrudeGeometry(sh,{depth:.02,steps:1,curveSegments:14,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2});const q=bend(g,v=>{const c=.158*Math.cos(Math.min(1,Math.abs(v.x)/.19)*1.35)*(1-ss(.1,.56,v.y)*.5);v.z=F*(c+v.z)});M.add(q,'k',p=>gl(p),0,2.0,-.01);
    const e=(a,b,w)=>M.add(bar(a,b,w,w*.7),'s',rd);const zf=(x,y)=>F*(.158*Math.cos(Math.min(1,Math.abs(x)/.19)*1.35)*(1-ss(.1,.56,y)*.5)+.034)-.01;const pt=(x,y)=>[x,2+y,zf(x,y)];e(pt(0,.06),pt(0,.42),.032);e(pt(-.075,.27),pt(0,.27),.03);e(pt(0,.27),pt(.075,.27),.03);for(let i=0;i<6;i++){const E=t=>{const s=t<.42?[.175+.012*t/.42,.02+t/.42*.2]:[.187*Math.cos((t-.42)/.58*H),.22+.3*Math.sin((t-.42)/.58*H)];return s};for(const s of[-1,1]){const a=E(i/6),b=E((i+1)/6);e(pt(s*a[0]*.93,a[1]),pt(s*b[0]*.93,b[1]*.985),.02)}}
    M.add(sph(.02,8,6),'c',0xf0cf62,0,2.27,zf(0,.27)+F*.014)}
  M.add(cyl(.183,.178,.07,24,true),'d',rd,0,2.035,-.005);for(let i=0;i<14;i++){const a=i/14*PI*2;M.add(sph(.014,7,5),'c',i%2?0xf0cf62:0x5fa8d8,Math.sin(a)*.186,2.035,Math.cos(a)*.186-.005)}for(const s of[-1,1])M.add(rbox(.06,.44,.012,.005),'o',gd,s*.06,1.84,-.232,.06);
  for(const s of[-1,1]){M.at(s<0?'armL':'armR',s*.39,1.57,0,'rig');const g=tube([[-s*.05,.035,0,.09],[s*.015,-.03,0,.115],[s*.035,-.2,-.02,.115],[s*.02,-.42,-.02,.12],[0,-.6,0,.145]],12,14);M.add(g,'d',wh);M.add(tor(.142,.018,6,18),'o',gd,0,-.6,0,H);M.add(cyl(.07,.07,.12,10),'m',0xe0dfd8,0,-.64,0);fist(M,s,-.79,0xfbfbf8,1.1);M.elbow(s<0?'L':'R',-.3,-.79,.112,'d',wh)}
  /* proutěný košík s jablky a dárky */M.at('gripL');const M0=M;M={add:(g,a,b,x,y,z,...r)=>(M0.add(g,a,b,x||0,(y||0)+.79-.02,(z||0)-.05,...r),M)};const bk=lath([[.0,0],[.13,.0],[.15,.05],[.165,.1],[.18,.16]],20);bk.rotateY(H);bk.translate(0,-1.0,.05);M.add(bk,'d',p=>mix(0x6e4722,0xb98548,.5+.5*Math.sin(Math.atan2(p.x,p.z-.05)*18)*Math.sin(p.y*130)));for(let i=0;i<3;i++)M.add(tor(.155+i*.012,.011,5,20),'m',i%2?0x8a5c2e:0xb98548,0,-.95+i*.05,.05,H);M.add(tor(.165,.013,6,18,PI),'m',0x9a6a36,0,-.845,.05,0,H,0,1,.47,1);M.add(bar([-.05,-.79+.02,.05],[.05,-.79+.02,.05],.03),'m',0x9a6a36,0,0,0);
  for(const[x,z,c]of[[-.07,.02,0xc8202a],[.05,-.03,0xd9a31a],[.02,.12,0xc8202a],[.1,.09,0x7fa82f],[-.07,.12,0xb97a3c]])M.add(sph(.052,10,8),'s',c,x,-.84,z);M.add(rbox(.1,.1,.1,.012),'m',0x2c5fa8,-.01,-.82,.05,.3,.5);M.add(rbox(.104,.104,.02,.006),'m',0xf0cf62,-.01,-.82,.05,.3,.5);
  /* berla */M=M0;M.at('fork',0,0,0,'gripR',[PI,0,0]);M.add(cyl(.019,.022,2.15,10),'c',0xc9a85a,0,-.33,0);for(const y of[-1.3,-1.05,.55])M.add(sph(.036,12,8),'c',0xf0cf62,0,y,0,0,0,0,1,.75,1);const S=[];for(let i=0;i<=30;i++){const a=i/30*PI*3.1,r=.155*(1-i/40);S.push([0,-1.56-Math.sin(a)*r-.0,-.0+Math.cos(a)*r-.155*0,.021*(1-i/60)])}const g=tube(S,70,8);g.translate(0,0,-.155);M.add(tube([[0,-1.38,0,.022],[0,-1.47,0,.021],[0,-1.56,0,.021]],6,8),'c',gd);M.add(g,'c',gd);M.add(sph(.035,10,8),'c',0xf0cf62,0,-1.56,-.155)});
  return base(m,{fork:m.j.fork,rig:m.j.rig,bells:[],bR:1.3,bL:1.15,slide:.34,fem:2.6})};

/* NAPALOVAČ: kluk v prošívané bundě, čepice s bambulí, šála, rukavice */
X.kid=i=>{const n=JACKETS.length,JC=k=>mix(JACKETS[(i+k)%n],0x33302c,.16),m=G.model('kid:'+(i%60),M=>{const jc=JC(0),R=rng(i+3),sk=[0xf0c4a0,0xe9b790,0xf3cdb0][i%3],pc=PANTS[i%PANTS.length],bt=BOOTS[i%BOOTS.length],hc=JC(3),h2=JC(6),gv=JC(5),sc=JC(2),hr=[0x4a2f1b,0x8a5f33,0x2a1d14,0xc49a57][i%4];
  leg(M,'legL',-.105,.7,pc,'m',.098,.082,bt,{shaft:.17});leg(M,'legR',.105,.7,pc,'m',.098,.082,bt,{shaft:.17});M.at('root');
  /* bunda se švy: vypouklé pruhy */const P=[[.2,.69],[.235,.7]];for(let k=0;k<5;k++){const y=.72+k*.115,w=[.262,.27,.268,.262,.24][k];P.push([w-.022,y],[w,y+.03],[w+.002,y+.075],[w-.02,y+.108])}P.push([.18,1.33],[.12,1.38],[.0,1.39]);M.add(lath(P,24),'s',p=>mix(jc,0,ss(.03,0,Math.abs(((p.y-.72+.0575)%.115)-.0575))*.3),0,0,0,0,0,0,1,1,.74);
  M.add(rbox(.026,.6,.02,.007),'m',0x1b1b1d,0,1.02,.198);for(const s of[-1,1]){M.add(rbox(.12,.02,.02,.007),'m',mix(jc,0,.45),s*.135,.88,.18,0,s*.35,s*.35)}M.add(tor(.13,.045,7,18),'s',mix(jc,0,.12),0,1.355,-.02,H,0,0,1,.95,1);
  /* šála */M.add(tor(.128,.045,7,18),'m',sc,0,1.36,.01,H+.1,0,0,1,1,1);const st=p=>((p.y*22)%2+2)%2<1?K(sc):mix(sc,0xffffff,.45);M.add(rbox(.095,.34,.035,.014,1),'m',st,.085,1.19,.2,-.05,0,.12);M.add(rbox(.09,.2,.035,.014,1),'m',st,-.01,1.25,.2,-.05,0,-.2);
  /* hlava */M.tr=.7;M.hl=1.4;M.at('hlava');M.add(sph(.185,20,16),'m',sk,0,1.55,0,0,0,0,.96,1.06,.98);face(M,1.54,.183,sk,{brow:hr,cheek:true,smile:true,iris:[0x3a6a9a,0x5a3d22,0x3f7a4a][i%3]});
  M.fur(T(sph(.186,14,10),0,1.56,-.005),110,.075,.03,mix(hr,0,.2),hr,{seed:i+5,up:.2,skip:v=>v.y>1.68||v.y<1.5||v.z>.12});
  const kn=p=>mix(hc,0xffffff,Math.max(0,Math.sin(Math.atan2(p.x,p.z)*22))*.16);M.add(dome(.198,20,8),'m',kn,0,1.6,-.012,-.12,0,0,1,1.12,1);M.add(tor(.19,.036,8,24),'m',p=>mix(h2,0xffffff,Math.max(0,Math.sin(Math.atan2(p.x,p.z)*24))*.2),0,1.605,-.012,H-.12,0,0,1,1,1.3);M.fur(sph(.052,8,6).clone().translate(0,1.86,-.045),110,.05,.02,mix(h2,0,.1),0xffffff,{seed:3,up:.9,dir:[0,.2,0]});M.add(sph(.05,8,6),'m',h2,0,1.86,-.045);M.at('root');
  for(const s of[-1,1]){M.at(s<0?'armL':'armR',s*.275,1.29,0);const g=sleeve(M,s,.52,p=>mix(jc,0,ss(.022,0,Math.abs(((-p.y+.05)%.13)-.065)-.043)*.0),'s',.092,.075);for(const y of[-.1,-.22,-.34,-.45])M.add(tor(.082,.012,5,14),'s',mix(jc,0,.3),s*.03*(1-Math.abs(y+.2)*2),y,-.02,H);M.add(tor(.072,.02,6,14),'m',h2,0,-.515,0,H);M.add(sph(.07,12,9),'m',gv,0,-.6,.0,0,0,0,.85,1.15,.7);M.add(rbox(.035,.075,.04,.017),'m',gv,-s*.05,-.575,.03,.4);M.elbow(s<0?'L':'R',-.24,-.6,.086,'s',jc)}});
  return base(m,{bL:.6,bR:.6})};

/* OBYVATEL DOMU: m muž, z žena, h holka, k kluk */
X.person=(kind,H5,c)=>{const child=kind==='h'||kind==='k',fem=kind==='z'||kind==='h',m=G.model(['os',kind,c.top,c.pants,c.hair,c.cap,c.leto||'',c.hasic||''].join(),M=>{const sk=0xecc09c,tp=c.top,hr=c.hair,bt=fem?0x4a2f24:0x2a2320,wo=p=>mix(tp,0xffffff,.05+.05*Math.sin(p.y*90)*Math.sin(p.x*80));
  leg(M,'legL',-.1,.82,c.pants,'m',fem?.085:.1,fem?.07:.085,bt,{shaft:fem?.28:.14});leg(M,'legR',.1,.82,c.pants,'m',fem?.085:.1,fem?.07:.085,bt,{shaft:fem?.28:.14});M.at('root');
  if(fem){M.add(folds([[.37,.46],[.355,.56],[.3,.78],[.235,1.0],[.205,1.12],[.225,1.26],[.24,1.38],[.2,1.5],[.1,1.58],[.0,1.6]],32,9,.05),'d',wo,0,0,0,0,0,0,1,1,.78);M.add(tor(.212,.02,5,20),'s',mix(tp,0,.5),0,1.1,0,H,0,0,1,.8,1.3)}
  else M.add(lath([[.26,.72],[.275,.74],[.27,.95],[.262,1.12],[.275,1.3],[.27,1.42],[.2,1.52],[.1,1.59],[.0,1.6]],24),'m',wo,0,0,0,0,0,0,1,1,.72);
  if(!fem||kind==='z'){M.add(rbox(.02,.66,.02,.006),'m',mix(tp,0,.45),0,1.1,fem?.185:.198);for(let i=0;i<4;i++)M.add(cyl(.014,.014,.012,8),'s',0x1c1712,.03,.92+i*.15,fem?.2:.205,Math.PI/2)}for(const s of[-1,1]){if(!fem)M.add(rbox(.12,.025,.02,.008),'m',mix(tp,0,.35),s*.14,.93,.175,0,s*.4);M.add(rbox(.07,.2,.03,.012),'m',mix(tp,0,.25),s*.055,1.47,.135,-.3,0,s*.35)}
  if(!c.leto){M.add(tor(.09,.04,7,16),'m',c.cap,0,1.585,.005,H);M.add(rbox(.08,.24,.03,.012),'m',c.cap,.05,1.46,.165,-.15,0,.12)}else M.add(cyl(.055,.075,.14,12),'m',sk,0,1.6,0);
  M.tr=.82;M.at('hlava');M.hl=1.6;M.add(sph(.158,20,16),'m',sk,0,1.77,0,0,0,0,.93,1.13,.98);face(M,1.775,.155,sk,{brow:hr,cheek:fem||child,smile:true,lip:fem?0xb8433f:0x9c5046,iris:0x4a5a3a});
  if(fem){const g=lath([[.03,1.955],[.11,1.93],[.165,1.86],[.178,1.76],[.18,1.66],[.165,1.56],[.13,1.52]],22,.95,PI*2-1.9);g.translate(0,0,-.012);M.add(g,'d',mix(hr,0,.25));M.fur(g,320,.13,.026,mix(hr,0,.25),mix(hr,0xffffff,.16),{seed:7,up:.16});M.add(dome(.17,18,6,1.15),'m',mix(hr,0,.12),0,1.785,-.006,-.12,0,0,1,1.1,1);if(kind==='h')for(const s of[-1,1]){M.add(tube([[s*.15,1.72,.0,.03],[s*.2,1.64,.02,.036],[s*.2,1.5,.05,.02]],8,8),'m',mix(hr,0,.1));M.add(sph(.03,8,6),'m',0xd23a55,s*.165,1.715,.01)}}
  else{if(kind!=='k'||c.leto){M.add(dome(.166,18,7,1.35),'m',mix(hr,0,.15),0,1.785,-.012,-.28,0,0,1,1.1,1);M.fur(T(dome(.166,18,7,1.35),0,1.785,-.012,1,1.1,1,-.28),240,.05,.022,mix(hr,0,.2),mix(hr,0xffffff,.12),{seed:8,up:.25,dir:[0,-.6,.5]});if(H5%2)M.fur(T(sph(.1,12,8),0,1.7,.085,1.15,.7,.75),180,.045,.016,mix(hr,0,.2),hr,{seed:4,up:.4,skip:v=>v.z<.05||(v.y>1.71&&Math.abs(v.x)<.05)})}
    else{M.fur(T(sph(.162,14,10),0,1.78,-.008),90,.06,.026,mix(hr,0,.2),hr,{seed:6,up:.2,skip:v=>v.y>1.86||v.y<1.72||v.z>.1});M.add(dome(.172,20,8),'m',p=>mix(c.cap,0xffffff,Math.max(0,Math.sin(Math.atan2(p.x,p.z)*22))*.18),0,1.815,-.01,-.12,0,0,1,1.1,1);M.add(tor(.165,.028,7,22),'m',mix(c.cap,0xffffff,.25),0,1.82,-.01,H-.12);M.add(sph(.045,9,7),'m',0xf4f4f4,0,2.02,-.03)}}
  M.at('root');if(c.hasic){/* zásahový oblek s reflexními pruhy a přilba se štítkem */for(const y of[.98,1.27])M.add(lath([[.268,y],[.283,y+.005],[.283,y+.055],[.268,y+.06]],24),'m',0xf2e93a,0,0,0,0,0,0,1,1,.735);M.at('hlava');M.add(dome(.192,22,9,1.5),'s',c.cap,0,1.8,-.012,-.1,0,0,1,1.05,1.1);M.add(cyl(.218,.232,.024,26),'s',mix(c.cap,0,.12),0,1.815,-.01,-.1,0,0,1,1,1.2);M.add(rbox(.035,.05,.34,.015),'s',mix(c.cap,0xffffff,.2),0,2.0,-.03,-.1);M.add(rbox(.085,.1,.02,.012),'s',0xf2c21a,0,1.9,.185,-.28);for(const s of[-1,1]){M.at(s<0?'legL':'legR');M.add(tor(.098,.016,5,14),'m',0xf2e93a,0,-.5,0,H,0,0,1,1,2)}M.at('root')}
  for(const s of[-1,1]){M.at(s<0?'armL':'armR',s*(fem?.25:.29),1.45,0);sleeve(M,s,.56,wo,'m',fem?.075:.09,fem?.06:.072);M.add(tor(fem?.058:.07,.014,5,12),'m',mix(tp,0,.3),0,-.555,0,H);hand(M,s,-.63,sk,.9);if(c.hasic)M.add(tor(.083,.016,5,14),'m',0xf2e93a,0,-.4,0,H,0,0,1,1,2);M.elbow(s<0?'L':'R',-.27,-.63,fem?.068:.082,'m',c.leto?mix(tp,sk,.0):tp);if(c.leto){const f=M.c,b=M.J.find(q=>q.n===(s<0?'foreL':'foreR')).b.m,S=mix(sk,0,.02);for(let i=0;i<b.c.length;i+=3)if(b.p[i+1]<-.03){b.c[i]=S.r;b.c[i+1]=S.g;b.c[i+2]=S.b}}}});
  return base(m,{bL:.42,bR:.42,fem:fem?1:0})};

/* POPELNICE: plastová 120 l (dole užší, víko, madlo, kolečka) */
X.bin=c=>{const m=G.model('bin:'+c,M=>{M.at('inner',0,0,0,'root');const lt=mix(c,0xffffff,.07),dk=0x0e0e10;M.add(loft([{z:0,w:.19,a:-.2,b:.2,r:.045},{z:.03,w:.21,a:-.235,b:.225,r:.05},{z:.84,w:.24,a:-.28,b:.27,r:.05},{z:.88,w:.26,a:-.3,b:.29,r:.05},{z:.915,w:.26,a:-.3,b:.29,r:.05}],3),'s',c,0,.04,0,-H,0,0,1,-1,1);
  M.add(loft([{z:0,w:.272,a:-.33,b:.33,r:.06},{z:.035,w:.272,a:-.33,b:.33,r:.06},{z:.065,w:.235,a:-.29,b:.29,r:.06},{z:.075,w:.17,a:-.21,b:.21,r:.06}],3),'s',lt,0,.955,.015,-H,0,0,1,-1,1);
  for(const x of[-.13,0,.13])M.add(rbox(.02,.5,.016,.006),'s',lt,x,.5,.262,.07);M.add(rbox(.3,.05,.05,.02),'s',lt,0,.93,.34);M.add(cyl(.018,.018,.42,8),'m',dk,0,.97,-.35,0,0,H);for(const s of[-1,1]){M.add(rbox(.035,.07,.1,.012),'s',c,s*.19,.95,-.32);const w=lath([[.03,-.03],[.09,-.03],[.1,-.018],[.1,.018],[.09,.03],[.03,.03]],16);w.rotateZ(H);M.add(w,'m',dk,s*.215,.1,-.255);M.add(cyl(.05,.05,.05,12),'m',0x55585e,s*.215,.1,-.255,0,0,H)}M.add(cyl(.013,.013,.44,6),'c',0x777b82,0,.1,-.255,0,0,H);if(!G.leto)M.add(lump(rbox(.44,.05,.5,.024,2),.015,3),'r',0xeef3fa,0,1.045,.01)});
  m.g.userData.inner=m.j.inner;return m.g};

/* ===================== OSOBNÍ AUTA: 5 typů, vlastní tvary bez značek (malý hatchback, liftback, velké kombi, SUV, dodávka) ===================== */
/* karoserie = vodorovný obrys (u: 0 střed předku → 1–2 přední roh → 2–3 bok → 3–4 zadní roh → 5 střed zádě) × výška f 0–1; podběhy jsou opravdu vykrojené */
/* zf/zr předek/záď, W půl šířky, yb spodek, hF/hC/hR výška kapoty/okenní linky/zádi, zc pata čelního skla, wz nápravy, r kolo, R podběh, ws/wt čelní sklo dole/nahoře, rs/rt zadní sklo dole/nahoře, wr půl šířky střechy, yr střecha, B/C sloupky, dp konec bočních oken, d0 hrana předních dveří, hl/tl světla, sp paprsky, gr maska */
const CT={
  hatch:{zf:2.0,zr:-1.99,W:.87,yb:.2,hF:.72,hC:.93,hR:.99,zc:1.02,wz:[1.27,-1.24],r:.318,R:.366,ws:1.1,wt:.3,rs:-1.9,rt:-1.6,wr:.6,yr:1.46,B:-.03,C:-.95,dp:2.86,d0:.84,hl:[.66,1.78,.66,.86],tl:[3.3,4.2,.6,.9],sp:5,spoil:1,tw:1},
  starsi:{zf:1.93,zr:-1.92,W:.81,yb:.23,hF:.74,hC:.88,hR:.93,zc:.98,wz:[1.2,-1.24],r:.285,R:.335,ws:1.02,wt:.34,rs:-1.84,rt:-1.44,wr:.58,yr:1.4,B:-.02,C:-.9,dp:2.86,d0:.82,hl:[.62,1.32,.7,.88],tl:[3.7,4.42,.66,.86],sp:7,old:1},
  lift:{zf:2.36,zr:-2.34,W:.91,yb:.18,hF:.71,hC:.91,hR:1.0,zc:1.2,wz:[1.45,-1.3],r:.336,R:.386,ws:1.27,wt:.36,rs:-2.12,rt:-1.12,wr:.61,yr:1.455,B:-.03,C:-.98,dp:2.86,d0:.99,hl:[.62,1.82,.68,.86],tl:[3.32,4.42,.7,.9],sp:5,tw:1},
  sedan:{zf:2.3,zr:-2.3,W:.875,yb:.19,hF:.72,hC:.91,hR:.99,zc:1.12,wz:[1.4,-1.28],r:.318,R:.366,ws:1.18,wt:.36,rs:-1.72,rt:-1.02,wr:.6,yr:1.43,B:-.05,C:-.95,dp:2.88,d0:.93,hl:[.6,1.62,.67,.86],tl:[3.35,4.45,.7,.9],sp:7},
  kombi:{zf:2.36,zr:-2.36,W:.91,yb:.18,hF:.71,hC:.91,hR:.99,zc:1.2,wz:[1.45,-1.3],r:.336,R:.386,ws:1.27,wt:.36,rs:-2.26,rt:-1.98,wr:.61,yr:1.47,B:-.03,C:-.98,dp:2.94,d0:.99,hl:[.62,1.82,.68,.86],tl:[3.3,4.35,.66,.9],sp:5,rail:1,spoil:1,tw:1},
  suv:{zf:2.2,zr:-2.2,W:.93,yb:.27,hF:.92,hC:1.1,hR:1.17,zc:1.12,wz:[1.36,-1.32],r:.362,R:.425,ws:1.18,wt:.36,rs:-2.08,rt:-1.76,wr:.64,yr:1.67,B:-.02,C:-.98,dp:2.88,d0:.92,hl:[.62,1.78,.7,.86],tl:[3.25,4.3,.66,.86],sp:5,clad:1,rail:1,spoil:1,tw:1},
  mpv:{zf:2.18,zr:-2.2,W:.9,yb:.21,hF:.84,hC:1.02,hR:1.08,zc:1.32,wz:[1.4,-1.32],r:.325,R:.376,ws:1.42,wt:.52,rs:-2.14,rt:-2.0,wr:.7,yr:1.8,B:.1,C:-.98,dp:2.93,d0:1.1,hl:[.6,1.62,.66,.88],tl:[3.4,4.1,.56,.98],sp:7,rail:1},
  van:{zf:2.42,zr:-2.42,W:.95,yb:.22,hF:.88,hC:1.1,hR:1.16,zc:1.6,wz:[1.55,-1.42],r:.335,R:.395,ws:1.7,wt:.9,rs:-2.39,rt:-2.34,wr:.82,yr:1.96,B:.42,C:-9,dp:2.38,d0:1.32,hl:[.62,1.62,.64,.88],tl:[3.4,4.05,.45,.98],sp:7,van:1}};
const FF=[0,.05,.12,.25,.4,.55,.66,.72,.8,.9,.96,1],FI=[.07,.03,.012,.004,0,0,0,.007,.018,.036,.058,.12];
/* boky: práh ven, dveře mírně dovnitř, ostrá linka pod okny */
const FB=[0,.05,.12,.22,.34,.5,.62,.69,.73,.8,.9,.96,1],FJ=[.05,.012,.0,.008,.02,.021,.009,-.004,.006,.016,.03,.05,.1];
const lerpT=(X0,Y,x)=>{for(let i=1;i<X0.length;i++)if(x<=X0[i])return Y[i-1]+(Y[i]-Y[i-1])*(x-X0[i-1])/(X0[i]-X0[i-1]);return Y[Y.length-1]};
function plan(q,u){const zs=q.zf-q.bf-q.kf,ze=q.zr+q.br+q.kr,t=u-Math.min(4,Math.floor(u)),i=Math.min(4,Math.floor(u)),W=q.W,rx=q.rx;
  if(i===0)return[(W-rx)*t,q.zf-q.bf*t*t];if(i===1)return[W-rx+rx*Math.sin(t*H),zs+q.kf*Math.cos(t*H)];if(i===2)return[W+q.ba*(1-(2*t-1)*(2*t-1)),zs+(ze-zs)*t];if(i===3)return[W-rx+rx*Math.cos(t*H),ze-q.kr*Math.sin(t*H)];return[(W-rx)*(1-t),q.zr+q.br*(1-t)*(1-t)]}
function planN(q,u){const a=plan(q,Math.max(0,u-.004)),b=plan(q,Math.min(5,u+.004)),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l]}
/* síť z funkce fn(u,f), obě strany auta najednou, hladké normály */
function grid(fn,U,F,one){const P=[],I=[],m=F.length,add=s=>{const o=P.length/3;for(const u of U)for(const f of F){const p=fn(u,f);P.push(p[0]*s,p[1],p[2])}for(let i=0;i<U.length-1;i++)for(let j=0;j<m-1;j++){const a=o+i*m+j,b=a+m,c=b+1,d=a+1;s>0?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)}};add(1);if(!one)add(-1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return weld(g)}
const span=(a,b,n)=>{const r=[];for(let i=0;i<=n;i++)r.push(a+(b-a)*i/n);return r};
function join(gs){const P=[],I=[];for(const g of gs){const o=P.length/3;for(const v of g.attributes.position.array)P.push(v);for(const v of g.index.array)I.push(v+o)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return weld(g)}
X.CARS=Object.keys(CT);
/* české registrační značky (vymyšlená čísla): 32 v jedné textuře */
const SPZ_N=32,SPZ_P={},SPZ_G=[];let SPZ_M=null;
function spzTex(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),R=rng(77),L='ABCEHJKLMPSTUZ';x.textBaseline='middle';for(let i=0;i<SPZ_N;i++){const X=(i%4)*256,Y=Math.floor(i/4)*64;x.fillStyle='#f6f6f2';x.fillRect(X,Y,256,64);x.fillStyle='#1c4aa8';x.fillRect(X,Y,25,64);x.fillStyle='#ffd83a';for(let k=0;k<12;k++)x.fillRect(X+12+Math.cos(k*.5236)*7-1,Y+19+Math.sin(k*.5236)*7-1,2.4,2.4);x.fillStyle='#fff';x.font='bold 13px Arial';x.textAlign='center';x.fillText('CZ',X+12.5,Y+48);
    const o=R()<.72?'Z':L[Math.floor(R()*L.length)],n=1+Math.floor(R()*8),q=''+(1+Math.floor(R()*9)),z=(''+Math.floor(1000+R()*8999));x.fillStyle='#16181b';x.font='bold 47px "Arial Narrow",Arial,sans-serif';x.textAlign='left';x.save();x.translate(X+33,Y+35);x.scale(.86,1);x.fillText(n+o+q,0,0);x.fillText(z,132,0);x.restore();x.fillStyle='#d8342a';x.beginPath();x.arc(X+133,Y+20,6.5,0,7);x.fill();x.fillStyle='#2f8a4a';x.beginPath();x.arc(X+133,Y+44,6.5,0,7);x.fill();x.strokeStyle='#33363a';x.lineWidth=2;x.strokeRect(X+1,Y+1,254,62)}
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return new THREE.MeshLambertMaterial({map:t})}
const spzGeo=k=>{const g=new THREE.PlaneGeometry(.505,.105),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,((k%4)+u.getX(i))/4,1-(Math.floor(k/4)+1-u.getY(i))/8);return g};
X.spz=k=>{SPZ_M=SPZ_M||spzTex();return new THREE.Mesh(SPZ_G[k]||(SPZ_G[k]=spzGeo(k)),SPZ_M)};X.svetla=(...a)=>lights(...a);
X.car=(c,parked,typ)=>{const p=CT[typ]||CT.kombi;typ=CT[typ]?typ:'kombi';const m=G.model('car:'+typ+':'+c+':'+(parked?1:0),M=>{const P=K(c),ln=mix(c,0x000000,.72),dk=0x101114,gl=0x1b2732,hq=G.q===2;
  const Q={zf:p.zf,zr:p.zr,W:p.W,rx:p.van?.16:.24,kf:p.van?.24:.34,kr:p.van?.08:.2,bf:p.van?.08:.12,br:p.van?.02:.06,ba:.012},zs=Q.zf-Q.bf-Q.kf,ze=Q.zr+Q.br+Q.kr,uz=z=>2+(zs-z)/(zs-ze);
  const yt=z=>z>p.zc?p.hF+(p.hC-p.hF)*Math.pow((p.zf-z)/(p.zf-p.zc),.62):p.hC+(p.hR-p.hC)*(p.zc-z)/(p.zc-p.zr),arch=z=>{for(const w of p.wz){const d=Math.abs(z-w);if(d<=p.R)return p.r+Math.sqrt(p.R*p.R-d*d)}return 0};
  const kb=u=>ss(1.9,2.12,u)*ss(3.1,2.88,u),Bd=(u,f,o)=>{const[x,z]=plan(Q,u),n=planN(Q,u),fr=u<2?1-Math.max(0,u-1)*.6:0,y0=p.yb+(u<1.6||u>3.4?.03:0),y1=yt(u<1?Q.zf-Q.bf:u>4?Q.zr+Q.br:z);let y=y0+(y1-y0)*f;if(u>2&&u<3)y=Math.max(y,arch(z));const kB=kb(u),i=(kB<1?lerpT(FF,FI,f)*(1+fr*1.1)*(1-kB):0)+(kB?lerpT(FB,FJ,f)*kB:0)-(o||0)+(fr?ss(.55,1,f)*.05*fr:0)+(u>3?ss(.6,1,f)*.03*(p.van?0:1):0);return[Math.max(0,x-n[0]*i),y,z-n[1]*i]};
  /* sloupce sítě: hrany podběhů přesně na kružnici */
  const zl=span(zs,ze,hq?16:9);for(const w of p.wz){zl.push(w+p.R+.002,w-p.R-.002);for(const t of span(-1,1,hq?14:8))zl.push(w+p.R*.9999*Math.sin(t*H))}zl.sort((a,b)=>b-a);
  const U=[...span(0,1,6),...span(1.14,1.86,hq?6:3),...zl.map(uz),...span(3.14,3.86,hq?6:3),...span(4,5,4)],FW=hq?[0,.03,.06,.12,.2,.3,.42,.54,.63,.69,.715,.74,.8,.87,.93,.97,1]:FF,wall=grid((u,f)=>Bd(u,f),U,FW);
  /* horní plocha (kapota, záď) navazuje na boky */
  /* vyklenutí roste plynule od kraje, na kapotě dvě prolisované linky; předek a záď jsou zvláštní pás (řady se nesbíhají do bodu) */
  const cr=.045,KK=hq?[0,.2,.4,.52,.62,.72,.85,1]:[0,.35,.7,1],ro=(u,k)=>{const q=Bd(u,1),z=q[2];return[q[0]*k,q[1]+cr*(1-k*k)*ss(-.05,.75,Math.min(Q.zf-z,z-Q.zr+.35))+(z>p.zc-.1?.011*Math.exp(-Math.pow((k-.62)/.07,2))*ss(.1,.6,Q.zf-z):0),z]};
  const Tm=grid(ro,U.filter((u,i)=>u>=1&&u<=4&&u!==U[i-1]),KK.slice().reverse()),pas=(e,r,rv)=>grid((k,t)=>{const a=Bd(e(k),1),b=ro(r,k);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]},KK,rv?[1,.5,0]:[0,.5,1]);
  const top=join([Tm,pas(k=>k,1),pas(k=>5-k,4,1)]);M.add(join([wall,top]),'p',P);
  const pt=(a,b,f0,f1,o,mt,cl,nu,nf)=>M.add(grid((u,f)=>Bd(u,f,o),span(a,b,nu||Math.max(3,Math.ceil((b-a)*8))),span(f0,f1,nf||2)),mt,cl);
  /* podběhy, podlaha */
  M.add(rbox(p.W*2-.5,.12,p.zf-p.zr-.7,.03),'m',0x0c0d0f,0,p.yb+.1,(p.zf+p.zr)/2);for(const w of p.wz)for(const s of[-1,1]){const a=new THREE.CylinderGeometry(p.R,p.R,.34,20,1,true,0,PI);a.rotateZ(H);a.rotateX(-H);M.add(a,'d',0x08090a,s*(p.W-.2),p.r,w);M.add(new THREE.CircleGeometry(p.R,20),'d',0x08090a,s*(p.W-.36),p.r,w,0,H);
    M.add(tor(p.R+(p.clad?.018:.002),p.clad?.036:.016,6,28,PI),p.clad?'m':'p',p.clad?0x1d1f22:P,s*(p.W+(p.clad?.004:-.004)),p.r,w,0,H,0,1,1,p.clad?.6:1.1)}
  /* kabina: sklo mezi spodním a střešním obrysem */
  const gb={zf:p.ws,zr:p.rs,W:p.W-.085,rx:.2,kf:.26,kr:.14,bf:.13,br:.06,ba:.0},gt={zf:p.wt,zr:p.rt,W:p.wr,rx:.16,kf:.2,kr:.14,bf:.07,br:.05,ba:.02},yr=z=>p.yr-.045*Math.pow((z-(p.wt+p.rt)/2)/((p.wt-p.rt)/2),2)-.02;
  const Gh=(u,f,o)=>{const a=plan(gb,u),b=plan(gt,u),n=planN(gb,u),y0=yt(a[1])+.012,y1=yr(b[1]),k=(o||0)+.028*Math.sin(f*PI);return[Math.max(0,a[0]+(b[0]-a[0])*f+n[0]*k),y0+(y1-y0)*f,a[1]+(b[1]-a[1])*f+n[1]*k]};
  const UG=[...span(0,1,4),...span(1.25,1.75,2),...span(2,3,8),...span(3.25,3.75,2),...span(4,5,4)],pg=(a,b,f0,f1,o,mt,cl,nu)=>M.add(grid((u,f)=>Gh(u,f,o),span(a,b,nu||Math.max(3,Math.ceil((b-a)*6))),span(f0,f1,4)),mt,cl);
  M.add(grid((u,f)=>Gh(u,f),UG,span(0,1,5)),'g',gl);
  const zmid=(p.wt+p.rt)/2,rf=(l,s0)=>grid((u,k)=>{const q=Gh(u,1,.012),s=(1-k)*s0;return[q[0]*s,q[1]+.052*(1-s*s)+l*(1-Math.pow(s/s0,6)),zmid+(q[2]-zmid)*s]},UG,[0,.04,.12,.3,.6,1]);
  const uzg=z=>{const a=gb.zf-gb.bf-gb.kf,b=gb.zr+gb.br+gb.kr;return 2+(a-z)/(a-b)};
  M.add(rf(0,1),'p',P);pg(1.22,1.98,0,1,.007,'p',P);pg(1.98,3.06,.93,1,.007,'p',P);pg(0,1.3,.955,1,.006,'s',dk);
  if(p.van){pg(uzg(p.B)-.02,4.02,0,1,.007,'p',P,16);pg(4,5,0,.12,.007,'p',P);pg(4,5,.72,1,.007,'p',P);pg(4.0,4.3,0,1,.007,'p',P);pg(4.93,5,0,1,.008,'p',P,2)}
  else{pg(p.dp,3.98,0,1,.007,'p',P,8);pg(uzg(p.B)-.028,uzg(p.B)+.028,0,.95,.006,'s',dk,2);pg(uzg(p.C)-.022,uzg(p.C)+.022,0,.95,.006,'s',dk,2);pg(2,p.dp,0,.05,.009,'c',0x9aa1aa);pg(4,5,.93,1,.007,'p',P)}
  /* přední maska, světla, nárazník */
  const lamp=parked?0x9aa2ac:0xfffbea,tail=parked?0x7a1414:0xff3222,[h0,h1,h2,h3]=p.hl,[t0,t1,t2,t3]=p.tl,hm=(h2+h3)/2;
  /* pt s proměnnou výškou: a0,a1 spodek na začátku/konci, b0,b1 vršek */
  const pl=(a,b,a0,a1,b0,b1,o,mt,cl,nu,nf)=>M.add(grid((u,f)=>{const t=(u-a)/(b-a),lo=a0+(a1-a0)*t;return Bd(u,lo+(b0+(b1-b0)*t-lo)*f,o)},span(a,b,nu||Math.max(3,Math.ceil((b-a)*9))),span(0,1,nf||2)),mt,cl),LM=parked?'c':'e';
  if(p.old){/* starší auto: hranatá světla, černá plastová maska a nárazník */pt(0,h1,h2-.03,h3+.02,.004,'m',0x0f1012);pt(h0,h1-.03,h2,h3,.012,LM,parked?0xb9c0c8:0xf6f4e6);pt(h0,h1-.03,h3-.012,h3,.016,'c',0x8d949d);for(let i=1;i<4;i++)pt(h0+.02,h1-.05,h2+(h3-h2)*i/4,h2+(h3-h2)*i/4+.006,.016,'s',0xc9ccc8);pt(h1,h1+.34,h2,h3,.008,'s',0xd98a2a);for(let i=0;i<4;i++)pt(0,h0-.06,h2+.02+i*.045,h2+.03+i*.045,.012,'m',0x35383d);pt(0,1.98,.22,.46,.028,'m',0x222428,18);pt(0,1.95,.33,.345,.036,'m',0x3a3d42,14)}
  else{/* světlomet: tmavé pouzdro, čočka, denní svícení do L, směrovka */pl(h0,h1,h2+.05,h2-.01,h3-.015,h3+.03,.005,'g',0x161b22,12);pl(h0+.02,h1-.05,h2+.058,h2+.004,h2+.085,h2+.034,.011,LM,lamp,12,1);pl(h1-.13,h1-.045,h2+.03,h2+.01,h3-.005,h3+.012,.011,LM,lamp,3,1);
    for(const[a,w]of[[h0+.2,.2],[h0+.52,.17]])pl(a,a+w,h2+.1,h2+.085,h3-.03,h3-.02,.01,'c',0x39424e,5);for(const a of[h0+.24,h0+.55])pl(a,a+.11,h2+.115,h2+.105,h3-.05,h3-.045,.014,LM,parked?0xb9c0c8:0xffffff,3);pl(h0+.02,h1-.16,h3-.028,h3+.002,h3-.018,h3+.012,.011,'s',0xd98a2a,9,1);
    /* maska: šestiúhelník s lamelami a tenkým rámečkem */const g1=h0-.07,gb=p.clad?h2-.16:h2-.1;pl(0,g1,gb,gb+.07,h3-.005,h3-.02,.004,'m',0x08090b,8);const nl=p.van?4:5;for(let i=1;i<=nl;i++){const f=i/(nl+1);pl(0,g1*(.99-.06*Math.abs(f-.6)),gb+(h3-gb)*f,gb+.05+(h3-gb-.07)*f,gb+(h3-gb)*f+.014,gb+.064+(h3-gb-.07)*f,.011,'s',0x2d3137,8,1)}
    pl(0,g1+.02,h3-.012,h3-.028,h3+.008,h3-.006,.012,'c',0xc3c9d1,8,1);pl(0,g1+.02,gb-.012,gb+.055,gb+.004,gb+.073,.012,'c',0x9aa1aa,8,1);
    /* spodní nasávání, mlhovky, lízátko */pl(0,.98,.13,.17,gb-.1,gb-.13,.004,'m',0x0a0b0d,9);for(let i=0;i<2;i++)pl(0,.95,.2+i*.07,.21+i*.06,.21+i*.07,.22+i*.06,.01,'m',0x2c3036,8,1);pl(1.12,1.72,.2,.24,.34,.38,.004,'m',0x0f1012,6);pl(1.26,1.44,.25,.255,.32,.325,.012,LM,parked?0x9aa2ac:0xf4ead0,3,1);pt(0,1.98,0,.09,.009,'m',0x15171a,16);
    /* spára kapoty a nárazníku */pt(1.72,2.02,.62,.627,.003,'m',ln,6,1)}
  /* značka: rámeček v modelu, vlastní číslo dostane každé auto zvlášť (SPZ) */
  {const a=Bd(0,p.old?.34:.36,p.old?.034:.014),b=Bd(5,p.van?.3:p.old?.52:.55,.014);for(const[q,ry]of[[a,0],[b,PI]])M.add(rbox(.53,.12,.016,.006),'m',0x1a1c1f,0,q[1],q[2],0,ry);SPZ_P[typ]=[a[2]+.011,a[1],b[2]-.011,b[1]]}
  /* boky: spáry dveří, kliky, prolis, prahy, zrcátka */
  const vl=(z,a,b)=>pt(uz(z)-.0022,uz(z)+.0022,a,b,.002,'m',ln,1,10);vl(p.d0,.1,1);vl(p.B,.1,1);if(!p.van)vl(p.C,.38,1);else{vl(-.82,.1,1);pt(uz(-.95),uz(-2.2),.7,.715,.004,'m',ln,8)}pt(uz(p.d0),uz(p.van?-.8:p.C),.1,.108,.002,'m',ln,8);
  pt(2.02,2.98,0,p.clad?.2:.06,.008,'m',p.clad?0x1d1f22:0x191b1e,60);if(p.clad)pt(3,5,0,.22,.008,'m',0x1d1f22);
  for(const z of p.van?[p.B+.14,-.72]:[p.B+.13,p.C+.13])for(const s of[-1,1]){const a=Bd(uz(z),.8,.012);M.add(rbox(.022,.028,.17,.01),'p',mix(c,0xffffff,.08),s*a[0],a[1],a[2]);M.add(sph(.03,8,6),'m',ln,s*(a[0]-.012),a[1]-.004,a[2],0,0,0,.4,1,2)}
  for(const s of[-1,1]){const z=p.ws-.5,y=yt(z)+.1;M.add(bar([s*(p.W-.13),y-.05,z],[s*(p.W+.03),y-.01,z+.01],.05,.035),'m',dk);M.add(T(rbox(.2,.14,.13,.055,2),0,0,0),'p',P,s*(p.W+.09),y+.02,z,0,s*.12);M.add(rbox(.165,.108,.012,.02),'g',0x9fb0c2,s*(p.W+.085),y+.02,z-.064,0,s*.12);M.add(rbox(.08,.018,.03,.008),parked?'s':'s',0xe0902c,s*(p.W+.13),y+.02,z+.06)}
  /* záď: světla, víko, nárazník, výfuk */
  const TM=parked?'s':'e';
  if(p.old){pt(t0,t1,t2,t3,.008,'s',0x8a1418);pt(t0+.1,t1-.3,t2+.02,t2+.12,.013,TM,tail);pt(t1-.26,t1-.04,t2+.02,t3-.02,.013,'s',0xe4e4de);pt(t0+.1,t1-.3,t3-.08,t3-.02,.013,'s',0xc9661c);pt(3.02,5,.2,.44,.028,'m',0x222428,18);pt(3.05,5,.31,.325,.036,'m',0x3a3d42,14)}
  else if(p.van||typ==='mpv'){pt(t0,t1,t2,t3,.007,'s',0x7a1216);pt(t0+.1,t1-.08,t2+.03,t2+(t3-t2)*.42,.012,TM,tail);pt(t0+.1,t1-.08,t2+(t3-t2)*.48,t2+(t3-t2)*.7,.012,'s',0xc9661c);pt(t0+.1,t1-.08,t2+(t3-t2)*.75,t3-.03,.012,'s',0xe4e4de)}
  else{/* zadní světla: tmavě červené sklo, svítící L */pl(t0,t1,t2+.03,t2+.075,t3+.02,t3-.005,.007,'s',0x6d0f13,12);pl(t0+.08,t1-.05,t2+.055,t2+.09,t2+.1,t2+.125,.013,TM,tail,12,1);pl(t0+.08,t0+.26,t2+.055,t2+.06,t3-.0,t3-.0,.013,TM,tail,4,1);pl(t1-.36,t1-.08,t2+.14,t2+.145,t3-.04,t3-.045,.012,'s',0xdcdcd6,5,1);pl(t0+.32,t1-.42,t3-.045,t3-.045,t3-.018,t3-.022,.012,'s',0xb85a18,6,1)}
  pt(3.86,5,.42,.428,.003,'m',ln);if(p.van){pt(4.985,5,.12,1,.003,'m',ln,1,8);pt(4.75,4.9,.5,.54,.014,'m',dk)}else{pt(4.03,4.04,.42,1,.003,'m',ln,1,8);if(!p.old)pt(4.55,5,.7,.725,.013,'c',0xb4bbc4)}
  if(!p.old){pl(3.3,5,0,0,.2,.15,.009,'m',0x15171a,16);pt(3.62,4.08,.225,.255,.011,'s',0xb01c1c);M.add(rbox(.13,.05,.1,.02),'c',0x8d949d,-p.W+.42,p.yb+.045,p.zr+.05)}else M.add(cyl(.026,.026,.12,12),'c',0x6d737b,-p.W+.4,p.yb+.03,p.zr+.03,H);
  if(p.spoil)M.add(rbox(p.wr*1.75,.028,.17,.012),'p',P,0,yr(p.rt)+.035,p.rt-.03,-.1);if(p.spoil)M.add(rbox(.26,.014,.02,.006),parked?'s':'e',tail,0,yr(p.rt)+.018,p.rt-.115);{const az=p.rt+.3,ay=Gh(uzg(az),1,.012)[1]+.05;if(p.old)M.add(bar([p.wr-.1,ay-.02,p.wt-.06],[p.wr-.1,ay+.55,p.wt-.42],.008),'m',dk);else M.add(loft([{z:-.1,w:.022,a:-.01,b:.07,r:.01},{z:0,w:.02,a:-.01,b:.05,r:.01},{z:.1,w:.008,a:-.01,b:.006,r:.004}],2),'p',P,0,ay-.005,az)}
  if(p.rail)for(const s of[-1,1]){M.add(tube([[s*(p.wr-.03),yr(p.wt-.3)+.0,p.wt-.28,.014],[s*(p.wr-.02),yr(p.wt-.4)+.062,p.wt-.42,.014],[s*(p.wr-.02),yr(zmid)+.075,zmid,.014],[s*(p.wr-.02),yr(p.rt+.4)+.062,p.rt+.36,.014],[s*(p.wr-.03),yr(p.rt+.3)+.0,p.rt+.22,.014]],16,7),'c',0xaab1ba)}
  for(const x of[.1,-.46])M.add(bar([x,p.hC+.045,p.ws-.1+(x<0?-.03:.02)],[x+.48,p.hC+.07,p.ws-.13],.018),'m',dk);
  /* sníh: poprašek na jedoucím, peřina na zaparkovaném autě */
  const sn=0xeef3fa;if(!G.leto)M.add(rf(parked?.11:.022,parked?.95:.72),'r',sn);if(parked&&!G.leto)M.add(grid((u,k)=>{const q=Bd(u,1);return[q[0]*k*.93,q[1]+cr*(1-k*k)+.055*(1-Math.pow(k,6)),q[2]]},span(1.35,uz(p.zc+.12),10),[0,.4,.75,1].reverse()),'r',sn);
  ['w0','w1','w2','w3'].forEach((n,i)=>{const s=i<2?-1:1;M.at(n,s*(p.W-.105),p.r,p.wz[i%2?0:1]);wheel(M,p.r,.215,s,{sp:p.sp,rim:.68,c:p.sp===7?0xa7adb6:0xc3c9d1})})}),g=m.g;
  {const q=SPZ_P[typ],k=Math.floor(Math.random()*SPZ_N);SPZ_M=SPZ_M||spzTex();for(const[z,y,ry]of[[q[0],q[1],0],[q[2],q[3],PI]]){const e=new THREE.Mesh(SPZ_G[k]||(SPZ_G[k]=spzGeo(k)),SPZ_M);e.position.set(0,y,z);e.rotation.y=ry;g.add(e)}}
  if(!parked)lights(g,p.W*.68,p.yb+(p.hF-p.yb)*(p.hl[2]+p.hl[3])/2,p.zf-.05,p.zr+.03,1.35);g.userData.wheels=[m.j.w0,m.j.w1,m.j.w2,m.j.w3];return g};

/* ===================== AUTOBUS: starší linkový, hranatý, s vysokou podlahou (vlastní tvar, bez značky) ===================== */
X.bus=c=>{const m=G.model('bus:'+c,M=>{const dk=0x15171a,cm=0xe9e3d2,L=(w,a,b,r,mt,cl,t)=>M.add(loft([{z:-5.8,w:w-.07,a,b,r,t:(t||w)-.07},{z:-5.7,w,a,b,r,t},{z:5.5,w,a,b,r,t},{z:5.7,w:w-.03,a,b,r,t:(t||w)-.03},{z:5.8,w:w-.12,a,b,r,t:(t||w)-.12}],4),mt,cl),lt=p=>mix(0x7a5a30,0xffdc9a,ss(1.75,2.65,p.y));
  L(1.25,.42,1.72,.07,'s',c);L(1.25,1.6,3.16,.2,'s',cm,1.2);L(1.256,1.52,1.62,.02,'s',mix(c,0,.35));L(1.254,1.0,1.06,.02,'c',0xb4bac2);
  for(const s of[-1,1]){/* okna v gumě s posuvnou horní částí */for(let i=0;i<8;i++){const z=-4.95+i*1.18;if(s<0&&i===4)continue;M.add(rbox(.02,.98,1.12,.06),'m',0x0d0e10,s*1.246,2.2,z);M.add(rbox(.02,.88,1.02,.05),'e',lt,s*1.253,2.2,z);M.add(rbox(.024,.025,1.02,.006),'m',0x22252a,s*1.256,2.42,z);M.add(rbox(.024,.24,.025,.006),'m',0x22252a,s*1.256,2.53,z);
        /* sedadla a cestující */M.add(rbox(.02,.34,.4,.05),'e',0x6b3a2a,s*1.258,1.93,z-.2);if((i*3+(s>0?1:0))%5>1){M.add(sph(.115,10,8),'e',0x33241a,s*1.26,2.16,z+.12,0,0,0,.1,1.08,1);M.add(rbox(.02,.26,.4,.1),'e',0x33241a,s*1.26,1.92,z+.12)}}
    M.add(rbox(.02,.92,.95,.06),'g',0x141b25,s*1.25,2.2,4.62);for(let i=0;i<5;i++){if(s<0&&i===2)continue;const z=-1.75+i*.95;M.add(rbox(.012,.56,.86,.03),'s',mix(c,0,.16),s*1.252,.74,z);M.add(rbox(.02,.03,.12,.008),'c',0x9aa1aa,s*1.26,.96,z)}
    for(const z of[3.55,-3.35]){M.add(cyl(.6,.6,.14,28),'m',0x07080a,s*1.186,.54,z,0,0,H);M.add(tor(.61,.028,6,24,PI),'m',0x1c1e22,s*1.252,.54,z,0,H,0)}
    M.add(rbox(.1,.5,.24,.05),'m',dk,s*1.45,2.42,5.95);M.add(tube([[s*1.15,3.0,5.7,.022],[s*1.4,2.95,5.95,.022],[s*1.45,2.65,5.95,.02]],8,7),'m',dk);M.add(rbox(.02,.07,.07,.02),'e',0xffa43c,s*1.262,1.3,1.9);M.add(rbox(.02,.07,.07,.02),'e',0xffa43c,s*1.262,1.3,-5.2);
    M.add(rbox(.55,.2,.07,.03,2),'g',0x20262e,s*.86,.86,5.78);M.add(cyl(.078,.078,.04,18),'e',0xfffbe8,s*.98,.86,5.812,H);M.add(cyl(.078,.078,.04,18),'e',0xfffbe8,s*.76,.86,5.812,H);M.add(rbox(.1,.14,.06,.02),'s',0xe0902c,s*1.13,.86,5.76,0,s*.5);
    M.add(rbox(.16,.5,.05,.02),'s',0x4e0b0e,s*1.02,1.12,-5.8);M.add(rbox(.13,.2,.05,.02),'e',0xff3222,s*1.02,1.0,-5.812);M.add(rbox(.13,.1,.05,.02),'s',0xd98a2a,s*1.02,1.2,-5.812);M.add(rbox(.13,.08,.05,.02),'s',0xeeeeea,s*1.02,1.32,-5.812)}
  /* skládací dveře vpravo (vpředu a uprostřed) */for(const[z,w]of[[4.62,.98],[-.23,1.16]]){M.add(rbox(.02,2.2,w+.08,.02),'m',0x0d0e10,-1.252,1.55,z);for(const d of[-1,1]){M.add(rbox(.024,2.1,w/2-.03,.02),'s',mix(c,0xffffff,.12),-1.257,1.55,z+d*w/4);M.add(rbox(.026,1.25,w/2-.14,.03),z>1?'g':'e',z>1?0x1a222d:lt,-1.262,1.92,z+d*w/4);M.add(rbox(.026,.42,w/2-.14,.03),'g',0x1a222d,-1.262,.9,z+d*w/4)}}
  /* čelo: velké sklo, směrovka, stěrače, maska, nárazník */M.add(rbox(2.24,1.22,.05,.12,2),'m',0x0d0e10,0,2.12,5.785,-.03);M.add(rbox(2.14,1.12,.05,.1,2),'g',0x121923,0,2.12,5.8,-.03);M.add(rbox(1.7,.26,.05,.03),'m',0x0b0c0f,0,2.92,5.73,-.06);for(let i=0;i<15;i++)if(i%6!==4)M.add(rbox(.07,.12,.02,.005),'e',0xffa02c,-.7+i*.1,2.92,5.765);
  for(const s of[-1,1])M.add(bar([s*.12,1.56,5.86],[s*.72,2.15,5.84],.022),'m',dk);M.add(rbox(.86,.16,.04,.03),'m',dk,0,1.16,5.8);for(let i=0;i<3;i++)M.add(rbox(.8,.014,.05,.004),'c',0x8d949d,0,1.12+i*.04,5.81);M.add(rbox(2.44,.26,.2,.07,2),'m',0x2b2e33,0,.55,5.78);M.add(rbox(.52,.12,.03,.008),'m',0xf4f4ef,0,.56,5.885);M.add(sph(.1,10,8),'m',0x2a2018,.62,2.12,5.55);
  /* záď: okno, mřížky motoru, nárazník, žebřík */M.add(rbox(1.9,.75,.04,.08,2),'g',0x121923,0,2.3,-5.8);for(let i=0;i<7;i++)M.add(rbox(1.35,.03,.04,.008),'m',dk,0,1.0+i*.075,-5.81);M.add(rbox(1.5,.68,.02,.03),'s',mix(c,0,.2),0,1.22,-5.795);M.add(rbox(2.4,.24,.18,.06),'m',0x2b2e33,0,.55,-5.78);M.add(rbox(.52,.12,.03,.008),'m',0xf4f4ef,0,.72,-5.86);M.add(cyl(.05,.05,.16,12),'m',0x3a3d42,-.8,.4,-5.85,H);
  for(const z of[-3.2,1.4])M.add(rbox(.8,.09,.8,.04),'s',0xcfcabb,0,3.19,z);if(!G.leto)M.add(lump(rbox(2.05,.09,10.7,.04,2),.05,8),'r',0xeef3fa,0,3.17,0);
  [[3.55,-1],[3.55,1],[-3.35,-1],[-3.35,1]].forEach(([z,s],i)=>{M.at('w'+i,s*1.115,.5,z);wheelT(M,.5,.31,s)})}),g=m.g;
  lights(g,.87,.86,5.82,-5.82,1.7);g.userData.wheels=[0,1,2,3].map(i=>m.j['w'+i]);g.userData.r=.5;return g};

/* ===================== VLAK: moderní elektrická lokomotiva a rychlíkové vagony (vlastní barvy, bez dopravce) ===================== */
function bogie(M,z,w){M.add(rbox(.24,.3,3.0,.06),'m',0x24272c,1.02,.62,z);M.add(rbox(.24,.3,3.0,.06),'m',0x24272c,-1.02,.62,z);M.add(rbox(2,.22,.5,.05),'m',0x24272c,0,.7,z);for(const s of[-1,1]){for(const d of[-w,w]){M.add(cyl(.15,.15,.12,12),'m',0x4a4f57,s*1.15,.5,z+d,0,0,H);M.add(cyl(.09,.09,.22,10),'m',0x5d636c,s*1.12,.8,z+d)}M.add(cyl(.17,.17,.3,12),'m',0x1a1c20,s*1.05,.88,z)}}
function wheelV(M,r){for(const s of[-1,1]){M.add(cyl(r,r,.09,24),'c',0x8f959d,s*.74,0,0,0,0,H);M.add(cyl(r*.72,r*.72,.1,20),'m',0x3b3f46,s*.75,0,0,0,0,H)}M.add(cyl(.07,.07,1.5,8),'m',0x3b3f46,0,0,0,0,0,H)}
const TC={a:0x1f5a46,b:0xd8dcd6,d:0x23272d};
X.loco=()=>{const m=G.model('eloko',M=>{const{a,b,d}=TC,S=[{z:-7.55,w:1.0,a:1.0,b:1.9,r:.25},{z:-7.4,w:1.22,a:.95,b:2.35,r:.3},{z:-6.75,w:1.4,a:.92,b:3.55,r:.3,t:1.2},{z:-6.2,w:1.45,a:.92,b:3.8,r:.3,t:1.24}],f=S.slice().reverse().map(q=>Object.assign({},q,{z:-q.z}));
  M.add(loft([...S,...f],5),'s',a);M.add(loft([{z:-6.0,w:1.462,a:.93,b:1.45,r:.04},{z:6.0,w:1.462,a:.93,b:1.45,r:.04}],2),'s',d);for(const s of[-1,1]){M.add(rbox(.02,.16,12.1,.008),'s',b,s*1.458,1.56,0);M.add(rbox(.02,.05,12.1,.008),'s',b,s*1.45,1.76,0);
    for(let i=0;i<6;i++){const z=-3.9+i*1.56;M.add(rbox(.03,.72,1.3,.03),'m',mix(a,0,.35),s*1.41,2.85,z);for(let k=0;k<7;k++)M.add(rbox(.04,.03,1.24,.008),'m',mix(a,0,.12),s*1.425,2.57+k*.095,z)}
    for(const z of[-5.6,5.6]){M.add(rbox(.03,1.85,.62,.04),'s',mix(a,0,.18),s*1.44,2.35,z);M.add(rbox(.03,.6,.44,.05),'g',0x141b25,s*1.448,2.85,z);M.add(bar([s*1.49,1.5,z+.4],[s*1.49,2.9,z+.4],.028),'c',0xc4c9d1);for(let k=0;k<3;k++)M.add(rbox(.2,.03,.4,.01),'m',0x3b3f46,s*1.35,.45+k*.24,z)}}
  /* obě čela: panoramatické sklo, světla, nárazníky, spřáhlo */for(const F of[-1,1]){M.add(quad([-.98*F,2.42,F*7.42],[.98*F,2.42,F*7.42],[1.02*F,3.32,F*6.93],[-1.02*F,3.32,F*6.93]),'g',0x101722);M.add(bar([0,2.4,F*7.44],[0,3.34,F*6.94],.05),'s',d);for(const s of[-1,1]){M.add(bar([s*.12,2.42,F*7.47],[s*.6,2.95,F*7.17],.025),'m',0x101113);
      M.add(rbox(.42,.2,.12,.06,2),'g',0x20262e,s*.8,1.78,F*7.5,0,F*s*.35);M.add(cyl(.075,.075,.05,16),F>0?'e':'s',F>0?0xfffbe8:0x8a1a1a,s*.88,1.78,F*7.55,H);M.add(cyl(.05,.05,.05,14),F>0?'s':'e',F>0?0x7a1616:0xff3222,s*.68,1.78,F*7.57,H);
      M.add(cyl(.09,.11,.42,12),'m',0x2c3036,s*.88,1.08,F*7.55,H);M.add(rbox(.46,.34,.06,.05),'c',0x7d848d,s*.88,1.08,F*7.78)}M.add(rbox(1.5,.1,.05,.02),'s',b,0,2.12,F*7.49);M.add(cyl(.09,.09,.06,16),'e',F>0?0xfffbe8:0x6b6f75,0,3.48,F*6.82,H);M.add(rbox(.2,.3,.3,.05),'m',0x1a1c20,0,1.05,F*7.6);M.add(loft([{z:0,w:1.2,a:.28,b:.8,r:.05},{z:.06,w:1.2,a:.28,b:.8,r:.05}],1),'m',d,0,0,F*7.35-.03);
    /* strojvedoucí */}M.add(sph(.13,12,9),'m',0xd9a886,.5,2.78,6.75);M.add(rbox(.4,.4,.3,.1),'m',0x2b3d58,.5,2.48,6.7);
  /* střecha: sběrače (složené), odpory, izolátory */M.add(rbox(2.0,.1,11.6,.03),'m',0x5a6068,0,3.82,0);for(const z of[-3.9,3.9]){for(const s of[-1,1]){M.add(cyl(.06,.09,.22,8),'m',0x7a3b22,s*.55,3.96,z-.7);M.add(cyl(.06,.09,.22,8),'m',0x7a3b22,s*.55,3.96,z+.7);M.add(bar([s*.5,4.08,z-.85],[s*.5,4.08,z+.85],.05),'m',0x9a2f26);M.add(bar([s*.45,4.1,z-.8],[s*.12,4.3,z+.9],.04),'m',0x9a2f26);M.add(bar([s*.12,4.3,z+.9],[s*.4,4.36,z-.6],.03),'m',0x9a2f26)}M.add(rbox(1.7,.05,.1,.02),'m',0x2c3036,0,4.4,z-.6)}for(const z of[-1.2,1.0])M.add(rbox(1.5,.32,1.6,.06),'m',0x7d848d,0,3.98,z);if(!G.leto)M.add(lump(rbox(1.6,.08,5.4,.035,2),.04,3),'r',0xeef3fa,0,3.88,0);
  M.add(rbox(2.0,.55,3.4,.1),'m',d,0,.75,0);for(const z of[-4.4,4.4])bogie(M,z,1.25);[-5.65,-3.15,3.15,5.65].forEach((z,i)=>{M.at('w'+i,0,.5,z);wheelV(M,.5)})}),g=m.g;
  for(const s of[-1,1]){const q=new THREE.Sprite(glowM(0xfff3d6,.85));q.scale.set(1.9,1.9,1);q.position.set(s*.88,1.78,7.75);g.add(q)}{const q=new THREE.Sprite(glowM(0xfff3d6,.8));q.scale.set(1.8,1.8,1);q.position.set(0,3.48,7.1);g.add(q)}
  g.userData.wheels=[0,1,2,3].map(i=>m.j['w'+i]);g.userData.r=.5;return g};
X.wagon=()=>{const m=G.model('rvagon',M=>{const{a,b,d}=TC;M.add(loft([{z:-6.55,w:1.36,a:.85,b:3.6,r:.4,t:1.24},{z:-6.45,w:1.4,a:.82,b:3.66,r:.42,t:1.28},{z:6.45,w:1.4,a:.82,b:3.66,r:.42,t:1.28},{z:6.55,w:1.36,a:.85,b:3.6,r:.4,t:1.24}],6),'s',b);
  const Y=1.86,f=s=>{M.add(rbox(.02,.5,12.8,.008),'s',a,s*1.402,1.2,0);M.add(rbox(.02,.07,12.8,.008),'s',mix(a,0xffffff,.35),s*1.403,1.52,0);M.add(rbox(.02,.98,10.2,.05),'g',0x12181f,s*1.392,2.42,0,0,0,s*.03);for(let i=0;i<7;i++){const z=-4.2+i*1.4;M.add(rbox(.02,.76,1.16,.07),'e',p=>mix(0x8f6c3a,0xffe6b0,ss(2.0,2.8,p.y)),s*1.404,2.43,z,0,0,s*.03);M.add(rbox(.02,.5,.34,.08),'e',0x2f4f66,s*1.408,2.24,z-.35);M.add(rbox(.02,.5,.34,.08),'e',0x2f4f66,s*1.408,2.24,z+.35);if((i*2+(s>0?1:0))%3){M.add(sph(.12,10,8),'e',0x33241a,s*1.412,2.46,z+.33,0,0,0,.1,1.08,1);M.add(rbox(.02,.2,.36,.08),'e',0x33241a,s*1.412,2.2,z+.33)}}
    for(const z of[-5.75,5.75]){M.add(rbox(.02,2.15,.95,.05),'m',0x15171a,s*1.4,2.02,z);M.add(rbox(.025,2.08,.88,.05),'s',a,s*1.404,2.02,z);M.add(rbox(.025,.95,.5,.08),'e',0xe9c98a,s*1.41,2.42,z);M.add(rbox(.03,.12,.12,.03),'e',0x7ed957,s*1.41,1.75,z+.32);M.add(rbox(.34,.05,.9,.015),'m',0x3b3f46,s*1.32,.62,z)}
    for(const[z,l]of[[-1.6,1.9],[.7,1.4],[2.0,.8]])M.add(rbox(.5,.42,l,.05),'m',d,s*1.0,.68,z)};f(1);f(-1);M.add(rbox(2.5,.2,12.6,.05),'m',d,0,.88,0);
  for(const z of[-3.6,3.6])M.add(rbox(1.5,.22,2.3,.08,2),'s',0xb3b8bf,0,3.72,z);if(!G.leto)M.add(lump(rbox(1.7,.07,12.2,.03,2),.04,4),'r',0xeef3fa,0,3.67,0);for(const F of[-1,1]){M.add(rbox(1.25,2.3,.32,.1),'m',0x17191d,0,2.1,F*6.62);for(const s of[-1,1]){M.add(cyl(.08,.1,.34,12),'m',0x2c3036,s*.88,1.02,F*6.65,H);M.add(rbox(.14,.12,.04,.02),'e',0xff3222,s*1.1,1.35,F*6.56)}}
  for(const z of[-4.6,4.6])bogie(M,z,1.15);[-5.75,-3.45,3.45,5.75].forEach((z,i)=>{M.at('w'+i,0,.46,z);wheelV(M,.46)})}),g=m.g;g.userData.wheels=[0,1,2,3].map(i=>m.j['w'+i]);g.userData.r=.46;return g};

/* ===================== PSI: plemena ===================== */
/* ===================== ZVÍŘATA V LESE A NA POLI ===================== */
/* h výška kloubu nohy, L půl délky trupu, c hrudník, b břicho, n/nz výška a délka krku, hd hlava, sn/sw čenich, ear [délka, šířka, odklon], lg noha, fl srst [délka, hustota], tail [délka, tloušťka] */
const ZIMNI=typeof LETO!=='undefined'&&!LETO,ZV={
  srnka:{h:.5,L:.36,c:.15,b:.135,n:.3,nz:.16,hd:.08,sn:.12,sw:.034,ear:[.15,.045,.55],lg:.022,tail:[.05,.02],c0:ZIMNI?0x5f5145:0x6e4a2f,c1:ZIMNI?0x7c7062:0x9c744c,zr:0xf4efe2},
  jelen:{h:.86,L:.66,c:.29,b:.255,n:.5,nz:.32,hd:.13,sn:.21,sw:.062,ear:[.2,.065,.85],lg:.042,tail:[.14,.03],c0:ZIMNI?0x4c3e32:0x523826,c1:0x4a3424,zr:0xa98c62,hr:0x3a2a1e,fl:[.1,420]},
  lan:{h:.76,L:.56,c:.235,b:.215,n:.45,nz:.25,hd:.112,sn:.18,sw:.052,ear:[.19,.06,.85],lg:.035,tail:[.13,.026],c0:ZIMNI?0x57483a:0x5f4430,c1:0x8a6846,zr:0xb79a70},
  divocak:{h:.4,L:.46,c:.29,b:.24,n:.02,nz:.16,hd:.17,sn:.27,sw:.07,ear:[.14,.07,.25],lg:.04,tail:[.26,.014],c0:0x3a322a,c1:0x2a241f,hr:0x211c18,fl:[.1,900],pr:1},
  sele:{h:.2,L:.23,c:.115,b:.1,n:.02,nz:.07,hd:.078,sn:.1,sw:.03,ear:[.055,.03,.3],lg:.018,tail:[.1,.007],c0:0x5e4026,c1:0xb8955e,pr:1},
  kocka:{h:.2,L:.19,c:.075,b:.07,n:.05,nz:.07,hd:.068,sn:.035,sw:.026,ear:[.075,.036,.3],lg:.02,tail:[.27,.016],c0:0xb8641e,c1:0xf0dcc0,fl:[.03,420],tl:1},
  medved:{h:.5,L:.56,c:.38,b:.37,n:.02,nz:.22,hd:.21,sn:.18,sw:.082,ear:[.1,.09,.35],lg:.095,tail:[.08,.03],c0:0x3c2819,c1:0x5e432b,fl:[.13,1500],tl:1},
  krava:{h:.72,L:.7,c:.37,b:.41,n:.1,nz:.34,hd:.165,sn:.27,sw:.1,ear:[.2,.075,1.25],lg:.062,tail:[.75,.02],c0:0x5f301c,c1:0xe2dccf,sk:1},
  krava2:{h:.72,L:.7,c:.37,b:.41,n:.1,nz:.34,hd:.165,sn:.27,sw:.1,ear:[.2,.075,1.25],lg:.062,tail:[.75,.02],c0:0x1d1b1b,c1:0xe2dccf,sk:1},
  ovce:{h:.34,L:.36,c:.25,b:.255,n:.12,nz:.12,hd:.09,sn:.11,sw:.042,ear:[.1,.035,1.35],lg:.026,tail:[.16,.035],c0:0xc9c0ab,c1:0xb8ae98,vl:1}};
X.zvire=k=>{if(k==='vlk'){const g=X.dog('vlk');g.userData.krk=g.userData.head;return g}const q=ZV[k],m=G.model('zv:'+k,M=>{const{h,L,c,b,n,nz,hd,sn,sw,lg}=q,A=K(q.c0),B=K(q.c1),yc=h+c*.45,sq=q.sk?.86:q.tl||q.vl?.92:q.pr?.74:.72;
  /* barva trupu: světlejší břicho, bílé zrcátko, stračena, pruhy selete */const cf=p=>{const y=p.y,z=p.z;if(q.sk){const w=Math.sin(z*4.1+(p.x>0?1.3:3.7))+Math.sin(y*5.3+z*2.2+(p.x>0?.4:2.1))*.8+Math.sin(p.x*4)*.3;return y<yc-c*.72||w<-.25?B.clone():A.clone()}if(k==='sele')return A.clone().lerp(B,ss(.35,.8,Math.sin(y*95)*(y>yc-c*.3?1:0)));if(q.vl)return A.clone().multiplyScalar(.93+.07*Math.sin(z*40)*Math.sin(y*44));
    const o=A.clone().lerp(k==='srnka'||k==='lan'?B:mix(q.c0,q.pr||q.tl?0x000000:0xffffff,.16),ss(yc-c*.3,yc-c*.95,y)*.75).multiplyScalar(.95+.05*Math.sin(z*31)*Math.sin(y*37));return q.zr?o.lerp(K(q.zr),ss(-L*.93,-L*1.08,z)*ss(yc-c*.8,yc-c*.4,y)*(k==='srnka'?1:.8)):o};
  M.at('r',0,0,0,'root');const hb=q.pr?c*.12:q.tl?c*.1:0,T0=q.sk?[[0,yc+c*.1,-L-.05,c*.55],[0,yc+c*.04,-L+.08,c*.92],[0,yc-c*.06,-L*.3,b],[0,yc-c*.06,L*.3,b*.98],[0,yc,L*.75,c*.92],[0,yc+c*.1,L+.04,c*.62]]:[[0,yc+c*.05,-L-.04,c*.42],[0,yc+c*.04,-L*.84,c*.82],[0,yc+(c-b)*.6,-L*.25,b],[0,yc+hb*.6,L*.35,c*.98],[0,yc+hb,L*.75,c*.93],[0,yc+hb+c*.08,L+.05,c*.6]],bd=tube(T0,24,16);bend(bd,v=>{v.x*=sq;if(q.sk){const u=yc+c*.86;if(v.y>u)v.y=u+(v.y-u)*.3}});weld(bd);if(q.vl){lump(bd,.03,14);weld(bd)}M.add(bd,'m',cf);
  if(q.sk){M.add(sph(.15,12,8),'m',0xe2ab98,0,yc-c*.98,-L*.62,0,0,0,1,.75,1.15);for(const s of[-1,1])for(const z of[-.72,-.5])M.add(cyl(.016,.012,.07,6),'m',0xd89a86,s*.06,yc-c*1.3,L*z)}
  if(q.fl){M.fur(bd,q.fl[1],q.fl[0],.022,mix(q.c0,0,.25),mix(q.c0,0xffffff,.09),{seed:3,up:q.pr?.4:.14,dir:[0,q.pr?-.15:-.5,-.85],skip:k==='jelen'?v=>v.z<L*.45||v.y>yc+c*.7:v=>v.y<yc-c*.75})}
  if(q.vl)M.fur(bd,900,.05,.05,mix(q.c0,0,.12),mix(q.c0,0xffffff,.35),{seed:5,up:.7,dir:[0,-.6,-.3]});
  /* krk s hlavou se sklání jako celek (paste se) */
  const ky=yc+hb+c*(q.sk||q.pr||q.tl?.1:.22),kz=L*.86;M.at('krk',0,ky,kz,'r');const kc=p=>q.sk?(Math.sin(p.y*7+p.z*6+(p.x>0?0:2))>-.35?A.clone():B.clone()):q.vl?K(q.c0):q.hr?mix(q.c0,q.hr,ss(.0,-.12,p.y-p.z*n/nz)*.9):A.clone().multiplyScalar(.97+.04*Math.sin(p.z*40)),kr=tube([[0,c*(q.sk||q.pr||q.tl?-.12:-.02),-c*.42,c*(q.sk||q.pr||q.tl?.62:.5)],[0,n*.25,nz*.3,c*(q.pr||q.tl?.76:.55)],[0,n*.68,nz*.68,hd*(q.pr||q.tl?1.12:.98)],[0,n,nz,hd*.78]],14,14);bend(kr,v=>{v.x*=q.pr||q.tl||q.sk?.86:.78});weld(kr);M.add(kr,'m',kc);
  if(q.fl)M.fur(kr,k==='jelen'?620:500,q.fl[0]*1.15,.02,mix(q.hr||q.c0,0,.15),mix(q.hr||q.c0,0xffffff,.14),{seed:4,up:q.pr?.45:.16,dir:[0,-.6,-.5],skip:k==='jelen'?v=>v.y>v.z*n/nz+.05:null});if(q.vl)M.fur(kr,260,.045,.045,mix(q.c0,0,.1),mix(q.c0,0xffffff,.3),{seed:6,up:.7});
  M.at('head',0,n+hd*.25,nz+hd*.1,'krk',[q.sk?.35:q.pr?.42:q.tl?.16:.22,0,0]);const hc=p=>q.sk?(Math.abs(p.x)>hd*.42&&p.z<hd*1.1?A.clone():B.clone()):q.vl?K(0xd9cfbb).lerp(K(0x3a342e),ss(hd*.8,hd*1.6,p.z)*.2):q.tl?A.clone().lerp(B,ss(hd*.7,hd*1.2,p.z)*.75):k==='sele'?A.clone():q.pr?A.clone().lerp(K(0x55493d),ss(hd*.8,hd*1.5,p.z)*.5):A.clone().lerp(K(q.zr||0xffffff),ss(hd+sn*.55,hd+sn*.9,p.z)*ss(0,-hd*.4,p.y)*.7);
  M.add(sph(hd,18,14),'m',hc,0,0,0,0,0,0,.88,.92,1.08);const cu=hd+sn,mz=tube([[0,-hd*.02,hd*.35,hd*.74],[0,-hd*.14,hd*.95,(hd*.5+sw)*.62+sw*.2],[0,-hd*.2,hd+sn*.55,sw*1.06],[0,-hd*.22,cu*.98,sw*.98],[0,-hd*.22,cu*1.03,sw*.5]],14,14);bend(mz,v=>{v.x*=q.sk?1.02:.88});weld(mz);M.add(mz,'m',hc);
  M.add(q.pr?cyl(sw*.95,sw*1.02,sw*.35,14):sph(sw*(q.sk?.92:.62),12,8),'s',q.pr?(k==='sele'?0x6a4638:0x3a2c28):q.sk?0xc98f80:0x14100f,0,-hd*.22+(q.pr||q.sk?0:sw*.35),cu*(q.pr?1.05:.99),q.pr?H:0,0,0,1,1,q.pr?1:.6);for(const s of[-1,1])M.add(sph(sw*.17,6,5),'m',0x0c0808,s*sw*.4,-hd*.2,cu*1.03+(q.pr?sw*.12:sw*.2));M.add(rbox(sw*1.5,.008,sn*.6,.003),'m',0x1d1210,0,-hd*.28-sw*.45,cu-sn*.34);
  for(const s of[-1,1]){M.add(sph(hd*.13,10,8),'s',0x140c08,s*hd*.7,hd*.22,hd*.62);M.add(sph(hd*.03,5,4),'e',0xffffff,s*hd*.78,hd*.28,hd*.68);M.add(sph(hd*.17,10,6),'m',p=>hc(p).multiplyScalar(.9),s*hd*.64,hd*.29,hd*.58,0,0,0,1,.65,1);
    const[el,ew,od]=q.ear,ea=T(sph(1,12,10),0,el*.5,0,ew,el*.56,ew*.36),en=T(sph(1,10,8),0,el*.48,ew*.16,ew*.68,el*.45,ew*.3),ec=q.sk?q.c0:q.vl?0xd9cfbb:mix(q.c0,0,.1);M.add(ea,'m',ec,s*hd*.6,hd*(q.sk||q.vl?.45:.62),-hd*.12,-.12,s*.5,-s*od);if(!q.tl)M.add(en,'m',q.sk?0xc99a84:mix(q.c0,0xffe8d0,.45),s*hd*.6,hd*(q.sk||q.vl?.45:.62),-hd*.12,-.12,s*.5,-s*od);
    if(k==='divocak')M.add(tube([[s*sw*.75,-hd*.42,cu*.8,.013],[s*sw*1.25,-hd*.3,cu*.83,.012],[s*sw*1.35,-hd*.02,cu*.78,.003]],7,6),'s',0xf1ead6);
    if(q.sk)M.add(tube([[s*hd*.5,hd*.7,-.02,.03],[s*hd*1.02,hd*.95,.02,.024],[s*hd*1.25,hd*1.35,.07,.007]],8,8),'s',0xd9cdb2);
    if(k==='jelen'){const R=0x6a5038,W=0xd9ccb0,P=[[s*.05,.1,-.03,.026],[s*.17,.3,-.17,.023],[s*.34,.56,-.24,.02],[s*.4,.82,-.14,.016],[s*.31,1.0,-.02,.006]];M.add(tube(P,20,8),'m',p=>mix(R,W,ss(.75,1.0,p.y)));for(const[a,e]of[[[s*.08,.14,-.05],[s*.13,.26,.24]],[[s*.14,.25,-.13],[s*.25,.4,.14]],[[s*.28,.47,-.23],[s*.44,.6,.04]],[[s*.39,.76,-.18],[s*.56,.92,-.12]],[[s*.39,.8,-.15],[s*.42,1.03,-.24]]])M.add(tube([[...a,.017],[(a[0]+e[0])/2+s*.02,(a[1]+e[1])/2-.05,(a[2]+e[2])/2+.03,.014],[...e,.004]],8,6),'m',p=>mix(R,W,ss(.0,.25,Math.hypot(p.x-a[0],p.y-a[1],p.z-a[2])-.1)))}}
  if(q.fl)M.fur(T(sph(hd,12,8),0,0,0,.9,.94,1.05),q.pr?260:220,q.fl[0]*.55,.018,mix(q.c0,0,.2),mix(q.c0,0xffffff,.12),{seed:7,up:.2,skip:v=>v.z>hd*.35,dir:[0,-.4,-.7]});if(q.vl)M.fur(T(sph(hd*.8,10,8),0,hd*.3,-hd*.25),120,.04,.04,mix(q.c0,0,.1),0xf2ecde,{seed:8,up:.7});
  /* svaly plecí a kýt */if(!q.vl)for(const s of[-1,1]){M.at('r');M.add(sph(1,14,10),'m',p=>cf({x:p.x,y:p.y,z:p.z}),s*c*sq*.5,yc-c*.12,L*.66,.12,0,0,c*.42,c*.78,c*(q.sk?.55:.62));M.add(sph(1,14,10),'m',p=>cf({x:p.x,y:p.y,z:p.z}),s*c*sq*.48,yc-c*.1,-L*.72,-.2,0,0,c*.45,c*.84,c*(q.sk?.62:.74))}
  /* nohy: přední rovné, zadní zaúhlené, kopýtka nebo tlapy */const lc=p=>q.sk?(p.y<-h*.35||Math.sin(p.y*9)>.2?B.clone():A.clone()):q.vl?K(0xcfc4ae):k==='divocak'?mix(q.c0,0x14100d,ss(-h*.2,-h*.6,p.y)):A.clone().multiplyScalar(1-.22*ss(-h*.2,-h*.8,p.y)),x0=c*sq*.56,w=lg,kk=h/.5;
  [[-x0,L*.68],[x0,L*.68],[-x0,-L*.74],[x0,-L*.74]].forEach(([x,z],i)=>{M.at('l'+i,x,h,z,'r');const bk=i>1,th=q.tl?1.35:q.sk?2.1:q.vl?1.6:2.4,ho=q.tl?0:1;M.add(tube(bk?[[0,c*.42,.02,w*th*1.15],[0,c*.02,.02*kk,w*th*1.25],[0,-h*.2,.035*kk,w*(1+th*.35)],[0,-h*.44,-.02*kk,w*1.08],[0,-h*.56,-.05*kk,w*.98],[0,-h*.86,-.025*kk,w*.82],[0,-h+w*.6,-.015*kk,w*.95]]:[[0,c*.42,-.02,w*th],[0,c*.0,-.01,w*th*.95],[0,-h*.2,0,w*(1+th*.2)],[0,-h*.48,.005,w*1.1],[0,-h*.85,0,w*.8],[0,-h+w*.6,.005,w*.95]],16,10),'m',lc);
    const z1=bk?-.012*kk:.008;if(ho)for(const s of[-1,1])M.add(loft([{z:0,w:w*.52,a:-w*.55,b:w*.85,r:w*.25},{z:w*1.3,w:w*.36,a:-w*.4,b:w*.95,r:w*.25}],2),'s',0x1f1915,s*w*.5,-h+w*.02,z1+w*.12,-H);else{M.add(sph(w*1.12,12,8),'m',lc,0,-h+w*.5,z1+w*.55,0,0,0,1,.55,1.45);for(let t=-2;t<3;t++)M.add(tube([[t*w*.4,-h+w*.4,z1+w*1.8,.013],[t*w*.42,-h+w*.35,z1+w*2.15,.01],[t*w*.42,-h+.01,z1+w*2.35,.003]],5,5),'s',0x17120e)}if(q.fl&&q.tl)M.fur(tube([[0,.02,0,w*1.7],[0,-h*.55,0,w*1.15]],6,10),190,q.fl[0]*.8,.022,mix(q.c0,0,.3),mix(q.c0,0xffffff,.06),{seed:i+20,up:.16,dir:[0,-.8,-.4]})});
  const[tl,tt]=q.tail;M.at('tail',0,yc+c*(q.sk?.55:.45),-L-(q.sk?.03:.01),'r',[.18,0,0]);M.add(tube([[0,.02,.03,tt*1.3],[0,-tl*.35,-.02,tt],[0,-tl*.75,-.01,tt*.8],[0,-tl,0,tt*.5]],10,8),'m',q.sk?q.c1:q.zr&&k==='srnka'?q.zr:q.c0);if(q.sk||k==='divocak')M.add(sph(tt*2.2,8,8),'m',q.sk?0xd8cdb8:0x1c1713,0,-tl-tt*1.5,0,0,0,0,1,2.2,1)}),j=m.j;
  m.g.userData={r:j.r,krk:j.krk,head:j.head,tail:j.tail,legs:[j.l0,j.l1,j.l2,j.l3]};return m.g};
X.ZVIRE=ZV;X.kuzel=()=>beamTex();
/* h výška kyčle, L půl délky těla, c hrudník, b slabiny, n výška krku, hd hlava, sn délka čenichu, sw šířka čenichu, ear up/drop/semi, fl délka srsti (0 = krátká), t ocas [délka, tloušťka, chlupatý], tx sklon ocasu */
const PSI={
  vlcak:{h:.43,L:.35,c:.155,b:.12,n:.25,nz:.11,hd:.122,sn:.125,sw:.054,ear:'up',el:.145,fl:.055,t:[.36,.034,1],tx:.75,lg:.034,cc:'sedlo',c0:0xb07a42,c1:0x1b1715},
  doga:{h:.6,L:.4,c:.185,b:.125,n:.27,nz:.17,hd:.135,sn:.13,sw:.082,ear:'drop',el:.115,fl:0,t:[.44,.022,0],tx:.55,lg:.037,cc:'maska',c0:0x4e5560,c1:0x23262b},
  doga2:{h:.6,L:.4,c:.185,b:.125,n:.27,nz:.17,hd:.135,sn:.13,sw:.082,ear:'drop',el:.115,fl:0,t:[.44,.022,0],tx:.55,lg:.037,cc:'maska',c0:0xb5834a,c1:0x1f1815},
  jezevcik:{h:.135,L:.33,c:.105,b:.088,n:.11,nz:.1,hd:.076,sn:.15,sw:.034,ear:'drop',el:.13,fl:0,t:[.24,.017,0],tx:1.55,lg:.027,cc:'paleni',c0:0x1d1917,c1:0xa8642c},
  jezevcik2:{h:.135,L:.33,c:.105,b:.088,n:.11,nz:.1,hd:.076,sn:.15,sw:.034,ear:'drop',el:.13,fl:0,t:[.24,.017,0],tx:1.55,lg:.027,cc:'maska',c0:0x8a4520,c1:0x5a2a14},
  retrivr:{h:.39,L:.34,c:.16,b:.135,n:.18,nz:.12,hd:.115,sn:.15,sw:.058,ear:'drop',el:.09,fl:.06,t:[.36,.03,1],tx:1.25,lg:.038,cc:'svetly',c0:0xd2a660,c1:0xb98540},
  ovcak:{h:.36,L:.32,c:.145,b:.12,n:.17,nz:.12,hd:.1,sn:.135,sw:.044,ear:'semi',el:.08,fl:.1,t:[.36,.034,1],tx:.8,lg:.031,cc:'naprsenka',c0:0x1c1a1a,c1:0xf1eee8},
  terier:{h:.23,L:.22,c:.1,b:.08,n:.14,nz:.08,hd:.082,sn:.1,sw:.038,ear:'semi',el:.055,fl:.018,t:[.15,.018,0],tx:2.5,lg:.023,cc:'fleky',c0:0xf1ede5,c1:0x9a5a2a}};
X.PSI=Object.keys(PSI);
PSI.vlk={h:.5,L:.4,c:.17,b:.125,n:.2,nz:.17,hd:.13,sn:.15,sw:.06,ear:'up',el:.115,fl:.085,t:[.42,.05,1],tx:.35,lg:.036,cc:'sedlo',c0:0x6a6256,c1:0x2c2824,div:1};
X.dog=br=>{const q=PSI[br]||PSI.vlcak,m=G.model('pes:'+br,M=>{const{h,L,c,b,n,nz,hd,sn,sw,fl}=q,A=K(q.c0),B=K(q.c1),yc=h+c*.42;
  const cf=p=>{const z=p.z,y=p.y;switch(q.cc){case'sedlo':{const k=ss(yc-.01,yc+.05,y)*ss(L*.95,L*.55,z);return A.clone().lerp(B,k).lerp(K(0xd8b98a),ss(yc-.06,yc-c,y)*.5)}case'paleni':return A.clone().lerp(B,ss(yc-c*.45,yc-c*.85,y)*ss(-.1,.3,z)*.9);case'naprsenka':return z>L*.55&&z<L+nz*.6?K(q.c1):A.clone().lerp(B,ss(yc-c*.5,yc-c*.8,y)*.8);case'fleky':return Math.sin(z*11+1.2)*Math.cos(y*9+p.x*8)>.45&&y>yc-.01?K(q.c1):A.clone();case'svetly':return A.clone().lerp(K(0xf0dcb0),ss(yc-.02,yc-c,y)*.5);default:return A.clone().lerp(mix(q.c0,0xffffff,.12),ss(yc,yc-c,y))}};
  M.at('r',0,0,0,'root');const bd=tube([[0,yc+.02,-L-.03,c*.5],[0,yc+.015,-L+.05,c*.86],[0,yc+(c-b)*.55,-L*.3,b],[0,yc,L*.35,c],[0,yc+.005,L*.72,c*.96],[0,yc+n*.36,L+nz*.25,c*.76],[0,yc+n*.78,L+nz*.72,hd*.84],[0,yc+n,L+nz,hd*.74]],22,14);
  const sl=bend(bd,v=>{v.x*=.84});weld(sl);M.add(sl,'m',cf);if(fl){const d1=q.cc==='sedlo'?0x4b3420:q.c0,l1=mix(q.c0,0xffffff,.18);
    if(q.cc==='sedlo'||q.cc==='naprsenka'){M.fur(sl,520,fl*1.2,.018,mix(q.cc==='sedlo'?q.c1:q.c0,0xffffff,.03),mix(q.cc==='sedlo'?q.c1:q.c0,0xffffff,.1),{seed:3,up:.16,dir:[0,-.35,-.85],skip:v=>q.cc==='sedlo'?v.y<yc+.01||v.z>L*.75:v.z>L*.55||v.y<yc-c*.5});M.fur(sl,480,fl*1.2,.018,mix(q.cc==='sedlo'?q.c0:q.c1,0,.25),q.cc==='sedlo'?0xd0a068:q.c1,{seed:4,up:.18,dir:[0,-.5,-.75],skip:v=>q.cc==='sedlo'?v.y>yc+.02&&v.z<L*.75:!(v.z>L*.55||v.y<yc-c*.5)})}
    else M.fur(sl,760,fl*1.15,.018,mix(d1,0,.2),l1,{seed:3,up:.16,dir:[0,-.45,-.8],skip:q.cc==='fleky'?v=>true:null})}
  if(!q.div)M.add(bend(tor(hd*.86,.014,6,18),v=>v),'s',0xa3202a,0,yc+n*.66,L+nz*.6,.95);if(!q.div)M.add(cyl(.018,.018,.008,10),'c',0xe0b84a,0,yc+n*.66-hd*.72,L+nz*.6+hd*.55,H);
  /* hlava: lebka, stop, čenich, pysky, nos, oči, uši */
  M.at('head',0,yc+n+hd*.35,L+nz+.01,'r');const hc=p=>{const z=p.z;if(q.cc==='sedlo')return A.clone().lerp(B,Math.max(ss(hd*.9,hd+sn*.7,z)*.85,ss(hd*.35,hd*.9,p.y)*.55));if(q.cc==='maska')return A.clone().lerp(B,ss(hd*.75,hd+sn*.45,z)*.85);if(q.cc==='paleni')return A.clone().lerp(B,ss(hd*.8,hd+sn*.5,z)*ss(hd*.35,-hd*.1,p.y));if(q.cc==='naprsenka')return Math.abs(p.x)<hd*.24&&z>0||z>hd*1.05?K(q.c1):A.clone();if(q.cc==='fleky')return Math.abs(p.x)>hd*.3&&z<hd*1.05?K(q.c1):A.clone();return A.clone()};
  M.add(sph(hd,18,14),'m',hc,0,0,0,0,0,0,.92,.9,1.08);M.add(weld(bend(tube([[0,-hd*.06,hd*.55,hd*.62],[0,-hd*.2,hd*.95,sw*1.18],[0,-hd*.26,hd+sn*.5,sw],[0,-hd*.28,hd+sn*.86,sw*.86],[0,-hd*.28,hd+sn,sw*.5]],12,12),v=>{v.x*=.92})),'m',hc);
  M.add(rbox(sw*1.45,sw*.34,sn*.82,sw*.15),'m',p=>hc(p).multiplyScalar(.72),0,-hd*.28-sw*.72,hd+sn*.42);M.add(rbox(sw*1.5,.006,sn*.8,.002),'m',0x1a0d0c,0,-hd*.28-sw*.5,hd+sn*.44);M.add(sph(sw*.5,10,8),'s',0x0c0c0e,0,-hd*.28+sw*.42,hd+sn*.98,0,0,0,1.1,.8,.8);
  for(const s of[-1,1]){const ex=s*hd*.46,ey=hd*.2,ez=hd*.88;M.add(sph(hd*.135,10,8),'s',0x2a1509,ex,ey,ez);M.add(sph(hd*.03,5,4),'e',0xffffff,ex+hd*.03,ey+hd*.05,ez+hd*.125);M.add(sph(hd*.17,10,6),'m',hc,ex,ey+hd*.07,ez-hd*.045,0,0,0,1.1,.7,.9);
    const ec=q.cc==='maska'||q.cc==='sedlo'?mix(q.c0,q.c1,.7):q.cc==='fleky'?q.c1:mix(q.c0,0,.12),E=q.el;
    if(q.ear==='up'){const e=loft([{z:0,w:E*.36,a:-.012,b:.012,r:.01},{z:E*.4,w:E*.33,a:-.01,b:.01,r:.008},{z:E*.8,w:E*.16,a:-.007,b:.007,r:.005},{z:E,w:E*.03,a:-.003,b:.003,r:.002}],2);M.add(e,'m',ec,s*hd*.56,hd*.62,-hd*.05,-H+.08,0,-s*.0,1);M.add(e,'m',0xc79a84,s*hd*.56,hd*.62+E*.08,-hd*.05+.009,-H+.08,0,0,.68,.5,.8)}
    else if(q.ear==='semi'){M.add(tube([[s*hd*.5,hd*.6,0,.03],[s*hd*.72,hd*.6+E*.8,.0,.022],[s*hd*.86,hd*.6+E*.7,E*.45,.006]],8,8),'m',ec)}
    else{const e=bend(tube([[0,0,0,E*.2],[s*E*.12,-E*.3,.01,E*.3],[s*E*.1,-E*.75,.02,E*.27],[s*E*.04,-E,.03,E*.06]],10,10),v=>{v.x*=1;v.x=v.x*.55;v.z=v.z});weld(e);M.add(e,'m',ec,s*hd*.86,hd*.52,-hd*.12)}}
  if(fl)M.fur(T(sph(hd,12,8),0,0,0,.92,.9,1.05),150,fl*.8,.014,mix(q.c0,0,.2),mix(q.c0,0xffffff,.12),{seed:5,up:.2,skip:v=>v.z>hd*.25,dir:[0,-.4,-.7]});
  /* nohy: přední rovné, zadní se zaúhlením */
  const lc=p=>q.cc==='sedlo'?mix(q.c0,0xd8b98a,.3):q.cc==='paleni'?mix(q.c0,q.c1,ss(-h*.25,-h*.55,p.y)):q.cc==='naprsenka'?mix(q.c0,q.c1,ss(-h*.35,-h*.6,p.y)):K(q.c0),w=q.lg,X0=c*.5;
  [[-X0,L*.62],[X0,L*.62],[-X0,-L*.86],[X0,-L*.86]].forEach(([x,z],i)=>{M.at('l'+i,x,h,z,'r');const bk=i>1,kr=Math.min(1,h/.4);M.add(tube(bk?[[0,c*.3,.03,w*.9],[0,c*.05,.03,w*1.75],[0,-h*.14,.035*kr,w*1.55],[0,-h*.42,.03*kr,w*1.05],[0,-h*.62,-.06*kr,w*.82],[0,-h*.9,-.03*kr,w*.8],[0,-h+w*.7,-.02*kr,w*.9]]:[[0,c*.32,0,w*.9],[0,c*.05,0,w*1.45],[0,-h*.12,-.01,w*1.3],[0,-h*.45,0,w],[0,-h*.88,0,w*.86],[0,-h+w*.7,.005,w*.95]],14,10),'m',lc);
    const pz=bk?-.02*kr:.005;M.add(sph(w*1.15,10,7),'m',lc,0,-h+w*.62,pz+w*.6,0,0,0,1,.6,1.35);for(const t of[-.45,.05,.5])M.add(sph(w*.4,6,5),'m',p=>lc(p),t*w*1.2,-h+w*.4,pz+w*1.75);if(bk&&fl)M.fur(tube([[0,.02,-.02,w*1.9],[0,-h*.3,.0,w*1.4]],5,8),70,fl*1.1,.016,mix(q.cc==='naprsenka'?q.c0:q.c0,0,.2),mix(q.c0,0xffffff,.15),{seed:i,up:.2,dir:[0,-.7,-.6]})});
  const[tl,tt,tf]=q.t;M.at('tail',0,yc+c*.42,-L-.02,'r',[q.tx,0,0]);const tg=tube([[0,.03,0,tt*1.25],[0,-tl*.35,-.0,tt],[0,-tl*.7,-.03,tt*.8],[0,-tl,-.07,tt*.25]],12,9),tc=q.cc==='sedlo'?0x3a2a1d:q.cc==='fleky'?q.c0:mix(q.c0,0,.08);M.add(tg,'m',tc);if(tf)M.fur(tg,320,.1,.016,mix(tc,0,.25),q.cc==='naprsenka'?0xe8e4dc:mix(tc,0xffffff,.2),{seed:9,up:.3})}),j=m.j;
  m.g.userData={r:j.r,head:j.head,tail:j.tail,legs:[j.l0,j.l1,j.l2,j.l3],tx:q.tx};return m.g};
return X})();
