/* Osobní auta (načítá se po modely.js a auta_data.js, nahrazuje MODELY.car). Vlastní tvary bez značek a log.
   Hotové tvary jsou v auta_data.js; počítá je auta_tvar.js (hra ho nenačítá). Lak = jeden materiál s lesklou vrstvou a odrazy okolí (barva auta uP), skla průhledná s odrazy a prasklinami.
   Přídí k +z, počátek na zemi. */
'use strict';
(()=>{const G=GFX,X=MODELY,PI=Math.PI,K=c=>new THREE.Color(c);
/* ===================== TYPY ===================== */
/* zf/zr předek/záď, W půl šířky, yb spodek, wz nápravy, r kolo, R podběh, S linie kapota–boky–záď, Y střecha, ws/hc pata čelního skla, wt/yt jeho vršek, rs/hr pata zadního skla, rt/yr vršek, Wb půl šířky skel dole, Wr nahoře, B/C sloupky, C1 sklon C sloupku, d0 přední hrana dveří, st styl předku, tl světla vzadu */
const T={
 hatch:{zf:2.0,zr:-1.98,W:.885,yb:.19,wz:[1.24,-1.28],r:.318,R:.354,S:[[-2,.96],[-1.5,.985],[-.5,.955],[.6,.925],[1.12,.91],[1.5,.87],[1.8,.805],[2.02,.71]],Y:[[-2,1.34],[-1.45,1.425],[-.4,1.475],[.35,1.445],[1,1.3]],ws:1.2,hc:.9,wt:.36,yt:1.42,rs:-1.9,hr:.98,rt:-1.56,yr:1.4,Wb:.805,Wr:.6,B:-.08,C:-1.18,C1:-1.02,d0:.92,st:0,sp:5},
 kombi:{zf:2.36,zr:-2.36,W:.915,yb:.175,wz:[1.45,-1.4],r:.335,R:.371,S:[[-2.36,.97],[-1.6,.985],[-.4,.945],[.7,.91],[1.25,.895],[1.7,.835],[2.1,.755],[2.38,.65]],Y:[[-2.36,1.36],[-1.8,1.42],[-.5,1.475],[.35,1.45],[1,1.31]],ws:1.36,hc:.895,wt:.42,yt:1.43,rs:-2.28,hr:.985,rt:-1.88,yr:1.4,Wb:.83,Wr:.615,B:-.05,C:-1.98,C1:-1.72,Q:-1.12,d0:1.06,st:1,sp:5,rail:1},
 sedan:{zf:2.32,zr:-2.34,W:.895,yb:.18,wz:[1.42,-1.36],r:.325,R:.361,S:[[-2.36,.925],[-2.1,1.0],[-1.75,1.02],[-1.2,.985],[-.4,.945],[.7,.91],[1.2,.895],[1.7,.83],[2.08,.75],[2.34,.65]],Y:[[-1.9,1.2],[-1.1,1.375],[-.4,1.44],[.35,1.42],[1,1.28]],ws:1.3,hc:.895,wt:.38,yt:1.4,rs:-1.78,hr:1.01,rt:-1.0,yr:1.36,Wb:.81,Wr:.6,B:-.08,C:-1.42,C1:-1.02,d0:1.02,st:1,sp:7,deck:1},
 suv:{zf:2.2,zr:-2.2,W:.935,yb:.26,wz:[1.36,-1.32],r:.365,R:.418,S:[[-2.2,1.1],[-1.5,1.13],[-.4,1.09],[.6,1.06],[1.15,1.045],[1.6,1.0],[1.95,.93],[2.22,.8]],Y:[[-2.2,1.52],[-1.7,1.6],[-.5,1.665],[.35,1.64],[1,1.5]],ws:1.24,hc:1.045,wt:.42,yt:1.62,rs:-2.12,hr:1.12,rt:-1.78,yr:1.58,Wb:.85,Wr:.655,B:-.06,C:-1.72,C1:-1.52,Q:-1.08,d0:.95,st:2,sp:5,clad:1,rail:1}};
T.lift=Object.assign({},T.sedan,{S:[[-2.36,.95],[-2.1,1.0],[-1.5,1.0],[-.4,.945],[.7,.91],[1.2,.895],[1.7,.83],[2.08,.75],[2.34,.65]],Y:[[-2.2,1.12],[-1.5,1.29],[-.9,1.4],[-.3,1.45],[.35,1.425],[1,1.29]],rs:-2.12,hr:1.0,rt:-1.12,yr:1.36,C:-1.5,C1:-1.15,sp:5});
T.starsi={zf:1.94,zr:-1.93,W:.815,yb:.22,wz:[1.2,-1.24],r:.287,R:.33,S:[[-1.95,.86],[-1.5,.9],[-.5,.89],[.6,.87],[1.05,.86],[1.5,.815],[1.8,.76],[1.96,.7]],Y:[[-1.9,1.3],[-1.4,1.37],[-.4,1.41],[.35,1.385],[1,1.26]],ws:1.1,hc:.86,wt:.36,yt:1.37,rs:-1.84,hr:.9,rt:-1.44,yr:1.35,Wb:.745,Wr:.58,B:-.05,C:-1.14,C1:-.98,d0:.86,st:3,sp:7,old:1};
T.mpv={zf:2.18,zr:-2.2,W:.9,yb:.2,wz:[1.4,-1.34],r:.325,R:.37,S:[[-2.2,.99],[-1.5,1.02],[-.4,.99],[.7,.965],[1.35,.95],[1.7,.9],[1.98,.81],[2.2,.69]],Y:[[-2.2,1.72],[-1.8,1.77],[-.5,1.81],[.5,1.77],[1.1,1.6]],ws:1.55,hc:.95,wt:.56,yt:1.74,rs:-2.16,hr:1.02,rt:-1.98,yr:1.72,Wb:.835,Wr:.7,B:.06,C:-1.92,C1:-1.82,Q:-1.1,d0:1.15,st:1,sp:7,rail:1};
T.van={zf:2.44,zr:-2.44,W:.955,yb:.22,wz:[1.58,-1.44],r:.335,R:.385,S:[[-2.44,1.1],[-1.2,1.1],[.7,1.08],[1.5,1.05],[1.95,.98],[2.25,.88],[2.46,.74]],Y:[[-2.44,1.9],[-1.6,1.95],[.2,1.95],[.9,1.91],[1.4,1.75]],ws:1.86,hc:1.05,wt:1.0,yt:1.88,rs:-2.42,hr:1.1,rt:-2.35,yr:1.88,Wb:.935,Wr:.845,B:.42,C:.42,C1:.42,d0:1.42,st:2,sp:7,van:1};

/* ===================== MATERIÁLY ===================== */
const NOV='float fR(vec3 v,vec3 n){return .085+.915*pow(1.-clamp(dot(v,n),0.,1.),5.);}\n';
const PRA='vec2 hh(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}float pra(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));float d=length(g+hh(n+g)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return 1.-smoothstep(.0,.07,b-a);}\n';
const lak=new Map();
function mLak(c,st){const k=c+'|'+st;let m=lak.get(k);if(m)return m;const C=K(c),l=C.r*.3+C.g*.59+C.b*.11,sat=Math.max(C.r,C.g,C.b)-Math.min(C.r,C.g,C.b);
  m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1,side:THREE.DoubleSide,shadowSide:THREE.BackSide});m.userData.sv={value:new THREE.Vector2(st?1:0,st===2?1.7:st?.5:0)};const met=l>.86||sat>.42?0:.42;
  m.onBeforeCompile=s=>{s.uniforms.uP={value:C.clone().multiplyScalar(l>.75?.77:.84)};s.uniforms.uM={value:met};s.uniforms.uSv=m.userData.sv;s.vertexShader='attribute vec4 a;attribute float sv;varying vec4 vA;varying float vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=a;vS=sv;');
    s.fragmentShader='varying vec4 vA;varying float vS;uniform vec3 uP;uniform float uM;uniform vec2 uSv;\n'+s.fragmentShader.replace('void main() {',NOV+'void main() {')
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uP,vA.x);float ven=gl_FrontFacing?1.:0.;if(ven<.5)diffuseColor.rgb=vec3(.055,.058,.065);')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=ven<.5?.95:vA.z;').replace('#include <metalnessmap_fragment>','float metalnessFactor=ven<.5?0.:mix(vA.y,uM,vA.x);')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*vS*(vColor.r>vColor.g*2.5?uSv.y:uSv.x);')
      .replace('#include <tonemapping_fragment>',`{float kk=vA.w*ven;if(kk>.01){vec3 vv=normalize(vViewPosition),R=inverseTransformDirection(reflect(-vv,normal),viewMatrix);float f=fR(vv,normal)*kk;vec3 ev=vec3(.6);
        #if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
        ev=textureCubeUV(envMap,R,.03).rgb;
        #endif
        gl_FragColor.rgb=gl_FragColor.rgb*(1.-f)+ev*f*1.25;
        #if NUM_DIR_LIGHTS>0
        float h=max(dot(normalize(directionalLights[0].direction+vv),normal),0.);gl_FragColor.rgb+=directionalLights[0].color*(pow(h,1400.)*2.2+pow(h,160.)*.16)*kk;
        #endif
        }}\n#include <tonemapping_fragment>`)};
  m.customProgramCacheKey=()=>'autolak';lak.set(k,m);return m}
