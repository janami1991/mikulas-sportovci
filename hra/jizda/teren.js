/* Hra Jízda – velký svět po částech: země s leteckým snímkem, cesty, koleje, domy, ploty, stromy, lesy, lampy.
   Blízko hráče podrobně (staví se po kouskách, ať hra neseká), dál zjednodušeně. */
'use strict';
const SVET=(()=>{
const L=window.LID,Q=GFX.q,ZIMA=!LETO,CH=160,TS=L.ts,X0=L.x0,Z0=L.z0,NX=L.tx*TS/CH,NZ=L.tz*TS/CH,O={};
const RN=Q===2?3:2,RH=Q===2?300:Q===1?215:150,RT=Q===2?640:Q===1?430:270,VER=window.VERZE||'';   /* okruhy: země (počet čtverců), domy, stromy */
O.Q=Q;O.X0=X0;O.Z0=Z0;O.X1=X0+L.tx*TS;O.Z1=Z0+L.tz*TS;
/* ---------- světlo a nebe ---------- */
const HAZE=new THREE.Color(ZIMA?0xd3dde8:0xc3d7e8),SUN=new THREE.Vector3(-.55,.72,.42).normalize();
setDay(true,.0003);scene.background=null;scene.fog.color.copy(HAZE);camera.near=.4;camera.far=7500;camera.updateProjectionMatrix();
hemi.color.set(0xdcebff);hemi.groundColor.set(ZIMA?0xb9c2cf:0x8c8a68);hemi.intensity=ZIMA?.74:.7;moon.color.set(ZIMA?0xfff0dc:0xfff1d6);moon.intensity=ZIMA?.62:.86;lantern.intensity=0;scene.remove(lantern);
GFX.moonDir.copy(SUN);for(const l of GFX.pl||[])scene.remove(l);if(GFX.pl)GFX.pl.length=0;
{const c=moon.shadow.camera,R=GFX.shR=Q===2?62:34;c.left=c.bottom=-R;c.right=c.top=R;c.near=1;c.far=260;c.updateProjectionMatrix();moon.shadow.normalBias=.045;moon.shadow.bias=-.00008}
const sky=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{h:{value:HAZE},z:{value:new THREE.Color(ZIMA?0x7fa3cc:0x3f7fc4)},s:{value:SUN},t:{value:0},k:{value:0},m:{value:new THREE.Vector3(-70,72,-52).normalize()},n:{value:GFX.tex('house')}},
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 h,z,s;uniform float t,k;uniform vec3 m;uniform sampler2D n;float H(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(h,z,pow(min(1.,y*1.25),.55));
   float a=max(dot(v,s),0.);c+=vec3(1.,.85,.6)*(pow(a,900.)*1.4+pow(a,60.)*.16+pow(a,8.)*.07)*(1.-k);
   if(k>.01){vec3 g=v*95.,i=floor(g);float r=H(i);if(r>.991&&v.y>.02){vec3 o=vec3(H(i+1.3),H(i+2.7),H(i+5.1))*.6+.2;c+=vec3(.85,.9,1.)*smoothstep(.2,.02,length(fract(g)-o))*(.35+.65*H(i+9.))*smoothstep(.02,.3,v.y)*k*k;}
    float b=dot(v,m);c+=vec3(.5,.6,.85)*(pow(max(b,0.),260.)*.45+pow(max(b,0.),22.)*.13)*k;vec3 e=v*60.;c=mix(c,vec3(.95,.96,.92)*(.86+.14*sin(e.x*3.+sin(e.y*4.))*sin(e.z*3.7)),smoothstep(.99915,.99935,b)*k);}
   if(v.y>.03){vec2 q=v.xz/(v.y+.12)*.09+vec2(t*.0006,0.);float m=texture2D(n,q).b*.6+texture2D(n,q*2.7+.3).b*.28+texture2D(n,q*7.).b*.12;float q2=smoothstep(${ZIMA?'.40,.70':'.50,.72'},m)*smoothstep(.03,.2,v.y);c=mix(c,mix(vec3(.8,.84,.9),vec3(1.),smoothstep(.45,.8,m))*mix(vec3(1.),vec3(.10,.13,.22),k),q2*mix(.82,.5,k));}
   gl_FragColor=vec4(c,1.);}`}));O.sky=sky;O.HAZE=HAZE;O.SUN=SUN;sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);if(GFX.sky)GFX.sky.visible=false;
/* odrazy na laku a sklech: denní obloha, obzor s kopci, tráva / sníh */
{const s=new THREE.Scene(),g=new THREE.SphereGeometry(20,32,24),c=[],p=g.attributes.position,z=new THREE.Color(ZIMA?0x7fa3cc:0x4a86c8),h=new THREE.Color(0xeaf2fa),d=new THREE.Color(ZIMA?0xb9c2cc:0x55664a),e=new THREE.Color(ZIMA?0x5c6670:0x3b4b33),k=new THREE.Color();
 for(let i=0;i<p.count;i++){const y=p.getY(i)/20,a=Math.atan2(p.getX(i),p.getZ(i)),q=.06+.05*Math.sin(a*3+1)+.03*Math.sin(a*7);if(y>q)k.copy(h).lerp(z,Math.min(1,Math.pow((y-q)*1.5,.6))).multiplyScalar(1.02);else if(y>-.04)k.copy(e);else k.copy(e).lerp(d,Math.min(1,-y*3)).multiplyScalar(.75);c.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const b=(x,y,z,r,o)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),new THREE.MeshBasicMaterial({color:o}));m.position.set(x,y,z);s.add(m)};b(SUN.x*17,SUN.y*17,SUN.z*17,1.5,0xffffff);b(9,9,-9,2.4,0xffffff);b(-8,8,-10,2,0xf4f8ff);b(4,11,11,2.2,0xf8fbff);
 try{const pm=new THREE.PMREMGenerator(renderer);GFX.env=scene.environment=pm.fromScene(s,.015).texture;pm.dispose()}catch(q){console.warn('odrazy',q)}}
/* ---------- textury země ---------- */
const TL=new THREE.TextureLoader(),AN=Math.min(Q===2?8:4,renderer.capabilities.getMaxAnisotropy()),tex=u=>{const t=TL.load('jizda/orto/'+u+'.jpg?v='+VER);t.anisotropy=AN;return t};
const T0=tex('vse'),SINK={value:new THREE.Vector4(1e9,1e9,-1e9,-1e9)},RTU={value:RT},CEN={value:new THREE.Vector3()},NOI={value:GFX.tex('house')};
/* povrch zblízka: R drobná tráva / zrno, G trsy, B skvrny */
const GTX={value:(()=>{const a=GFX.tileNoise(71),b=GFX.tileNoise(72),c=GFX.tileNoise(73);return GFX.pixTex(Q?512:256,Q?512:256,(u,v,o)=>{const x=a(u,v,60,44,2),y=a(u+.31,v+.17,150,110,2),z=b(u,v,17,17,3);o[0]=255*clamp((x*.45+y*.55-.5)*3.8+.5,0,1);o[1]=255*clamp((z-.5)*2.6+.5,0,1);o[2]=255*c(u,v,5,5,4)})})()};GTX.value.anisotropy=AN;
/* trávník u domů: v leteckém snímku jsou zahrady často přepálené do béžova; maska po 6 m říká, kde je u domu tráva (ne u velkých hal a dvorů) */
const GMS=6,GMW=Math.ceil((O.X1-X0)/GMS),GMH=Math.ceil((O.Z1-Z0)/GMS),GMD=new Uint8Array(GMW*GMH),GMT=new THREE.DataTexture(GMD,GMW,GMH,THREE.LuminanceFormat);GMT.minFilter=GMT.magFilter=THREE.LinearFilter;GMT.unpackAlignment=1;const GMK={value:GMT},GMB={value:new THREE.Vector4(X0,Z0,1/(GMW*GMS),1/(GMH*GMS))};
function travniky(){const F=(x,z,R,f)=>{const i0=Math.floor((x-R-X0)/GMS),i1=Math.floor((x+R-X0)/GMS),j0=Math.floor((z-R-Z0)/GMS),j1=Math.floor((z+R-Z0)/GMS);for(let j=Math.max(0,j0);j<=Math.min(GMH-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(GMW-1,i1);i++){const d=Math.hypot(X0+(i+.5)*GMS-x,Z0+(j+.5)*GMS-z);if(d<R)f(j*GMW+i,d/R)}},pl=b=>{let a=0;const P=b.p;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return Math.abs(a/2)};
  for(const b of B)if(b.adr&&pl(b)<330)F(b.cx,b.cz,46,(k,d)=>{GMD[k]=Math.max(GMD[k],255*Math.min(1,(1-d)*2.2))});for(const b of B){const a=pl(b);if(a>=330)F(b.cx,b.cz,Math.sqrt(a)*.75+20,(k,d)=>{GMD[k]*=Math.min(1,Math.max(0,d*3-2))})}GMT.needsUpdate=true}
O.trava=(x,z)=>{const i=Math.floor((x-X0)/GMS),j=Math.floor((z-Z0)/GMS);return i<0||j<0||i>=GMW||j>=GMH?0:GMD[j*GMW+i]/255};
/* kind: 0 zem blízko, 1 zem daleko (pod blízkou se propadne), 2 koruny lesa z dálky (u hráče se propadnou a nahradí je stromy) */
const TRG=ZIMA?'':'float gm=texture2D(uGm,(vWP.xz-uGb.xy)*uGb.zw).r;if(gm>.01){float l1=dot(oC,vec3(.3,.59,.11)),ge=smoothstep(.0,.07,oC.g-max(oC.r,oC.b));oC=mix(oC,mix(vec3(.36,.47,.21),vec3(.47,.55,.29),n2.g)*(.72+.6*min(l1,.62)),gm*.88*(1.-ge));}';
function gMat(map,kind){const m=new THREE.MeshLambertMaterial({map});if(kind===0)m.extensions={shaderTextureLOD:true};m.onBeforeCompile=s=>{s.uniforms.uN=NOI;s.uniforms.uG=GTX;s.uniforms.uSk=SINK;s.uniforms.uRT=RTU;s.uniforms.uC=CEN;s.uniforms.uGm=GMK;s.uniforms.uGb=GMB;
  s.vertexShader='varying vec3 vWP;varying vec2 vGU,vGV;uniform vec4 uSk;uniform float uRT;uniform vec3 uC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWP=(modelMatrix*vec4(position,1.)).xyz;vGU=vWP.xz*.32-floor(uC.xz*.32);vGV=vWP.xz*.047-floor(uC.xz*.047);'+
    (kind===1?'if(vWP.x>uSk.x+1.&&vWP.z>uSk.y+1.&&vWP.x<uSk.z-1.&&vWP.z<uSk.w-1.)transformed.y-=14.;':kind===2?'{float q=distance(vWP.xz,uC.xz);transformed.y-=26.*(1.-smoothstep(uRT-70.,uRT-10.,q));}':''));
  s.fragmentShader='varying vec3 vWP;varying vec2 vGU,vGV;uniform sampler2D uN,uG,uGm;uniform vec4 uGb;uniform vec3 uC;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 oS=texture2D(map,vUv).rgb,oB=${kind===0?'texture2DLodEXT(map,vUv,3.)':'oS'}.rgb,g1=texture2D(uG,vGU).rgb,g2=texture2D(uG,vGV+.3).rgb;float dC=distance(vWP,uC);vec3 n1=texture2D(uN,vWP.xz*.9).rgb,n2=texture2D(uN,vWP.xz*.13).rgb,n3=texture2D(uN,vWP.xz*.031).rgb;
   float kB=${kind===0?'1.-smoothstep(20.,170.,dC)':'0.'};vec3 oC=mix(oS,oB,kB);${kind===2?'':'{/* stíny a přepaly ze snímku pryč: tmavá modrá = zem ve stínu, bílá = světlá plocha */ float l0=dot(oC,vec3(.3,.59,.11)),bl=smoothstep(-.035,.035,oC.b-oC.g*.97),dk=1.-smoothstep(.2,.44,l0);vec3 le=mix(vec3(.30,.35,.19),vec3(.40,.40,.33),smoothstep(.12,.34,l0))*(.78+.9*l0);oC=mix(oC,le,max(bl*dk,(1.-smoothstep(.05,.2,l0))*.75));float cy=smoothstep(0.,.05,min(oC.g,oC.b)-oC.r*1.02)*smoothstep(-.06,.02,oC.b-oC.g*.95);oC=mix(oC,vec3(.98,1.03,.76)*dot(oC,vec3(.3,.59,.11)),cy*.9);oC.b=mix(min(oC.b,oC.g*.8),oC.b,smoothstep(.5,.66,l0));float hi=smoothstep(.62,.95,l0);oC=mix(oC,vec3(.62,.60,.54)*(.92+.12*l0),hi*.7);'+TRG+'}'}float lu=dot(oC,vec3(.3,.59,.11));
   `+(ZIMA?`vec3 sn=vec3(.86,.895,.95)*(.9+.12*n2.r+.1*n3.g);${kind===2?'oC=mix(vec3(.12,.17,.16)+lu*.35,sn*.8,.32+.35*n2.r);':'float f=smoothstep(.12,.34,lu);oC=mix(sn*vec3(.70,.73,.78),sn,f)*(1.+(.10*(g1.r-.5)+.10*(g1.g-.5))*kB);'}`
    :`${kind===2?'oC*=.9+.35*(n2.r-.5);':'float gg=smoothstep(.0,.05,oC.g-max(oC.r,oC.b));float lb=clamp(lu*1.05,.16,.62);vec3 tr=mix(vec3(.62,.86,.36),vec3(.86,.9,.5),g2.b*.7)*lb*1.22;vec3 gr=mix(oC,tr,.62);gr*=(.84+.32*g1.r)*(.91+.18*g1.g)*(.86+.28*g2.g);gr=mix(gr,gr*vec3(1.16,1.05,.8),smoothstep(.45,.8,g2.b)*.7);oC=mix(oC*(.93+.14*n2.r),gr,kB*(.72+.28*gg));'}`)+`diffuseColor.rgb*=oC;`)};
  m.customProgramCacheKey=()=>'jz'+kind+ZIMA;return m}
