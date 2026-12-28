/* Hra Jízda – den a noc podle hodin zařízení: výška slunce se počítá pro Lidečko a dnešní datum. Po západu se rozsvítí lampy, okna a světla aut, na nebi jsou hvězdy a měsíc.
   V pauze jde přepnout: podle hodin / pořád den / pořád noc. Načítá se po zvuk.js a před jizda.js. */
'use strict';
const DOBA=(()=>{const O={n:0,rez:'auto'},PI=Math.PI,R=PI/180,ss=GFX.ss,Q=SVET.Q,ZIM=!LETO;try{O.rez=localStorage.getItem('jizda-doba')||'auto'}catch(e){}
/* slunce: výška a azimut (od severu po směru hodin), stupně */
O.slunce=(d=new Date())=>{const n=d/864e5-10957.5,L=(280.46+.9856474*n)%360,g=(357.528+.9856003*n)*R,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R,de=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),H=((280.46061837+360.98564737*n+18.05)*R-ra),f=49.2*R;
  const h=Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H)),a=Math.atan2(-Math.sin(H),Math.tan(de)*Math.cos(f)-Math.sin(f)*Math.cos(H));return[h/R,a/R]};
const C=c=>new THREE.Color(c),D={haze:SVET.HAZE.clone(),z:SVET.sky.material.uniforms.z.value.clone(),hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity,mc:moon.color.clone(),mi:moon.intensity,sun:SVET.SUN.clone(),env:scene.environment},
  N={haze:C(ZIM?0x26324f:0x18243f),z:C(0x050a1a),hc:C(0x8ea4e0),hg:C(ZIM?0x5a6684:0x3f4a5c),hi:ZIM?.4:.38,mc:C(0xb4c6ff),mi:.34,moon:new THREE.Vector3(-70,72,-52).normalize()},S={haze:C(0xe2a883),z:C(0x5a6aa0),mc:C(0xffb27a)};let nenv=null;
/* ---------- okna: část jich v noci svítí ---------- */
const UN={value:0};winMat.onBeforeCompile=s=>{s.uniforms.noc=UN;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float sv;varying float vSv;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSv=sv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float noc;varying float vSv;').replace('#include <color_fragment>','#include <color_fragment>\nif(noc>.001){vec3 t=diffuseColor.rgb/max(vec3(.05),vColor);float o=step(1.-vSv,noc*.62);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-noc*.86),t*mix(vec3(1.05,.74,.4),vec3(1.05,.88,.62),fract(vSv*7.)),o*noc);}')};winMat.needsUpdate=true;
/* ---------- lampy: svítidlo, záře a světlo na zemi kolem hráče ---------- */
const NL=Q===2?150:Q===1?90:50,sv=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.04,.5),new THREE.MeshBasicMaterial({color:0xffeec8}),NL),zr=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),lampGlow,NL);
/* světlo na zemi podklad násobí (tráva zůstane zelená) */const svetM=(m,c)=>new THREE.MeshBasicMaterial({map:m,color:c,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneFactor,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16,fog:false}),PG=new THREE.PlaneGeometry(1,1);PG.rotateX(-PI/2);
const KTX=GFX.pixTex(96,96,(u,v,o)=>{const r=Math.min(1,Math.hypot(u-.5,v-.5)*2),q=1-r*r;o[0]=o[1]=o[2]=255*q*q*.95});const PM=svetM(KTX,0xffc890),kr=[0,1].map(()=>new THREE.InstancedMesh(PG,PM,NL)),SK=[sv,zr,...kr];SK.forEach((m,i)=>{m.frustumCulled=false;m.count=0;m.visible=false;m.renderOrder=i===1?8:i>1?6:0;scene.add(m)});
let lx=1e9,lz=1e9;const d=new THREE.Object3D(),_n=new THREE.Vector3(),_u=new THREE.Vector3(0,1,0);
function lampy(){const L=[];for(const[,l]of SVET.BL)for(const p of l)if(!p.pad){const r=Math.hypot(p[0]-P.x,p[1]-P.z);if(r<420)L.push([r,p])}L.sort((a,b)=>a[0]-b[0]);const n=Math.min(NL,L.length);for(let i=0;i<n;i++){const p=L[i][1],s=Math.sin(p[2]),c=Math.cos(p[2]),x=p[0]+s*1.02,z=p[1]+c*1.02,y=groundH(p[0],p[1]);d.scale.set(1,1,1);d.rotation.set(0,p[2],0);d.position.set(x,y+5.28,z);d.updateMatrix();sv.setMatrixAt(i,d.matrix);zr.setMatrixAt(i,d.matrix);
    const a=x+s*1.2,b=z+c*1.2;_n.set(groundH(a-3,b)-groundH(a+3,b),6,groundH(a,b-3)-groundH(a,b+3)).normalize();d.quaternion.setFromUnitVectors(_u,_n);d.position.set(a,groundH(a,b)+.12,b);d.scale.set(19,1,19);d.updateMatrix();for(const k of kr)k.setMatrixAt(i,d.matrix)}for(const m of SK){m.count=n;m.instanceMatrix.needsUpdate=true}}