let mS=null;function mSklo(){if(mS)return mS;mS=new THREE.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.06,transparent:true,depthWrite:false});
  mS.onBeforeCompile=s=>{s.vertexShader='attribute vec4 a;varying float vO,vC;varying vec3 vPo,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=a.z;vC=a.x;vPo=position;vNo=normal;');
    s.fragmentShader='varying float vO,vC;varying vec3 vPo,vNo;\n'+s.fragmentShader.replace('void main() {',NOV+PRA+'void main() {').replace('#include <tonemapping_fragment>',`{vec3 vv=normalize(vViewPosition),R=inverseTransformDirection(reflect(-vv,normal),viewMatrix);float f=min(1.,fR(vv,normal)*1.5+.02);vec3 ev=vec3(.6);
        #if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
        ev=textureCubeUV(envMap,R,.02).rgb;
        #endif
        vec3 su=vec3(0.);
        #if NUM_DIR_LIGHTS>0
        float h=max(dot(normalize(directionalLights[0].direction+vv),normal),0.);su=directionalLights[0].color*(pow(h,1800.)*3.);
        #endif
        float al=f+(1.-f)*vO;gl_FragColor=vec4((ev*f+vColor*vO*(1.-f)+su)/max(al,.001),min(1.,al+su.r*.5));if(vC>.02){vec2 q=abs(vNo.x)>.62?vPo.zy:vec2(vPo.x,vPo.y-vPo.z*.7);float k=max(pra(q*11.),pra(q*27.+3.)*.7)*smoothstep(.02,.45,vC);float b=vC*.16;gl_FragColor=vec4(mix(gl_FragColor.rgb,vec3(.86,.9,.92),max(k,b)),max(gl_FragColor.a,max(k*.85,b)));}}\n#include <tonemapping_fragment>`)};mS.customProgramCacheKey=()=>'autosklo';return mS}