const gz=(x,z)=>gyRaw(x,z)-H0;
function geo(P,N,U,I){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(U)g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(I)g.setIndex(I);if(!N)g.computeVertexNormals();return g}
const nrm=(x,z,h)=>{const a=h(x-6,z)-h(x+6,z),b=h(x,z-6)-h(x,z+6),l=Math.hypot(a,12,b);return[a/l,12/l,b/l]};
/* ---------- výška korun lesa ---------- */
const LK=(()=>{const b=atob(L.les.d),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a})(),LNX=L.les.nx,LNZ=L.les.nz;
const les=(i,j)=>i<0||j<0||i>=LNX||j>=LNZ?0:LK[j*LNX+i];
/* vlastní pozemky vesnice (stromy podle domů) */
const VL=new Uint8Array(LNX*LNZ);for(let j=0;j<LNZ;j+=2)for(let i=0;i<LNX;i+=2){const v=JZ_OWN(X0+i*10+10,Z0+j*10+10,95)?1:0;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])if(i+a<LNX&&j+b<LNZ)VL[(j+b)*LNX+i+a]=v}
/* ---------- daleká země a lesy ---------- */
const TILES=[];
for(let j=0;j<L.tz;j++)for(let i=0;i<L.tx;i++){const x0=X0+i*TS,z0=Z0+j*TS,n=TS/20,P=[],N=[],U=[],I=[];
  for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){const x=x0+a*20,z=z0+b*20;P.push(x,gz(x,z)-.25,z);N.push(...nrm(x,z,gz));U.push((x-X0)/(L.tx*TS),1-(z-Z0)/(L.tz*TS))}
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){const p=b*(n+1)+a,q=p+1,r=p+n+1;I.push(p,r,q,q,r,r+1)}
  const t={i,j,x:x0+TS/2,z:z0+TS/2,x0,z0,mat:null,tex:null,near:null},g=geo(P,N,U,I);t.far=new THREE.Mesh(g,null);t.uvO=g.attributes.uv;t.uvT=new THREE.Float32BufferAttribute(U.map((_,k)=>{const v=k>>1,x=P[v*3],z=P[v*3+2];return k&1?1-(z-z0)/TS:(x-x0)/TS}),2);t.far.matrixAutoUpdate=false;scene.add(t.far);
  /* les */{const m=48,P=[],U=[],U2=[],I=[],h=new Float32Array((m+1)*(m+1)),i0=i*48,j0=j*48;let any=false;
    for(let b=0;b<=m;b++)for(let a=0;a<=m;a++){let s=0,c=0;for(const[u,v]of[[0,0],[-1,0],[0,-1],[-1,-1]]){const k=les(i0+a+u,j0+b+v)&127;if(k){s+=k;c++}}h[b*(m+1)+a]=c>=3?s/c:0}
    const id=new Map(),V=(a,b)=>{const k=b*(m+1)+a;let q=id.get(k);if(q===undefined){q=P.length/3;id.set(k,q);const x=x0+a*10,z=z0+b*10,H=h[k];P.push(x,gz(x,z)+(H?H*.86+((a*7+b*13+i*3)%5-2)*.5:-.8),z);U.push((x-X0)/(L.tx*TS),1-(z-Z0)/(L.tz*TS));U2.push((x-x0)/TS,1-(z-z0)/TS)}return q};
    for(let b=0;b<m;b++)for(let a=0;a<m;a++){const k=b*(m+1)+a,c=(h[k]>0)+(h[k+1]>0)+(h[k+m+1]>0)+(h[k+m+2]>0);if(c<1)continue;any=true;const p=V(a,b),q=V(a+1,b),r=V(a,b+1),s=V(a+1,b+1);(a+b)%2?I.push(p,r,q,q,r,s):I.push(p,r,s,p,s,q)}
    if(any){const g=geo(P,null,U,I);t.les=new THREE.Mesh(g,null);t.lO=g.attributes.uv;t.lT=new THREE.Float32BufferAttribute(U2,2);t.les.matrixAutoUpdate=false;scene.add(t.les)}}
  TILES.push(t)}