O.lampy=()=>{lx=1e9};
/* ---------- světlomety hráčova auta ---------- */
let SP=null;const KU=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1,6,14),svetM(MODELY.kuzel(),0xbfb49c));m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m);return m});
function kuzel(v){const s=Math.sin(v.face),c=Math.cos(v.face),p=KU[0].geometry.attributes.position,z0=v.d.len/2+.2,L=27;for(let j=0;j<=14;j++)for(let i=0;i<=6;i++){const f=z0+L*(1-j/14),r=(i/6-.5)*17,x=v.x+s*f-c*r,z=v.z+c*f+s*r;p.setXYZ(j*7+i,x,groundH(x,z)+.13,z)}p.needsUpdate=true;KU[1].geometry=KU[0].geometry}
/* rozsvícení modelu (světla, koncovky) */
const rozsvit=(v,z)=>{if(v.svit===z)return;v.svit=z;const l=v.u.svt||(v.u.svt=[]);for(const o of l)o.visible=z};
let tt=0,tl=0,posl=null;
function nastav(){const now=new Date();let[h,a]=O.slunce(now);if(O.rez==='den'){h=38;a=150}else if(O.rez==='noc')h=-30;O.h=h;const n=1-ss(-7,3.5,h),w=Math.exp(-Math.pow((h-1)/5.5,2))*.9;O.n=n;
  const mix=(o,a,b,c,k)=>o.copy(a).lerp(b,n).lerp(c,k);mix(SVET.HAZE,D.haze,N.haze,S.haze,w*.62);scene.fog.color.copy(SVET.HAZE);mix(SVET.sky.material.uniforms.z.value,D.z,N.z,S.z,w*.5);hemi.color.copy(D.hc).lerp(N.hc,n);hemi.groundColor.copy(D.hg).lerp(N.hg,n);hemi.intensity=D.hi+(N.hi-D.hi)*n;
  mix(moon.color,D.mc,N.mc,S.mc,w*.7*(1-n));moon.intensity=n<.75?D.mi*(1-n/.75)*(1-w*.25)+N.mi*n/.75:N.mi;const u=SVET.sky.material.uniforms;u.k.value=n;
  /* směr slunce (světlo nejníž 17° nad obzorem, aby stíny nebyly nekonečné) */if(O.rez==='auto'){const y=h*R,b=a*R;SVET.SUN.set(Math.sin(b)*Math.cos(y),Math.sin(y),-Math.cos(b)*Math.cos(y))}else SVET.SUN.copy(D.sun);const m=GFX.moonDir;if(n>.75)m.copy(N.moon);else{m.copy(SVET.SUN);m.y=Math.max(m.y,.3);m.normalize()}
  if(n>.5!==posl){posl=n>.5;if(posl&&!nenv)try{nenv=GFX.envFor(renderer)}catch(e){}scene.environment=posl&&nenv?nenv:D.env}
  UN.value=ss(.25,.7,n);const z=n>.3;for(const q of SK)q.visible=z;PM.color.set(0xffc890).multiplyScalar(ss(.3,.75,n));if(JZH.PRC)JZH.PRC.noc(1-.62*n);
  if(z&&Q>0&&!SP){SP=new THREE.SpotLight(0xfff0d4,0,46,.52,.65,1.1);SP.castShadow=false;scene.add(SP,SP.target)}lx=1e9}
O.prepni=()=>{O.rez={auto:'den',den:'noc',noc:'auto'}[O.rez];try{localStorage.setItem('jizda-doba',O.rez)}catch(e){}nastav();O.popis()};
O.nastav=r=>{O.rez=r;nastav()};O.popis=()=>{const b=document.getElementById('bDoba');if(b)b.innerHTML=ik(O.rez==='auto'?'hodiny':O.rez==='den'?'slunce':'mesic',34)};
O.upd=dt=>{tt-=dt;if(tt<0){tt=20;nastav()}const z=O.n>.3,v=P.vuz;if(z&&Math.hypot(P.x-lx,P.z-lz)>25){lx=P.x;lz=P.z;lampy()}
  tl-=dt;if(tl<0){tl=.3;for(const q of VOZY)rozsvit(q,z&&(!!q.npc||q===v||!!q.ridic))}
  const s=z&&v&&v.druh!=='letadlo'&&v.druh!=='kolo';for(const k of KU)k.visible=s;if(s)kuzel(v);if(SP){SP.intensity=s?1.5*ss(.3,.7,O.n):0;if(s){const a=Math.sin(v.face),b=Math.cos(v.face),f=v.d.len/2;SP.position.set(v.x+a*f,v.y+1.1,v.z+b*f);SP.target.position.set(v.x+a*(f+14),groundH(v.x+a*(f+14),v.z+b*(f+14))+.3,v.z+b*(f+14))}}};
O.start=()=>{nastav();O.popis()};
return O})();