/* ===================== ROZBALENÍ TVARŮ ===================== */
function roz(d){const u=i=>{const s=atob(d[i]),a=new Uint8Array(s.length);for(let k=0;k<s.length;k++)a[k]=s.charCodeAt(k);return a},pb=u(0),q=new Int8Array(u(1).buffer),k=u(2),xb=u(3),n=k.length,m=xb.length/2,x=new Uint16Array(m),PAL=AUTA_DATA.pal,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),A=new Float32Array(n*4),S=new Float32Array(n);
  for(let c=0;c<3;c++){let v=0;for(let i=0;i<n;i++){v=v+(pb[c*n+i]|pb[n*3+c*n+i]<<8)<<16>>16;P[i*3+c]=v/8000}}let hi=0;for(let i=0;i<m;i++){const d=xb[i]|xb[m+i]<<8;x[i]=hi-d;if(!d)hi++}
  for(let i=0;i<n;i++){let a=q[i*2]/127,b=q[i*2+1]/127,z=1-Math.abs(a)-Math.abs(b);if(z<0){const t=a;a=(1-Math.abs(b))*(t<0?-1:1);b=(1-Math.abs(t))*(b<0?-1:1)}const l=Math.hypot(a,b,z)||1;N[i*3]=a/l;N[i*3+1]=b/l;N[i*3+2]=z/l;const t=PAL[k[i]];C[i*3]=t[0];C[i*3+1]=t[1];C[i*3+2]=t[2];A[i*4]=t[3];A[i*4+1]=t[4];A[i*4+2]=t[5];A[i*4+3]=t[6];S[i]=t[7]}
  const g=new THREE.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s));f('position',P,3);f('normal',N,3);f('color',C,3);f('a',A,4);f('sv',S,1);g.setIndex(new THREE.BufferAttribute(x,1));g.computeBoundingSphere();return g}