const MF0=gMat(T0,1),ML0=gMat(T0,2);for(const t of TILES){t.far.material=MF0;if(t.les)t.les.material=ML0}
const tileAt=(x,z)=>TILES[clamp(Math.floor((z-Z0)/TS),0,L.tz-1)*L.tx+clamp(Math.floor((x-X0)/TS),0,L.tx-1)];
/* podrobný snímek dlaždice: načte se do okruhu RTX, dál se zahodí */
const RTX=Q===2?1500:Q===1?1000:700;
function tileTex(px,pz){let load=0;for(const t of TILES){const d=Math.max(Math.abs(t.x-px),Math.abs(t.z-pz))-TS/2;
    if(d<RTX&&!t.tex&&load<4){load++;t.tex='…';const q=TL.load('jizda/orto/'+t.i+'_'+t.j+'.jpg?v='+VER,()=>{q.anisotropy=AN;t.tex=q;t.mn=gMat(q,0);t.mf=gMat(q,1);t.ml=gMat(q,2);t.far.geometry.setAttribute('uv',t.uvT);t.far.material=t.mf;if(t.les){t.les.geometry.setAttribute('uv',t.lT);t.les.material=t.ml}for(const c of CS.values())if(c.t===t&&c.g)c.g.material=t.mn},undefined,()=>{t.tex=null})}
    else if(d>RTX+700&&t.tex&&t.tex!=='…'){t.far.geometry.setAttribute('uv',t.uvO);t.far.material=MF0;if(t.les){t.les.geometry.setAttribute('uv',t.lO);t.les.material=ML0}t.tex.dispose();t.mn.dispose();t.mf.dispose();t.ml.dispose();t.tex=null}}}
/* potoky jen tam, kde je jemná zem s korytem (dál jsou vidět na snímku) */
VODA_M.material.onBeforeCompile=s=>{s.uniforms.uSk=SINK;s.vertexShader='uniform vec4 uSk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nif(position.x<uSk.x||position.z<uSk.y||position.x>uSk.z||position.z>uSk.w)transformed.y-=6.;')};if(LETO)VODA_M.material.emissive.set(0x0c1f26);
/* nádrže */
for(const v of L.voda){let y=1e9;for(const p of v.p)y=Math.min(y,gz(p[0],p[1]));const s=new THREE.Shape(v.p.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:ZIMA?0xb9c9d8:0x35566a,specular:0x99aabb,shininess:80}));m.position.y=y+.35;scene.add(m)}

/* ---------- rozdělení věcí do čtverců 160 m ---------- */
const ck=(x,z)=>Math.floor((x-X0)/CH)+','+Math.floor((z-Z0)/CH),bucket=()=>{const m=new Map();m.add=(k,v)=>{let l=m.get(k);if(!l)m.set(k,l=[]);l.push(v)};return m};
const BR=bucket(),BB=bucket(),BO=bucket(),BK=bucket(),BL=bucket();
/* cesty: kusy po ~50 m, dělí se uprostřed rovného úseku (navazují bez spáry) */
const kusy=r=>{const p=r.p;let cur=[p[0]],len=0;const flush=e=>{if(e)cur.push(e);if(cur.length>1){const m=cur[Math.floor(cur.length/2)],a=cur[0];BR.add(ck((m[0]+a[0])/2,(m[1]+a[1])/2),{p:cur,w:r.w,t:r.t})}cur=e?[e]:[];len=0};
  for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/50));for(let k=0;k<n;k++){const f0=k/n,f1=(k+1)/n,mid=(f0+f1)/2,s=l/n;if(len+s>45&&s>1)flush([a[0]+(b[0]-a[0])*mid,a[1]+(b[1]-a[1])*mid]);len+=s;if(k<n-1)cur.push([a[0]+(b[0]-a[0])*f1,a[1]+(b[1]-a[1])*f1])}cur.push(b)}flush()};for(const r of M.r)if(r.t!=='footway')kusy(r);
for(const s of RPS)BK.add(ck((s.ax+s.bx)/2,(s.az+s.bz)/2),s);
makeB();if(LETO)travniky();
for(const b of B)BB.add(ck(b.cx,b.cz),b);
/* ---------- domy z dálky ---------- */
const DK=new THREE.Color(0x232c38);
function lowHouse(b,gb){const R0=b._R=roofInfo(b),LR=b._RS||(R0?[R0]:[]),wall=wallColor(b),roof=roofColor(b),base=b.gmin-.5,top=b.top,n=b.p.length;
  for(let i=0;i<n;i++){const E=edgeOf(b,i),h0=top,A=[E.ax,base,E.az],D=[E.bx,base,E.bz];gbQuad(gb,A,D,[E.bx,h0,E.bz],[E.ax,h0,E.az],wall);
    if(Q>0)for(const w of wallWins(b,i,E,null)){if(w.y>b.h)continue;const x=E.ax+E.dx*w.x+E.nx*.06,z=E.az+E.dz*w.x+E.nz*.06,a=w.w/2,y=b.y0+w.y,c=w.h/2;gbQuad(gb,[x-E.dx*a,y-c,z-E.dz*a],[x+E.dx*a,y-c,z+E.dz*a],[x+E.dx*a,y+c,z+E.dz*a],[x-E.dx*a,y+c,z-E.dz*a],DK)}}
  if(!LR.length||LR.some(R=>R.part)){const f=THREE.ShapeUtils.triangulateShape(b.p.map(p=>new THREE.Vector2(p[0],p[1])),[]);for(const t of f)gbTri(gb,...t.map(k=>[b.p[k][0],top+.02,b.p[k][1]]),roof)}
  for(const R of LR){const c=R.cr?new THREE.Color(R.cr):roof,W=(u,v,y)=>[R.cx+R.ux*u+R.vx*v,R.y+y+plY(R.pl,R.cx+R.ux*u+R.vx*v,R.cz+R.uz*u+R.vz*v),R.cz+R.uz*u+R.vz*v],{u0,u1,v0,v1,vm,k,rh}=R;
    if(R.st==='u'){gbQuad(gb,W(u0,v0,0),W(u0,v1,rh),W(u1,v1,rh),W(u1,v0,0),c);continue}
    const a=W(u0+k,vm,rh),d=W(u1-k,vm,rh);gbQuad(gb,W(u0,v0,0),a,d,W(u1,v0,0),c);gbQuad(gb,W(u1,v1,0),d,a,W(u0,v1,0),c);
    if(k){gbTri(gb,W(u0,v1,0),a,W(u0,v0,0),c);gbTri(gb,W(u1,v0,0),d,W(u1,v1,0),c)}else{const g=R.og||0,o=R.oe||0;for(const[u,s]of[[u0+g,1],[u1-g,-1]]){gbTri(gb,W(u,v0+o,0),W(u,vm,rh-.12),W(u,v1-o,0),wall)}}}}
const LOW=new Map();
for(const[k,l]of BB){const gb=GB();for(const b of l)if(PAM.je(b))scene.add(PAM.stavba(b));else lowHouse(b,gb);if(!gb.p.length)continue;const m=gbMesh(gb,MAT.house);m.matrixAutoUpdate=false;scene.add(m);LOW.set(k,m)}
/* dveře domů (cestičky, ploty s brankou) */
for(const b of B)if(b.adr||doorDrawn(b))b.door=doorOf(b);
/* stromy a lampy mimo cesty (i mimo cesty nakreslené v editoru) */
CG4=null;{const T=[];for(const t of M.trees){const f=stromFix(t[0],t[1],t[2]);if(f)T.push(f[0]===t[0]&&f[1]===t[1]?t:[f[0],f[1],t[2],t[3]])}O.vynech=M.trees.length-T.length;O.posun=T.filter(t=>!M.trees.includes(t)).length;M.trees=T;M.lamps=M.lamps.map(p=>volnyBod(p[0],p[1],.15,1,3)).filter(Boolean)}
for(const s of[PAM.skaly(),PAM.areal()])if(s)scene.add(s);
O.objs=objsEff();OBJEFF=O.objs;buildCollision();
/* chodníky na kraj silnice; společné konce zůstanou spojené */{CHP=null;const N=new Map(),H=new Set(),K=q=>Math.round(q[0]*2)+','+Math.round(q[1]*2),V=[];for(const r of M.r)if(r.t!=='footway')for(const q of r.p)H.add(K(q));for(const r of M.r)if(r.t==='footway'){const p=chodVid(r);if(p!==r.p){for(const[q,i]of[[r.p[0],0],[r.p[r.p.length-1],p.length-1]]){const k=K(q);if(H.has(k))p[i]=q;else if(N.has(k))p[i]=N.get(k);else N.set(k,p[i])}}V.push([r,p])}
 for(const[r,p]of V){if(p===r.p)for(const i of[0,p.length-1]){const q=N.get(K(p[i]));if(q){if(p===r.p)r.p=p.slice();r.p[i]=q}}else r.p=p;kusy(r)}}