/* stín vrhá hrubší tvar */let mT=null;const mStin=()=>mT||(mT=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,shadowSide:THREE.BackSide}));
/* ===================== HOTOVÉ AUTO ===================== */
const HOT=new Map(),dej=t=>{let h=HOT.get(t);if(!h){const d=AUTA_DATA[t];h={a:{O:roz(d.O),Z:roz(d.Z),sn:G.leto?null:roz(d.S),zn:d.zn},b:{O:roz(d.D)},k:roz(d.K),kl:roz(d.L),r:roz(d.R)};HOT.set(t,h)}return h};
X.autoT=T;X.autoDej=dej;X.autoLak=mLak;
X.car=(c,parked,typ)=>{typ=T[typ]?typ:'kombi';const p=T[typ],h=dej(typ),g=new THREE.Group(),kar=new THREE.Group(),lod=new THREE.LOD(),m=mLak(c,parked?0:1),q=(ge,mt,o,st)=>{const e=new THREE.Mesh(ge,mt);e.castShadow=!!st;e.receiveShadow=!!st;o.add(e);return e};
  const A=new THREE.Group(),B=new THREE.Group();const u=g.userData;u.lak=q(h.a.O,m,A,true);u.lak.castShadow=false;u.stin=q(h.b.O,mStin(),A,true);u.stin.receiveShadow=false;if(h.a.Z){u.sklo=q(h.a.Z,mSklo(),A);u.sklo.renderOrder=2}u.dal=q(h.b.O,m,B,true);u.ridic=q(h.r,m,A);u.ridic.visible=!parked;lod.addLevel(A,0);lod.addLevel(B,G.q===2?55:34);kar.add(lod);g.add(kar);if(parked&&h.a.sn)q(h.a.sn,m,kar,true);
  u.kap=[.36,p.S[3][1]+(p.van||typ==='mpv'?.4:.3),p.B-.02];u.kar=kar;u.typ=typ;u.barva=c;u.wheels=[];for(let i=0;i<4;i++){const s=i<2?-1:1,w=new THREE.Group(),l=new THREE.LOD(),a=new THREE.Group(),b=new THREE.Group();for(const[o,ge]of[[a,h.k],[b,h.kl]]){const e=q(ge,m,o,true);if(s<0)e.rotation.y=PI}l.addLevel(a,0);l.addLevel(b,G.q===2?40:26);w.add(l);w.position.set(s*(p.W-.125),p.r,p.wz[i%2?0:1]);g.add(w);u.wheels.push(w)}u.r=p.r;
  const z=h.a.zn,k=Math.floor(Math.random()*32);for(const[zz,y,ry]of[[z[0],z[1],0],[z[2],z[3],PI]]){const e=X.spz(k);e.position.set(0,y,zz);e.rotation.y=ry;A.add(e)}
  if(!parked)X.svetla(g,p.W*.68,.655+(p.S[p.S.length-1][1]-.655),p.zf-.09,p.zr+.02,1.35);return g};
})();