for(const o of O.objs){const p=o.p?o.p[Math.floor(o.p.length/2)]:[o.x,o.z];BO.add(ck(p[0],p[1]),o)}
/* cestičky ke dveřím */
for(const b of B){const p=cestaVid(b);if(p&&p.p.length>1)BR.add(ck(p.p[0][0],p.p[0][1]),{p:p.p,w:p.w,t:'dv'})}
/* lampy: vesnice podle mapy stran, okolí podél ulic */
{const LP=M.lamps.slice(),TT=['primary','secondary','tertiary','residential','unclassified','living_street'];
 for(const r of M.r){if(!TT.includes(r.t))continue;let acc=20;for(let i=1;i<r.p.length;i++){const[ax,az]=r.p[i-1],[bx,bz]=r.p[i],l=Math.hypot(bx-ax,bz-az);if(l<.1)continue;while(acc<l){const f=acc/l,x=ax+(bx-ax)*f-(bz-az)/l*(r.w/2+1.2),z=az+(bz-az)*f+(bx-ax)/l*(r.w/2+1.2);acc+=40;if(JZ_OWN(x,z))continue;let nb=0;for(const b of near(x,z))nb++;if(nb&&!onRoad(x,z)&&!insideAny(x,z,.6))LP.push([x,z])}acc-=l}}
 for(const p0 of LP){const p=lampaOk(p0);if(!p)continue;let bd=60,rx=0,rz=1;for(const s of RDG.get(Math.floor(p[0]/RDC)+','+Math.floor(p[1]/RDC))||[]){if(FOOT.includes(s.r.t))continue;const t=clamp((p[0]-s.ax)*s.ux+(p[1]-s.az)*s.uz,0,s.l),dx=s.ax+s.ux*t-p[0],dz=s.az+s.uz*t-p[1],d=Math.hypot(dx,dz);if(d<bd&&d>.05){bd=d;rx=dx/d;rz=dz/d}}const lq=[p[0],p[1],Math.atan2(rx,rz)];BL.add(ck(p[0],p[1]),lq);KOL_O={k:'sloup',l:lq};addCirc(p[0],p[1],.14);KOL_O=null}}O.BL=BL;
/* ---------- jemná zem u hráče ---------- */
const FS=new Map();   /* buňky 10 m, které potřebují jemnou síť */
{const S=10,put=(x0,z0,x1,z1,n)=>{for(let i=Math.floor((x0-X0)/S);i<=Math.floor((x1-X0)/S);i++)for(let j=Math.floor((z0-Z0)/S);j<=Math.floor((z1-Z0)/S);j++){const k=j*4096+i;if((FS.get(k)||0)<n)FS.set(k,n)}};
 for(const s of RDS){const bx=s.ax+s.ux*s.l,bz=s.az+s.uz*s.l,m=s.hw+4;put(Math.min(s.ax,bx)-m,Math.min(s.az,bz)-m,Math.max(s.ax,bx)+m,Math.max(s.az,bz)+m,Q===2?5:3)}
 /* cestičky k domům a vjezdy: jemná síť, ať neprosvítá zem */{const J=(p,w)=>{for(let i=1;i<p.length;i++){const m=w/2+1.5;put(Math.min(p[i-1][0],p[i][0])-m,Math.min(p[i-1][1],p[i][1])-m,Math.max(p[i-1][0],p[i][0])+m,Math.max(p[i-1][1],p[i][1])+m,Q===2?5:3)}};for(const b of B){const p=cestaVid(b);if(p&&p.p.length>1)J(p.p,p.w||1.5)}for(const v of PAM.vjezdy())J(v.p,v.w)}
 for(const s of RPS)put(Math.min(s.ax,s.bx)-RP_R-2,Math.min(s.az,s.bz)-RP_R-2,Math.max(s.ax,s.bx)+RP_R+2,Math.max(s.az,s.bz)+RP_R+2,5);
 for(const q of PODJ){const R=q.R+q.hw+q.dep+4;put(q.x-R,q.z-R,q.x+R,q.z+R,5)}
 for(const s of WS)for(let k=0,n=Math.ceil(Math.hypot(s.bx-s.ax,s.bz-s.az)/8);k<=n;k++){const x=s.ax+(s.bx-s.ax)*k/n,z=s.az+(s.bz-s.az)*k/n,m=s.R+2;put(x-m,z-m,x+m,z+m,Q===2?8:5)}}
/* pod cestičkou a vjezdem je kreslená zem o kousek níž, ať neprosvítá */
function dvSink(x,z){let k=9;for(const s of CG4.get(Math.floor(x/CGC)+','+Math.floor(z/CGC))||[]){if(s[5]!==2)continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);k=Math.min(k,Math.hypot(x-q[0],z-q[1])-s[4])}return k<.25?.13:k<1.5?.13*(1.5-k)/1.25:0}
function*ground(c){const S=10,n=CH/S,P=[],I=[],C=[],SK=[],i0=c.i*n,j0=c.j*n,t=c.t;
  const h=(x,z)=>gy(x,z);
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const k=FS.get((j0+j)*4096+i0+i)||1,sb=Q===2?k:Math.min(k,3),x0=c.x0+i*S,z0=c.z0+j*S,o=P.length/3,w=sb+1;
      for(let b=0;b<=sb;b++)for(let a=0;a<=sb;a++){const x=x0+a*S/sb,z=z0+b*S/sb,v=k>1?carve(x,z):0;P.push(x,k>1?h(x,z)-v-(v<.05?Math.max(roadSink(x,z),dvSink(x,z),PAM.ponor(x,z)):0):gz(x,z),z);const q=1-Math.min(1,v/1.2)*.45;C.push(q,q*.97,q*.9)}
      for(let b=0;b<sb;b++)for(let a=0;a<sb;a++){const p=o+b*w+a;I.push(p,p+w,p+1,p+1,p+w,p+w+1)}
      /* zástěrka proti škvírám mezi hrubou a jemnou sítí */
      if(sb>1||i===0||j===0||i===n-1||j===n-1){const e=[];for(let a=0;a<=sb;a++)e.push(o+a);for(let b=1;b<=sb;b++)e.push(o+b*w+sb);for(let a=sb-1;a>=0;a--)e.push(o+sb*w+a);for(let b=sb-1;b>=0;b--)e.push(o+b*w);SK.push(e)}}
    if(j%4===3)yield}
  /* normály jen z povrchu, zástěrka je převezme (jinak by dělala stíny na hranách) */const g0=geo(P,null,null,I);GFX.weld(g0);yield;const NN=Array.from(g0.attributes.normal.array);for(const e of SK){const s=P.length/3;for(const q of e){P.push(P[q*3],P[q*3+1]-1.2,P[q*3+2]);NN.push(NN[q*3],NN[q*3+1],NN[q*3+2])}for(let q=1;q<e.length;q++)I.push(e[q-1],e[q],s+q-1,e[q],s+q,s+q-1)}yield;
  const g=geo(P,NN,null,I),nv=P.length/3,U=new Float32Array(nv*2);for(let k=0;k<nv;k++){U[k*2]=(P[k*3]-t.x0)/TS;U[k*2+1]=1-(P[k*3+2]-t.z0)/TS}g.setAttribute('uv',new THREE.BufferAttribute(U,2));
  yield;c.g=new THREE.Mesh(g,t.mn||c.pm);c.g.receiveShadow=true;c.g.matrixAutoUpdate=false;c.grp.add(c.g);
  /* cesty */const R=BR.get(c.k)||[],f=t=>R.filter(r=>t.includes(r.t)),add=(l,w,tl,m,o)=>{if(l.length)c.grp.add(roadMesh(l,w,tl,m,o))};
  add(f(['footway','steps']),r=>Math.max(1.5,r.w)+.3,2,MAT.pave,2);{const l=f(['dv']);if(l.length)c.grp.add(roadMesh(l,r=>Math.max(1.2,r.w)+.3,2,MAT.pave,2,.075))}add(f(['path']),r=>Math.max(1.6,r.w)+.5,6,MAT.path,1);add(f(['track']),r=>r.w+.7,8,MAT.track,3);yield;
  add(f(['secondary','tertiary','residential','unclassified','service','living_street']),r=>r.w+.8,10,MAT.road,4);add(f(['primary']),r=>r.w+.7,9,MAT.roadP,5);yield;
  /* koleje */const K=BK.get(c.k);if(K&&Q>0){const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),v=new THREE.Vector3(),sc=new THREE.Vector3(),pr=new THREE.InstancedMesh(PRG,PRM,K.length*3),kl=new THREE.InstancedMesh(KLG,KLM,K.length*2);
    K.forEach((s,i)=>{const fa=Math.atan2(s.ux,s.uz);e.set(0,fa,0);q.setFromEuler(e);for(let k=0;k<3;k++){const f=(k+.5)/3;m4.compose(v.set(s.ax+(s.bx-s.ax)*f,s.ha+(s.hb-s.ha)*f+.23,s.az+(s.bz-s.az)*f),q,sc.set(1,1,1));pr.setMatrixAt(i*3+k,m4)}
      e.set(-Math.atan2(s.hb-s.ha,s.l),fa,0);q.setFromEuler(e);for(const sd of[0,1]){const o=sd?.7175:-.7175;m4.compose(v.set((s.ax+s.bx)/2+s.uz*o,(s.ha+s.hb)/2+.38,(s.az+s.bz)/2-s.ux*o),q,sc.set(1,1,s.l+.03));kl.setMatrixAt(i*2+sd,m4)}});
    for(const o of[pr,kl]){o.frustumCulled=false;o.userData.ch=1;c.grp.add(o)}}
  /* lampy */const A=BL.get(c.k);if(A){const im=new THREE.InstancedMesh(LAG||(LAG=GFX.lamp()),GFX.mat.m,A.length),d=new THREE.Object3D();A.forEach((p,i)=>{d.position.set(p[0],groundH(p[0],p[1]),p[1]);d.rotation.set(0,p[2],0);if(p.pad)d.scale.setScalar(0);else d.scale.setScalar(1);d.updateMatrix();im.setMatrixAt(i,d.matrix);p.im=[im,i]});im.castShadow=true;im.frustumCulled=false;im.userData.ch=1;c.grp.add(im)}}
O.lampa=()=>LAG||(LAG=GFX.lamp());
let LAG=null;const PRG=new THREE.BoxGeometry(2.5,.14,.24),PRM=new THREE.MeshLambertMaterial({color:0x4a3a2c}),KLG=new THREE.BoxGeometry(.075,.17,1),KLM=new THREE.MeshPhongMaterial({color:0x7d7470,specular:0x888888,shininess:60});
/* ---------- podrobné domy a ploty ---------- */
const mcol=[];
function mergeInto(root,list){const by=new Map();for(const m of list){m.updateWorldMatrix(true,false);const key=m.material.uuid+(m.geometry.attributes.uv?'u':'')+(m.geometry.attributes.color?'c':'');let q=by.get(key);if(!q)by.set(key,q={m:m.material,l:[],s:m.castShadow});q.l.push(m)}
  for(const q of by.values()){let n=0;for(const m of q.l)n+=(m.geometry.index||m.geometry.attributes.position).count;const A=q.l[0].geometry.attributes,p=new Float32Array(n*3),nn=new Float32Array(n*3),c=A.color?new Float32Array(n*3):null,u=A.uv?new Float32Array(n*2):null,v=new THREE.Vector3(),n3=new THREE.Matrix3();let o=0;
    for(const m of q.l){const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,I=g.index,k=(I||P).count;n3.getNormalMatrix(m.matrixWorld);for(let i=0;i<k;i++,o++){const a=I?I.getX(i):i;v.fromBufferAttribute(P,a).applyMatrix4(m.matrixWorld);p[o*3]=v.x;p[o*3+1]=v.y;p[o*3+2]=v.z;v.fromBufferAttribute(N,a).applyMatrix3(n3).normalize();nn[o*3]=v.x;nn[o*3+1]=v.y;nn[o*3+2]=v.z;if(c){c[o*3]=C.getX(a);c[o*3+1]=C.getY(a);c[o*3+2]=C.getZ(a)}if(u){u[o*2]=U.getX(a);u[o*2+1]=U.getY(a)}}
      if(!m.geometry.userData.shared)m.geometry.dispose()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));if(c)g.setAttribute('color',new THREE.BufferAttribute(c,3));if(u)g.setAttribute('uv',new THREE.BufferAttribute(u,2));const m=new THREE.Mesh(g,q.m);if(q.m===GFX.mat.z)m.customDepthMaterial=GFX.depZ;m.castShadow=q.s;m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m)}}
function*houses(h){const geos=[],win=[],wc=[],glz=[],pl=[];
  for(const b of BB.get(h.k)||[]){if(PAM.je(b))continue;let r;try{r=houseParts(b)}catch(e){console.warn('dům',b.id,e);continue}geos.push(...r.geos);win.push(...r.win);wc.push(...r.winC);glz.push(...r.glz);if(b.adr&&r.door)pl.push([b,r.door]);yield}
  if(geos.length){const m=new THREE.Mesh(merged(geos),MAT.house);for(const g of geos)g.dispose();m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;h.g.add(m);yield}
  if(win.length){const g=new THREE.BufferGeometry(),U=[],q=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];g.setAttribute('position',new THREE.Float32BufferAttribute(win,3));for(let i=0;i<wc.length;i++)wc[i]=[.34,.42,.5][i%3];g.setAttribute('color',new THREE.Float32BufferAttribute(wc,3));for(let k=0;k<win.length/18;k++){const v=Math.floor(hashT(k*7+Math.round(win[k*18])*13)*4);for(const[a,b]of q)U.push((v+.02+a*.96)/4,b)}g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));{const n=win.length/3,S=new Float32Array(n);for(let i=0;i<n;i++)S[i]=.02+.96*hashT(Math.floor(i/6)*31+Math.round(win[Math.floor(i/6)*18+2])*7);g.setAttribute('sv',new THREE.BufferAttribute(S,1))}h.g.add(new THREE.Mesh(g,winMat))}
  if(glz.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(glz,3));g.computeVertexNormals();const m=new THREE.Mesh(g,GLASS_MAT);m.renderOrder=2;h.g.add(m)}
  h.pl=new THREE.Group();h.g.add(h.pl);for(const[b,d]of pl){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:plateTex(houseNum(b))}));sp.scale.set(.75,.33,1);const s=d.E.l>2.4?(d.t*d.E.l>1.3?-1:1):0,DN=b.ov.dv&&b.ov.dv.none&&+b.ov.dv.o>1.5?+b.ov.dv.o-1.15:.15;sp.position.set(d.cp[0]+d.E.nx*DN+d.E.dx*s*1.05,2.3+doorSill(b,d),d.cp[1]+d.E.nz*DN+d.E.dz*s*1.05);h.pl.add(sp)}
  yield;let ms=[];const OL=BO.get(h.k)||[];for(let i=0;i<OL.length;i++){let o=OL[i];if(o.k==='auto')continue;if(o.k==='stani'&&o.auto!==0)o=Object.assign({},o,{auto:0});try{objMesh(o).traverse(m=>{if(m.isMesh)ms.push(m)})}catch(e){console.warn('objekt',o.id,e)}if(i%3===2)yield}
  yield;mergeInto(h.g,ms)}
/* ---------- stromy ---------- */
const TC=120,TCN=Math.ceil((O.X1-X0)/TC),TCS=new Map(),TB=bucket(),TG=GFX.stromy(1);
const tk=(x,z)=>Math.floor((z-Z0)/TC)*1000+Math.floor((x-X0)/TC);for(const t of M.trees)TB.add(tk(t[0],t[1]),t);
function treeList(k){const ci=k%1000,cj=Math.floor(k/1000),A=[[],[]];
  for(const t of TB.get(k)||[]){const q=les(Math.floor((t[0]-X0)/10),Math.floor((t[1]-Z0)/10)),h=hashT(Math.round(t[0]*13+t[1]*7));A[t[3]!==undefined?t[3]:(q?q>127:h<.25)&&h<.93?0:1].push(t)}
  for(let j=cj*12;j<cj*12+12;j++)for(let i=ci*12;i<ci*12+12;i++){const q=les(i,j);if(!q||VL[j*LNX+i])continue;const con=q>127,H=q&127;for(let n=0;n<2;n++){const s=(i*7919+j*104729+n*31)|0,a=hashT(s),b=hashT(s+17),c=hashT(s+53);const x=X0+(i+a)*10,z=Z0+(j+(n+b)/2)*10;if(cestaK(x,z,2)<.7||PAM.skala(x,z)||PAM.volno(x,z,9))continue;A[(con?c<.88:c<.14)?0:1].push([x,z,Math.max(3,H*(.72+.4*hashT(s+91)))])}}
  for(const l of A)for(const t of l){const g=Math.floor(t[0]/8)+','+Math.floor(t[1]/8);if(!TREEGRID.has(g))TREEGRID.set(g,[]);TREEGRID.get(g).push(t)}return A}
const TD=new THREE.Object3D(),TCOL=new THREE.Color();
function treeCell(k){const A0=treeList(k),A=[A0[0],A0[1].filter(t=>GFX.druh(t[2])===1),A0[1].filter(t=>GFX.druh(t[2])===2)],c={k,x:X0+(k%1000+.5)*TC,z:Z0+(Math.floor(k/1000)+.5)*TC,m:[],y:0,l:-1};c.y=gz(c.x,c.z)+6;
  A.forEach((l,kind)=>{if(!l.length)return;const m=new THREE.InstancedMesh(TG[kind][2],GFX.mat.z,l.length);m.customDepthMaterial=GFX.depZ;l.forEach(([x,z,h],i)=>{const s=kind?Math.max(.6,h/4.9):Math.max(.5,h/7.9),q=hashT(Math.round(x*31+z*17)),w=s*(kind?.9+q*.25:.78+q*.35);const g=tunAt(x,z,5.5)?gyNas(x,z):FS.has(Math.floor((z-Z0)/10)*4096+Math.floor((x-X0)/10))?groundH(x,z):gz(x,z);TD.position.set(x,g-.25,z);TD.scale.set(w,s,w);TD.rotation.set(0,q*6.28,0);TD.updateMatrix();m.setMatrixAt(i,TD.matrix);GFX.odstin(TCOL,q,kind);m.setColorAt(i,TCOL)});m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData.kind=kind;c.m.push(m);scene.add(m)});return c}
/* ---------- trsy trávy kolem hráče (léto) ---------- */
const TRA=(()=>{if(!LETO||Q<1)return null;const N=Q===2?64:38,D=.62,P=[],C=[],I=[],rn=GFX.rng(5);for(let i=0;i<9;i++){const a=rn()*6.28,x=(rn()-.5)*.6,z=(rn()-.5)*.6,h=.06+rn()*.11,w=.011+rn()*.01,lx=Math.cos(a)*h*.45,lz=Math.sin(a)*h*.45,o=P.length/3;P.push(x-Math.sin(a)*w,-.04,z+Math.cos(a)*w,x+Math.sin(a)*w,-.04,z-Math.cos(a)*w,x+lx,h,z+lz);C.push(.85,.86,.82,.85,.86,.82,1.16,1.14,1.05);I.push(o,o+1,o+2,o,o+2,o+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);
  const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({vertexColors:true}),N*N),d=new THREE.Object3D(),c=new THREE.Color(),K=new Int32Array(N*N*2).fill(1<<30);m.frustumCulled=false;m.receiveShadow=true;scene.add(m);for(let i=0;i<N*N;i++)m.setColorAt(i,c);
  return{m,upd(x,z,y){const near=y-groundH(x,z)<25;m.visible=near;if(!near)return;const i0=Math.floor(x/D-N/2),j0=Math.floor(z/D-N/2);let n=0;for(let j=j0;j<j0+N;j++)for(let i=i0;i<i0+N;i++){const a=((i%N)+N)%N,b=((j%N)+N)%N,q=b*N+a;if(K[q*2]===i&&K[q*2+1]===j)continue;if(n++>700)return void(m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true);K[q*2]=i;K[q*2+1]=j;const s=i*7919+j*6007,X=(i+hashT(s))*D,Z=(j+hashT(s+5))*D,ok=!onRoad(X,Z)&&cestaK(X,Z,2)>.04&&!PAM.dlazba(X,Z)&&!insideAny(X,Z,.25)&&!inWater(X,Z,.2)&&!railNear(X,Z,3.4);let v=ok?.7+hashT(s+9)*.9:0;if(v&&O.zel){const q=Math.max(O.zel(X,Z),O.trava(X,Z)*.75);if(hashT(s+21)>q*1.15)v=0}const pr=PL&&Math.hypot(X-PL[0],Z-PL[1])<PL[2];if(pr)v=0;d.position.set(X,v?groundH(X,Z):-999,Z);d.scale.set(v,v*(.7+hashT(s+3)*.7),v);d.rotation.y=hashT(s+7)*6.28;d.updateMatrix();m.setMatrixAt(q,d.matrix);const h=hashT(s+13);c.setRGB(.27+h*.13,.47+h*.11,.17+h*.04);m.setColorAt(q,c)}if(n)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}})();let PL=null;O.plocha=(x,z,r)=>{PL=[x,z,r]};
/* ---------- řízení: co postavit, co zahodit ---------- */
const CS=new Map(),HS=new Map();let jobs=[],cenK='',fr=0;const FR=new THREE.Frustum(),PM=new THREE.Matrix4(),SPH=new THREE.Sphere(),BUD=Q===2?7:5;
function chunk(i,j){const k=i+','+j,c={k,i,j,x0:X0+i*CH,z0:Z0+j*CH,grp:new THREE.Group(),ready:false};c.t=tileAt(c.x0+1,c.z0+1);c.pm=MN0(c.t);c.grp.visible=false;scene.add(c.grp);CS.set(k,c);return c}
const MN=new Map();function MN0(t){return NEARM}   /* než se načte snímek dlaždice, barva podle malého snímku */
const NEARM=gMat((()=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#6d8a50';x.fillRect(0,0,4,4);return new THREE.CanvasTexture(c)})(),0);
function drop(g){scene.remove(g);g.traverse(o=>{if(o.isInstancedMesh){o.dispose&&o.dispose()}else if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.isSprite)o.material.dispose()})}
const inW=(i,j)=>i>=0&&j>=0&&i<NX&&j<NZ;
O.plan=(x,z,alt)=>{const ci=clamp(Math.floor((x-X0)/CH),0,NX-1),cj=clamp(Math.floor((z-Z0)/CH),0,NZ-1),nk=ci+','+cj;
  if(nk!==cenK){cenK=nk;O.ci=ci;O.cj=cj;jobs=jobs.filter(q=>{if(q.t!=='g'||q.st)return true;drop(q.c.grp);CS.delete(q.c.k);return false});
    const A=[];for(let j=cj-RN;j<=cj+RN;j++)for(let i=ci-RN;i<=ci+RN;i++)if(inW(i,j)&&!CS.has(i+','+j))A.push([Math.abs(i-ci)+Math.abs(j-cj),i,j]);A.sort((a,b)=>a[0]-b[0]);
    for(const[,i,j]of A){const c=chunk(i,j);jobs.push({t:'g',c,it:ground(c),end:()=>{c.ready=true}})}O.boxDone=false}
  /* domy */const n=Math.ceil(RH/CH),hi=alt>170;for(let j=cj-n;j<=cj+n;j++)for(let i=ci-n;i<=ci+n;i++){const k=i+','+j;if(!inW(i,j)||HS.has(k)||!(BB.has(k)||BO.has(k)))continue;const d=Math.hypot(X0+(i+.5)*CH-x,Z0+(j+.5)*CH-z);if(d<RH&&!hi){const h={k,g:new THREE.Group(),ready:false,x:X0+(i+.5)*CH,z:Z0+(j+.5)*CH};HS.set(k,h);jobs.push({t:'h',d,c:h,it:houses(h),end:()=>{h.ready=true;scene.add(h.g);const l=LOW.get(k);if(l)l.visible=false}})}}
  for(const h of HS.values())if(Math.hypot(h.x-x,h.z-z)>RH+110){HS.delete(h.k);jobs=jobs.filter(q=>q.c!==h);if(h.ready){drop(h.g);const l=LOW.get(h.k);if(l)l.visible=true}}
  /* stromy */const rt=RT+30,m=Math.ceil(rt/TC),ti=Math.floor((x-X0)/TC),tj=Math.floor((z-Z0)/TC);for(let j=tj-m;j<=tj+m;j++)for(let i=ti-m;i<=ti+m;i++){if(i<0||j<0||i>=TCN||j>=Math.ceil((O.Z1-Z0)/TC))continue;const k=j*1000+i;if(TCS.has(k))continue;const d=Math.hypot(X0+(i+.5)*TC-x,Z0+(j+.5)*TC-z);if(d<rt+40){TCS.set(k,null);jobs.push({t:'t',d,k,run:()=>TCS.set(k,treeCell(k))})}}
  for(const[k,c]of TCS)if(c&&Math.hypot(c.x-x,c.z-z)>rt+190){for(const q of c.m){scene.remove(q);q.dispose&&q.dispose()}for(let i=Math.floor((c.x-TC/2)/8);i<=Math.floor((c.x+TC/2)/8);i++)for(let j=Math.floor((c.z-TC/2)/8);j<=Math.floor((c.z+TC/2)/8);j++)TREEGRID.delete(i+','+j);TCS.delete(k)}
  tileTex(x,z)};
O.work=ms=>{const t0=performance.now();while(jobs.length&&performance.now()-t0<ms){let b=0,bp=1e9;for(let i=0;i<jobs.length;i++){const q=jobs[i],p=q.t==='g'?0:q.t==='t'?400+q.d:q.d+(q.st?0:60);if(q.st&&q.t!=='t'){b=i;break}if(p<bp){bp=p;b=i;if(!p)break}}
    const q=jobs[b];q.st=true;if(q.run){q.run();jobs.splice(b,1)}else{const r=q.it.next();if(r.done){q.end();jobs.splice(b,1)}}}
  /* nový okruh země je celý → vyměnit */
  if(!O.boxDone&&O.ci!==undefined&&!jobs.some(q=>q.t==='g')){O.boxDone=true;const a=Math.max(0,O.ci-RN),b=Math.max(0,O.cj-RN),c=Math.min(NX,O.ci+RN+1),d=Math.min(NZ,O.cj+RN+1);SINK.value.set(X0+a*CH,Z0+b*CH,X0+c*CH,Z0+d*CH);for(const[k,q]of CS){const v=q.i>=a&&q.i<c&&q.j>=b&&q.j<d;if(v)q.grp.visible=true;else if(Math.abs(q.i-O.ci)>RN+1||Math.abs(q.j-O.cj)>RN+1){drop(q.grp);CS.delete(k)}else q.grp.visible=false}}
  return jobs.length};
O.jobs=()=>jobs;
/* každý snímek: viditelnost a podrobnost stromů, stín za hráčem */
O.frame=(x,y,z,dt)=>{fr++;if(TRA&&fr%3===0)TRA.upd(x,z,y);CEN.value.set(x,y,z);sky.material.uniforms.t.value+=dt;GFX.follow(x,y,z);PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM);
  const D0=Q===2?70:Q===1?25:0,D1=Q===2?240:Q===1?130:70,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
  for(const c of TCS.values()){if(!c)continue;SPH.center.set(c.x,c.y,c.z);SPH.radius=95;const v=FR.intersectsSphere(SPH),d=Math.hypot(c.x-cx,c.y-cy,c.z-cz)-60,l=d<D0?0:d<D1?1:2;for(const m of c.m){m.visible=v||d<20;if(l!==c.l){m.geometry=TG[m.userData.kind][l];m.castShadow=l===0}}c.l=l}
  if(fr%15===0){for(const h of HS.values())if(h.ready&&h.pl){const v=Math.hypot(h.x-cx,h.z-cz)<150;h.pl.visible=v;if(v)for(const s of h.pl.children)s.visible=Math.hypot(s.position.x-cx,s.position.z-cz)<55}
    for(const c of CS.values())if(c.ready){const g=c.grp;let f=true;SPH.center.set(c.x0+CH/2,c.g.position.y+gz(c.x0+CH/2,c.z0+CH/2),c.z0+CH/2);SPH.radius=140;f=FR.intersectsSphere(SPH);for(const o of g.children)if(o.userData.ch)o.visible=f}}};
O.HS=HS;O.les=les;O.gz=gz;O.sun=SUN;O.sky=sky;return O})();
