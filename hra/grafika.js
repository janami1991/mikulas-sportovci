/* Mikulášská obchůzka – Lidečko: GRAFIKA (materiály, textury, modely)
   Načítá se před svet.js, ve hře i v editoru. Jen vzhled – žádná pravidla, kolize ani data mapy.
   Kvalita GFX.q: 2 vysoká (počítač), 1 střední (mobil), 0 nízká (bez stínů). Když hra na zařízení nestíhá, sama ubere (GFX.tick). */
'use strict';
const GFX=(()=>{
const T3=THREE,touch=('ontouchstart' in window)||navigator.maxTouchPoints>0,editor=/editor\.html/.test(location.pathname);
const qp=+new URLSearchParams(location.search).get('grafika'),hasQ=new URLSearchParams(location.search).has('grafika');
let saved=null;try{const s=JSON.parse(localStorage.getItem('obchuzka-grafika'));if(s&&Date.now()-s.t<3*864e5)saved=s.q}catch(e){}   /* ubraná kvalita platí 3 dny, pak se zkusí znovu */
const G={touch,editor,q:editor?1:hasQ?Math.max(0,Math.min(2,qp)):saved===0||saved===1?saved:touch?1:2};
const sg=G.q===2?n=>n:n=>Math.max(4,Math.round(n*.6));   /* méně hran na mobilu */

/* měkké přesvětlení: do 0,72 beze změny, výš se plynule přibližuje k bílé (sníh pod lampou není vypálený) */
T3.ShaderChunk.tonemapping_pars_fragment=T3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; vec3 k = vec3( .72 ), o = max( color - k, vec3( 0. ) ); return min( color, k ) + ( 1. - k ) * ( 1. - exp( - o / ( 1. - k ) * .62 ) ); }');

/* ---------- náhoda a šum ---------- */
const rng=s=>{let r=(Math.abs(s|0)*7919+12345)%2147483647||7;return()=>{r=(r*16807)%2147483647;return r/2147483647}};
/* opakovatelný šum (dlaždice): px×py buněk na texturu */
function tileNoise(seed){const N=64,a=new Float32Array(N*N),R=rng(seed);for(let i=0;i<N*N;i++)a[i]=R();
  const one=(x,y,px,py,o)=>{x*=px;y*=py;const xi=Math.floor(x),yi=Math.floor(y);let u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);
    const g=(i,j)=>a[(((i%px)+px)%px*7+o*13&63)+((((j%py)+py)%py*5+o*29+(((i%px)+px)%px>>3)*11)&63)*N];
    const p=g(xi,yi),q=g(xi+1,yi),r=g(xi,yi+1),s=g(xi+1,yi+1);return p+(q-p)*u+(r-p+(p-q-r+s)*u)*v};
  return (x,y,px,py,oct)=>{let s=0,w=.5,t=0;for(let o=0;o<(oct||4);o++){s+=w*one(x,y,px,py,o);t+=w;w*=.5;px*=2;py*=2}return s/t}}
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
function pixTex(W,H,fn,opt){opt=opt||{};const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data,o=[0,0,0,255];
  for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k+=4){o[3]=255;fn(i/W,(j+.5)/H,o,i,j);d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=o[3]}
  x.putImageData(im,0,0);if(opt.after)opt.after(x,W,H);const t=new T3.CanvasTexture(c);t.wrapS=T3.RepeatWrapping;t.wrapT=opt.clampV?T3.ClampToEdgeWrapping:T3.RepeatWrapping;t.anisotropy=touch?4:8;return t}

/* ---------- textury země a cest ---------- */
const TX={};
const half=touch?1:2;
/* sníh: jemné zrno, převátá místa, jiskření */
TX.snow=()=>{const n=tileNoise(3);return pixTex(256*half,256*half,(u,v,o)=>{const a=n(u,v,5,5,4),b=n(u+.37,v+.11,34,34,3);const g=228+(a-.5)*40+(b-.5)*30;o[0]=g-3;o[1]=g;o[2]=Math.min(255,g+5)})};
/* vesnická silnice: ujetý sníh a dvě vyjeté koleje s mokrým asfaltem; okraje se rozplývají do sněhu */
TX.road=()=>{const n=tileNoise(11),m=tileNoise(12),R=rng(4);return pixTex(512*half,128*half,(u,v,o)=>{
  const w=(n(u,v,4,2,3)-.5)*.034,vv=v+w,g=(a,b)=>Math.exp(-((vv-a)*(vv-a))/(b*b)),tr=g(.3,.095)+g(.7,.095),f=n(u,v,14,7,4),f2=m(u,v,40,14,3),e=Math.min(v,1-v);
  const sn=ss(.38,.62,.86-tr*.78+(f-.5)*.95),gr=(R()-.5)*16;
  const as=56+gr+(f2-.5)*34,wet=tr*.35*ss(.45,.7,m(u,v,9,5,3)),sl=1-ss(0,.3,Math.abs(sn-.5)*1.1);   /* břečka na rozhraní */
  const s0=203+(f2-.5)*42+gr*.4;const mix=(a,b,t)=>a+(b-a)*t;
  let r=mix(as*(1-wet),s0-6,sn),gg=mix(as*(1-wet)+2,s0,sn),b=mix(as*(1-wet)+7,s0+10,sn);r=mix(r,122,sl*.35);gg=mix(gg,122,sl*.35);b=mix(b,126,sl*.35);
  o[0]=r;o[1]=gg;o[2]=b;o[3]=255*ss(.0,.13,e+(f-.5)*.16)},{clampV:true})};
/* hlavní silnice: mokrý asfalt se středovou a krajními čarami, sníh jen u krajnic */
TX.main=()=>{const n=tileNoise(21),m=tileNoise(22),R=rng(8);return pixTex(512*half,256*half,(u,v,o)=>{
  const f=n(u,v,10,8,4),f2=m(u,v,48,26,3),e=Math.min(v,1-v),gr=(R()-.5)*18,g=(a,b)=>Math.exp(-((v-a)*(v-a))/(b*b)),tr=g(.17,.05)+g(.37,.05)+g(.63,.05)+g(.83,.05);
  let a=62+gr+(f2-.5)*24-tr*13+(f-.5)*16;const cr=Math.abs(m(u,v,6,5,4)-.5);if(cr<.0035&&f>.5)a-=13;   /* praskliny */
  let r=a,gg=a+2,b=a+6;const worn=.5+.5*ss(.35,.6,f2),dash=u<.36?1:0;
  const lc=dash*ss(.0135,.0105,Math.abs(v-.5))*worn,le=ss(.011,.008,Math.abs(e-.085))*worn,l=Math.max(lc,le)*.82;r+=(214-r)*l;gg+=(216-gg)*l;b+=(214-b)*l;
  const sn=ss(.42,.6,(1-ss(.02,.15,e))*1.05+(f-.5)*.9),mid=ss(.6,.72,g(.5,.05)*.55+f*.5+(f2-.5)*.3)*.45,s=Math.max(sn,mid),sc=206+(f2-.5)*40+gr*.4;
  r+=(sc-8-r)*s;gg+=(sc-gg)*s;b+=(sc+9-b)*s;o[0]=r;o[1]=gg;o[2]=b;o[3]=255*ss(0,.06,e+(f-.5)*.07)},{clampV:true})};
/* chodník: zámková dlažba na vazbu, spáry se sněhem, u krajů obrubník a naváté okraje */
TX.pave=()=>{const n=tileNoise(31),m=tileNoise(32),NX=10,NY=16,R=rng(3),tone=[];for(let i=0;i<NX*NY;i++)tone.push(R());return pixTex(256*half,256*half,(u,v,o)=>{
  const row=Math.floor(v*NY),fx=u*NX+(row%2)*.5,col=Math.floor(fx)%NX,cu=fx-Math.floor(fx),cv=v*NY-row,t=tone[row*NX+col],f=n(u,v,5,5,4),f2=m(u,v,40,40,2),e=Math.min(v,1-v);
  const j=Math.min(Math.min(cu,1-cu)*2,Math.min(cv,1-cv)),jt=ss(.05,.13,j);let a=118+t*34+(f2-.5)*34,r=a+6,g=a,b=a-7;if(t>.86){r+=12;g-=2;b-=8}
  const kr=ss(.072,.066,e);if(kr>0){const q=150+(f2-.5)*26;r+=(q-r)*kr;g+=(q-g)*kr;b+=(q+2-b)*kr}
  const jo=(1-jt)*(1-kr);r+=(80-r)*jo*.75;g+=(82-g)*jo*.75;b+=(86-b)*jo*.75;
  const s=Math.max(ss(.63,.76,f+(1-jt)*.12+(f2-.5)*.2)*.9,(1-ss(.02,.13,e+(f-.5)*.17))*.95),sc=214+(f2-.5)*34;
  r+=(sc-6-r)*s;g+=(sc-g)*s;b+=(sc+9-b)*s;o[0]=r;o[1]=g;o[2]=b;o[3]=255*ss(0,.05,e+(f-.5)*.06)},{clampV:true})};
/* pěšina a polní cesta: ušlapaný sníh s hlínou a šlápotami */
TX.path=()=>{const n=tileNoise(41),m=tileNoise(42),R=rng(6),ft=[];for(let i=0;i<26;i++)ft.push([R(),.24+R()*.52,.7+R()*.5]);return pixTex(256*half,128*half,(u,v,o)=>{
  const f=n(u,v,7,4,4),f2=m(u,v,34,18,3),e=Math.min(v,1-v);let g=196+(f2-.5)*40+(f-.5)*28;for(const[a,b,k]of ft){let du=Math.abs(u-a);du=Math.min(du,1-du);const q=(du*du)/(.0011*k)+(v-b)*(v-b)/(.0018*k);if(q<1)g-=34*(1-q*.6)}
  const mud=ss(.54,.72,f+ss(.1,.45,e)*.14)*.55;o[0]=g-5+(112-g)*mud;o[1]=g+(100-g)*mud;o[2]=g+9+(84-g)*mud;o[3]=255*ss(.02,.24,e+(f-.5)*.2)},{clampV:true})};
/* polní cesta: dvě koleje s hlínou */
TX.track=()=>{const n=tileNoise(51),m=tileNoise(52);return pixTex(512,128,(u,v,o)=>{const w=(n(u,v,3,2,3)-.5)*.07,g=(a,b)=>Math.exp(-((v+w-a)*(v+w-a))/(b*b)),tr=g(.27,.09)+g(.73,.09),f=n(u,v,12,6,4),f2=m(u,v,40,14,3),e=Math.min(v,1-v);
  const s=ss(.35,.62,.92-tr*.8+(f-.5)*.9),sc=208+(f2-.5)*40,md=84+(f2-.5)*50;o[0]=md+8+(sc-6-md-8)*s;o[1]=md-4+(sc-md+4)*s;o[2]=md-18+(sc+9-md+18)*s;o[3]=255*ss(0,.2,e+(f-.5)*.2)},{clampV:true})};
/* šum pro domy (R omítka, G skvrny, B sníh na střeše) */
TX.house=()=>{const a=tileNoise(61),b=tileNoise(62),c=tileNoise(63);return pixTex(256,256,(u,v,o)=>{o[0]=255*a(u,v,48,48,3);o[1]=255*b(u,v,5,5,4);o[2]=255*c(u,v,6,6,5)})};
/* okna: 4 podoby (záclony, závěsy, kytka, žaluzie); násobí barvu okna */
TX.win=()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
  for(let k=0;k<4;k++){const X=k*128;let g=x.createRadialGradient(X+64,40,8,X+64,60,96);g.addColorStop(0,'#fff');g.addColorStop(.6,'#e6d2b4');g.addColorStop(1,'#a88a68');x.fillStyle=g;x.fillRect(X,0,128,128);
    if(k===0||k===2){x.globalAlpha=.5;for(let i=0;i<16;i++){x.fillStyle=i%2?'#fff':'#d8c6b0';x.fillRect(X+i*8,0,8,k?52:96)}x.globalAlpha=1}
    if(k===1||k===2)for(const s of[0,1]){for(let i=0;i<5;i++){x.fillStyle=i%2?'#c9a284':'#ad8262';x.beginPath();x.moveTo(X+(s?128-i*7:i*7),0);x.lineTo(X+(s?121-i*7:i*7+7),0);x.lineTo(X+(s?123-i*5:i*5+5),128);x.lineTo(X+(s?128-i*5:i*5),128);x.fill()}}
    if(k===3){x.globalAlpha=.35;x.fillStyle='#6a5138';for(let i=0;i<9;i++)x.fillRect(X,i*7,128,3);x.globalAlpha=1}
    if(k===2||k===3){x.fillStyle='#4a3626';x.fillRect(X+52,108,22,20);x.fillStyle='#4d5a30';for(let i=0;i<9;i++){x.beginPath();x.ellipse(X+63+(i-4)*4,98-(4-Math.abs(i-4))*4,4,11,(i-4)*.28,0,7);x.fill()}}}
  const t=new T3.CanvasTexture(c);t.anisotropy=4;return t};
const texCache={};G.TX=TX;G.pix=pixTex;G.noise=tileNoise;G.tex=k=>texCache[k]||(texCache[k]=TX[k]());

/* ---------- materiály (společné, barvy ve vrcholech) ---------- */
const std=(r,m,o)=>new T3.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:r,metalness:m},o||{}));
const D=T3.DoubleSide;
const lm=o=>new T3.MeshLambertMaterial(Object.assign({vertexColors:true},o||{}));
const MT=G.mat={m:std(.86,0),d:std(.88,0,{side:D}),s:std(.42,.05),p:std(.3,.35),c:std(.3,.85),g:std(.1,.55,{envMapIntensity:1.5}),r:std(.95,0),f:std(1,0,{side:D}),o:std(.34,.5,{side:D}),k:std(.42,.18,{side:D}),l:std(.38,.05,{side:D}),e:new T3.MeshBasicMaterial({vertexColors:true})};
/* srst: stébla se nasvítí podle povrchu, ne podle natočení stébla */
if(G.q<2)Object.assign(MT,{m:lm(),d:lm({side:D}),r:lm(),f:lm({side:D}),l:lm({side:D}),k:lm({side:D})});   /* na mobilu levnější nasvícení */
if(G.q<2)MT.f.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace(/gl_FrontFacing/g,'true')};
else MT.f.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T3.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};

/* ---------- základní tvary ---------- */
const PC=new Map(),memo=(k,f)=>{let g=PC.get(k);if(!g){g=f();PC.set(k,g)}return g};
/* kvádr se zaoblenými hranami */
function rbox(w,h,d,r,k){k=G.q===2?k||1:1;r=Math.min(r===undefined?.03:r,w/2,h/2,d/2);const N=2*k+1;return memo(['rb',w,h,d,r,k].join(),()=>{const g=new T3.BoxGeometry(1,1,1,N,N,N),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2],v=[0,0,0],s=[0,0,0];
  for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)];for(let a=0;a<3;a++){const q=Math.round((c[a]+.5)*N),lo=q<=k;s[a]=lo?-1:1;const f=lo?1-q/k:(q-k-1)/k;v[a]=Math.tan(f*Math.PI/4)}
    const l=Math.hypot(v[0],v[1],v[2])||1;for(let a=0;a<3;a++)v[a]/=l;p.setXYZ(i,s[0]*(H[0]-r+v[0]*r),s[1]*(H[1]-r+v[1]*r),s[2]*(H[2]-r+v[2]*r));n.setXYZ(i,s[0]*v[0],s[1]*v[1],s[2]*v[2])}
  return g})}
const cyl=(r1,r0,h,s,open)=>memo(['cy',r1,r0,h,s,open].join(),()=>new T3.CylinderGeometry(r1,r0,h,sg(s||12),1,!!open));
const sph=(r,a,b)=>memo(['sp',r,a,b].join(),()=>new T3.SphereGeometry(r,sg(a||14),sg(b||10)));
const dome=(r,a,b,t)=>memo(['do',r,a,b,t].join(),()=>new T3.SphereGeometry(r,sg(a||14),sg(b||6),0,Math.PI*2,0,t||Math.PI/2));
const tor=(R,r,a,b,arc)=>memo(['to',R,r,a,b,arc].join(),()=>new T3.TorusGeometry(R,r,sg(a||6),sg(b||18),arc||Math.PI*2));
const lath=(P,s,a0,a1)=>new T3.LatheGeometry(P.map(([r,y])=>new T3.Vector2(Math.max(r,1e-4),y)),sg(s||24),a0||0,a1===undefined?Math.PI*2:a1);
/* trubka s proměnným poloměrem: body [x,y,z,r] */
function tube(P,s,rs){const path=new T3.CatmullRomCurve3(P.map(p=>new T3.Vector3(p[0],p[1],p[2]))),n=sg(s||P.length*3),q=sg(rs||8),g=new T3.TubeGeometry(path,n,1,q,false),p=g.attributes.position,c=new T3.Vector3();
  for(let i=0;i<=n;i++){const t=i/n,ut=path.getUtoTmapping(t)*(P.length-1),a=Math.min(P.length-2,Math.floor(ut)),f=ut-a,r=P[a][3]+(P[a+1][3]-P[a][3])*f;path.getPointAt(t,c);
    for(let j=0;j<=q;j++){const k=i*(q+1)+j;p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r)}}
  g.computeVertexNormals();fixSeam(g,n+1,q+1);return g}
/* sjednotí normály na švu trubky / rotačního tělesa */
function fixSeam(g,rows,cols){const n=g.attributes.normal;for(let i=0;i<rows;i++){const a=i*cols,b=a+cols-1,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
/* těleso z průřezů podél osy z: {z,w půlšířka,a spodek,b vršek,r zaoblení,t půlšířka nahoře} */
function loft(S,k){k=k||3;const P=[],I=[],M=4*(k+1);for(const s of S){const cy=(s.a+s.b)/2,r=Math.min(s.r===undefined?.08:s.r,s.w*.98,(s.b-s.a)/2*.98),t=s.t===undefined?s.w:s.t;
    [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([sx,sy],q)=>{const W=sy>0?t:s.w;for(let i=0;i<=k;i++){const a=(q+i/k)*Math.PI/2;P.push(sx*(W-r)+Math.cos(a)*r,(sy>0?s.b-r:s.a+r)+Math.sin(a)*r,s.z)}})}
  const n=S.length;for(let j=0;j<n-1;j++)for(let i=0;i<M;i++){const a=j*M+i,b=j*M+(i+1)%M,c=a+M,d=b+M;I.push(a,b,c,b,d,c)}
  for(const[j,f]of[[0,1],[n-1,0]]){const o=P.length/3;let y=(S[j].a+S[j].b)/2;P.push(0,y,S[j].z);for(let i=0;i<M;i++)P.push(P[(j*M+i)*3],P[(j*M+i)*3+1],S[j].z);for(let i=0;i<M;i++){const a=o+1+i,b=o+1+(i+1)%M;f?I.push(o,b,a):I.push(o,a,b)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
/* tyč mezi dvěma body */
function bar(a,b,w,h){const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),g=rbox(w,h||w,l,Math.min(w,h||w)*.35).clone(),m=new T3.Matrix4(),q=new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,0,1),new T3.Vector3((b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l));
  m.compose(new T3.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),q,new T3.Vector3(1,1,1));g.applyMatrix4(m);return g}
/* rovná plocha ze 4 bodů (lícem podle pořadí bodů) */
function quad(a,b,c,d){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute([...a,...b,...c,...d],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g}
/* zvlnění povrchu (látka, kožich) */
function bend(geo,fn){const g=geo.clone(),p=g.attributes.position,v=new T3.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);fn(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
function lump(geo,amp,seed){const m=new Map(),R=rng(seed);const g=bend(geo,v=>{const k=Math.round(v.x*200)+','+Math.round(v.y*200)+','+Math.round(v.z*200);let d=m.get(k);if(!d){d=[(R()-.5)*amp,(R()-.5)*amp*.5,(R()-.5)*amp];m.set(k,d)}v.x+=d[0];v.y+=d[1];v.z+=d[2]});weld(g);return g}
/* vyhladí normály ve vrcholech na stejném místě (šev rotačních těles) */
function weld(g){const p=g.attributes.position,n=g.attributes.normal,m=new Map(),K=[];for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*500)+','+Math.round(p.getY(i)*500)+','+Math.round(p.getZ(i)*500);K.push(k);const a=m.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);m.set(k,a)}
  for(let i=0;i<p.count;i++){const a=m.get(K[i]),l=Math.hypot(a[0],a[1],a[2])||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}return g}

/* ---------- stavebnice modelu: díly se slučují po kloubech a materiálech (málo vykreslovacích volání) ---------- */
const _m=new T3.Matrix4(),_n=new T3.Matrix3(),_q=new T3.Quaternion(),_e=new T3.Euler(),_p=new T3.Vector3(),_s=new T3.Vector3(),_c=new T3.Color();
const col=c=>c&&c.isColor?c:new T3.Color(c);
class Mod{constructor(){this.J=[];this.at('root')}
  at(n,x,y,z,par,rot){let j=this.J.find(q=>q.n===n);if(!j){j={n,pos:[x||0,y||0,z||0],par:par||(n==='root'?null:'root'),rot:rot||null,b:{}};this.J.push(j)}this.c=j;return this}
  /* přidá tvar: geo, materiál, barva (číslo nebo funkce (v,n)->Color), poloha, natočení, měřítko */
  add(g,mt,cl,x,y,z,rx,ry,rz,sx,sy,sz){_e.set(rx||0,ry||0,rz||0,'YXZ');_m.compose(_p.set(x||0,y||0,z||0),_q.setFromEuler(_e),_s.set(sx===undefined?1:sx,sy===undefined?(sx===undefined?1:sx):sy,sz===undefined?(sx===undefined?1:sx):sz));_n.getNormalMatrix(_m);
    const b=this.c.b[mt]||(this.c.b[mt]={p:[],n:[],c:[],i:[]}),P=g.attributes.position,N=g.attributes.normal,o=b.p.length/3,v=new T3.Vector3(),w=new T3.Vector3(),fn=typeof cl==='function',C=fn?null:col(cl);
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(_m);w.fromBufferAttribute(N,i).applyMatrix3(_n).normalize();b.p.push(v.x,v.y,v.z);b.n.push(w.x,w.y,w.z);const k=fn?cl(v,w):C;b.c.push(k.r,k.g,k.b)}
    const flip=_m.determinant()<0,I=g.index;const n=I?I.count:P.count;for(let i=0;i<n;i+=3){const a=I?I.getX(i):i,d=I?I.getX(i+1):i+1,e=I?I.getX(i+2):i+2;flip?b.i.push(o+a,o+e,o+d):b.i.push(o+a,o+d,o+e)}return this}
  /* srst: n stébel délky len po povrchu geo (už umístěného); c0 barva u kořene, c1 na konci; o.skip(v), o.up podíl od povrchu, o.dir směr */
  fur(g,n,len,wid,c0,c1,o){o=o||{};n=Math.round(n*(G.q===2?1:G.q===1?.55:.3));wid*=G.q===2?1:G.q===1?1.35:1.8;const R=rng(o.seed||9),b=this.c.b.f||(this.c.b.f={p:[],n:[],c:[],i:[]}),P=g.attributes.position,N=g.attributes.normal,I=g.index,T=(I?I.count:P.count)/3,A=[],ix=k=>I?I.getX(k):k;
    let s=0;const a=new T3.Vector3(),q=new T3.Vector3(),c=new T3.Vector3(),u=new T3.Vector3(),v=new T3.Vector3(),no=new T3.Vector3(),sd=new T3.Vector3(),tp=new T3.Vector3(),C0=col(c0),C1=col(c1),k0=new T3.Color(),k1=new T3.Color(),dir=o.dir||[0,-1,0],up=o.up===undefined?.4:o.up;
    for(let t=0;t<T;t++){a.fromBufferAttribute(P,ix(t*3));q.fromBufferAttribute(P,ix(t*3+1)).sub(a);c.fromBufferAttribute(P,ix(t*3+2)).sub(a);s+=q.cross(c).length();A.push(s)}
    for(let i=0,g0=0;i<n&&g0<n*4;g0++){const r=R()*s;let lo=0,hi=T-1;while(lo<hi){const m=(lo+hi)>>1;A[m]<r?lo=m+1:hi=m}
      let x=R(),y=R();if(x+y>1){x=1-x;y=1-y}const i0=ix(lo*3),i1=ix(lo*3+1),i2=ix(lo*3+2),z=1-x-y;
      u.set(0,0,0).addScaledVector(a.fromBufferAttribute(P,i0),z).addScaledVector(a.fromBufferAttribute(P,i1),x).addScaledVector(a.fromBufferAttribute(P,i2),y);
      if(o.skip&&o.skip(u))continue;i++;
      no.set(0,0,0).addScaledVector(a.fromBufferAttribute(N,i0),z).addScaledVector(a.fromBufferAttribute(N,i1),x).addScaledVector(a.fromBufferAttribute(N,i2),y).normalize();
      const L=len*(.6+R()*.75),W=wid*(.6+R()*.8)/2;v.set(dir[0]+(R()-.5)*.7,dir[1]+(R()-.5)*.4,dir[2]+(R()-.5)*.7);v.addScaledVector(no,-v.dot(no)*.85).normalize();
      sd.crossVectors(no,v).normalize();tp.copy(u).addScaledVector(v,L*(1-up*.5)).addScaledVector(no,L*up);
      const e=.78+R()*.44,O=b.p.length/3;k0.copy(C0).multiplyScalar(e);k1.copy(C1).multiplyScalar(e);
      b.p.push(u.x-sd.x*W,u.y-sd.y*W,u.z-sd.z*W,u.x+sd.x*W,u.y+sd.y*W,u.z+sd.z*W,tp.x,tp.y,tp.z);no.addScaledVector(v,.12).normalize();
      for(let k=0;k<3;k++)b.n.push(no.x,no.y,no.z);b.c.push(k0.r,k0.g,k0.b,k0.r,k0.g,k0.b,k1.r,k1.g,k1.b);b.i.push(O,O+1,O+2)}return this}
  /* rozdělí hotovou ruku v lokti (y = el): předloktí a dlaň do kloubu fore*, zápěstí grip* (drží věci svisle, viz MODELY.pose) */
  elbow(sd,el,hy,r,mt,cl){const a=this.J.find(q=>q.n==='arm'+sd);this.at('fore'+sd,0,el,0,'arm'+sd);const f=this.c;for(const k in a.b){const b=a.b[k],mk=()=>({p:[],n:[],c:[],i:[],m:new Map()}),A=mk(),F=mk();
      for(let t=0;t<b.i.length;t+=3){const T=[b.i[t],b.i[t+1],b.i[t+2]],lo=(b.p[T[0]*3+1]+b.p[T[1]*3+1]+b.p[T[2]*3+1])/3<el,D=lo?F:A;for(const v of T){let j=D.m.get(v);if(j===undefined){j=D.p.length/3;D.m.set(v,j);D.p.push(b.p[v*3],b.p[v*3+1]-(lo?el:0),b.p[v*3+2]);D.n.push(b.n[v*3],b.n[v*3+1],b.n[v*3+2]);D.c.push(b.c[v*3],b.c[v*3+1],b.c[v*3+2])}D.i.push(j)}}
      if(A.i.length)a.b[k]=A;else delete a.b[k];if(F.i.length)f.b[k]=F}
    this.add(sph(r,12,9),mt,cl,0,0,-.012);this.at('grip'+sd,0,hy-el,0,'fore'+sd);return this}
  /* totéž pro nohu v koleni: lýtko s botou do kloubu shin* */
  koleno(n,el,r,mt,cl){const a=this.J.find(q=>q.n===n);this.at('shin'+n.slice(3),0,el,0,n);const f=this.c;for(const k in a.b){const b=a.b[k],mk=()=>({p:[],n:[],c:[],i:[],m:new Map()}),A=mk(),F=mk();
      for(let t=0;t<b.i.length;t+=3){const T=[b.i[t],b.i[t+1],b.i[t+2]],lo=(b.p[T[0]*3+1]+b.p[T[1]*3+1]+b.p[T[2]*3+1])/3<el,D=lo?F:A;for(const v of T){let j=D.m.get(v);if(j===undefined){j=D.p.length/3;D.m.set(v,j);D.p.push(b.p[v*3],b.p[v*3+1]-(lo?el:0),b.p[v*3+2]);D.n.push(b.n[v*3],b.n[v*3+1],b.n[v*3+2]);D.c.push(b.c[v*3],b.c[v*3+1],b.c[v*3+2])}D.i.push(j)}}
      if(A.i.length)a.b[k]=A;else delete a.b[k];if(F.i.length)f.b[k]=F}
    this.add(sph(r,12,9),mt,cl,0,0,.012);return this}
  /* trup a hlava jako samostatné klouby (otáčení kolem pasu a krku); tvary jsou zadané od země */
  klouby(){for(const[n,el,r,mt,cl]of this.kol||[])this.koleno(n,el,r,mt,cl);if(!this.tr)return;const h=this.tr,R=this.J.find(q=>q.n==='root'),dol=(j,y)=>{for(const k in j.b){const p=j.b[k].p;for(let i=1;i<p.length;i+=3)p[i]-=y}},t={n:'trup',pos:[0,h,0],par:'root',rot:null,b:R.b};R.b={};dol(t,h);for(const j of this.J)if(j.par==='root'&&!/^leg/.test(j.n)){j.par='trup';j.pos=[j.pos[0],j.pos[1]-h,j.pos[2]]}
    const H=this.J.find(q=>q.n==='hlava');if(H){dol(H,this.hl);H.pos[1]+=this.hl}this.J.splice(this.J.indexOf(R)+1,0,t)}
  build(){return this.J.map(j=>({n:j.n,pos:j.pos,par:j.par,rot:j.rot,m:Object.keys(j.b).map(k=>{const b=j.b[k],g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(b.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(b.c,3));g.setIndex(b.i);g.computeBoundingSphere();return[k,g]})}))}}
const DEFS=new Map();
/* model podle klíče: tvar se počítá jednou, kopie sdílejí geometrii; vrací {g skupina, j klouby} */
G.model=(key,fn)=>{let d=DEFS.get(key);if(!d){const m=new Mod();fn(m);m.klouby();d=m.build();DEFS.set(key,d)}const j={};let g=null;
  for(const q of d){const o=new T3.Group();o.position.set(...q.pos);if(q.rot)o.rotation.set(...q.rot);for(const[k,geo]of q.m){const me=new T3.Mesh(geo,MT[k]);me.castShadow=k!=='e';me.receiveShadow=k!=='e';o.add(me)}j[q.n]=o;if(q.par)j[q.par].add(o);else g=o}return {g,j}};
/* starší modely ze samostatných dílů: sloučí díly uvnitř skupiny (keep = skupiny, které se hýbou) */
G.bake=(g,keep)=>{keep=new Set(keep||[]);g.updateMatrixWorld(true);const roots=[g,...keep];for(const r of roots){const inv=new T3.Matrix4().copy(r.matrixWorld).invert(),M=new Mod(),rm=[];
    (function walk(o){for(const c of o.children.slice()){if(keep.has(c))continue;if(c.isMesh&&!Array.isArray(c.material)&&!c.material.map&&!c.material.transparent&&c.visible){const t=c.material,k=t.isMeshBasicMaterial?'e':t.vertexColors?null:t.side===D?'d':t.metalness>.5?(t.roughness<.2?'g':'c'):t.metalness>.3?'p':'m';
        if(k){const mt=new T3.Matrix4().multiplyMatrices(inv,c.matrixWorld),ge=c.geometry.clone();ge.applyMatrix4(mt);M.add(ge,k,t.emissive&&k!=='e'?t.color.clone().add(t.emissive):t.color);rm.push(c)}}walk(c)}})(r);
    for(const c of rm)c.parent.remove(c);for(const[k,geo]of M.build()[0].m){const me=new T3.Mesh(geo,MT[k]);me.castShadow=me.receiveShadow=k!=='e';r.add(me)}}
  return g};
G.shadow=(o,rec)=>{o.traverse(m=>{if(m.isMesh&&!(m.material&&(m.material.transparent||m.material.isMeshBasicMaterial))){m.castShadow=true;m.receiveShadow=rec!==false}});return o};
Object.assign(G,{rng,ss,rbox,cyl,sph,dome,tor,lath,tube,loft,bar,quad,bend,lump,weld,Mod,tileNoise,pixTex,col});
return G})();

/* mapa odrazů pro daný renderer (hra a miniatury postav mají každý svůj) */
GFX.envFor=(renderer,br)=>{const s=new THREE.Scene(),bx=(c,x,y,z,a,b,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);s.add(m)};
  const sg=new THREE.SphereGeometry(20,16,12),c=[],p=sg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/20,k=new THREE.Color(y<-.03?0x3b4761:0x2a3a5e).lerp(new THREE.Color(y<0?0x2b3448:0x0c1428),Math.min(1,Math.abs(y)*1.6));if(br)k.lerp(new THREE.Color(0xc9ced6),y>0?.75:.35);c.push(k.r,k.g,k.b)}sg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  s.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));bx(0xffd9a0,9,3,-6,2,2,2);bx(0xffc070,-10,2,5,3,1.6,2);bx(0xcfe0ff,-6,12,-4,3,3,3);bx(0xffcf90,2,2.4,11,3,1.4,1);
  const pm=new THREE.PMREMGenerator(renderer),t=pm.fromScene(s,.03).texture;pm.dispose();return t};
/* ===================== NEBE, ODRAZY, STÍNY ===================== */
GFX.setup=(renderer,scene,camera,moon)=>{const G=GFX;
  renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  /* odrazy (laky, sklo, zlato): malá noční scéna s teplými okny */
  try{G.env=scene.environment=G.envFor(renderer)}catch(e){console.warn('odrazy',e)}
  /* nebe: přechod, hvězdy, měsíc */
  const dir=new THREE.Vector3(-70,72,-52).normalize();G.moonDir=dir;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{h:{value:new THREE.Color(0x15223f)},z:{value:new THREE.Color(0x050a18)},m:{value:dir}},
    vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 d;uniform vec3 h,z,m;float H(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(h,z,pow(min(1.,y*1.5),.6));
      vec3 g=n*95.,i=floor(g);float r=H(i);if(r>.991&&n.y>.02){vec3 o=vec3(H(i+1.3),H(i+2.7),H(i+5.1))*.6+.2;float q=length(fract(g)-o);c+=vec3(.85,.9,1.)*smoothstep(.2,.02,q)*(.35+.65*H(i+9.))*smoothstep(.02,.3,n.y);}
      float a=dot(n,m);c+=vec3(.5,.6,.85)*(pow(max(a,0.),260.)*.45+pow(max(a,0.),22.)*.13);float k=smoothstep(.99915,.99935,a);vec3 e=n*60.;float s=.86+.14*sin(e.x*3.+sin(e.y*4.))*sin(e.z*3.7);c=mix(c,vec3(.95,.96,.92)*s,k);gl_FragColor=vec4(c,1.);}`}));
  sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);G.sky=sky;
  /* stín měsíce jde za hráčem (střed G.focus) */
  moon.position.copy(dir).multiplyScalar(90);scene.add(moon.target);G.moon=moon;
  const c=moon.shadow.camera;G.shR=G.q===2?34:24;c.left=c.bottom=-G.shR;c.right=c.top=G.shR;c.near=10;c.far=190;moon.shadow.mapSize.set(G.q===2?2048:1024,G.q===2?2048:1024);moon.shadow.bias=-.0006;moon.shadow.normalBias=.035;moon.castShadow=!G.editor&&G.q>0;c.updateProjectionMatrix();
  /* lampy nejblíž hráči opravdu svítí */
  G.pl=[];const n=G.editor?0:G.q===2?3:G.q===1?1:0;for(let i=0;i<n;i++){const l=new THREE.PointLight(0xffb765,0,17,1.7);l.position.set(0,-999,0);scene.add(l);G.pl.push(l)}
  G.lampPos=[];let last=0;
  G.follow=(x,y,z)=>{const s=2*G.shR/moon.shadow.mapSize.x*4;x=Math.round(x/s)*s;z=Math.round(z/s)*s;moon.target.position.set(x,y,z);moon.position.set(x+dir.x*90,y+dir.y*90,z+dir.z*90);moon.target.updateMatrixWorld();
    if(G.pl.length&&G.lampPos.length){const L=G.lampPos.map(p=>[Math.hypot(p[0]-x,p[2]-z),p]).sort((a,b)=>a[0]-b[0]);G.pl.forEach((l,i)=>{const q=L[i];if(q&&q[0]<60){l.position.set(q[1][0],q[1][1]-.25,q[1][2]);l.intensity=.9*(1-GFX.ss(42,60,q[0]))}else l.intensity=0})}};
  /* když zařízení nestíhá (pod ~27 snímků/s po 5 s), ubere: stíny a světla → rozlišení */
  let ac=0,cn=0,kol=0;G.tick=dt=>{if(G.editor||document.hidden||dt>.4)return;ac+=dt;cn++;if(ac<5)return;const f=cn/ac;ac=cn=0;if(kol++<1)return;if(f<27&&G.q>0){G.q--;if(G.q===0){moon.castShadow=false;for(const l of G.pl)scene.remove(l);G.pl.length=0}else{G.shR=24;moon.shadow.mapSize.set(1024,1024);if(moon.shadow.map){moon.shadow.map.dispose();moon.shadow.map=null}c.left=c.bottom=-24;c.right=c.top=24;c.updateProjectionMatrix()}
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,G.q===1?1.25:1));dispatchEvent(new Event('resize'));try{localStorage.setItem('obchuzka-grafika',JSON.stringify({q:G.q,t:Date.now()}))}catch(e){}}};
  G.day=on=>{sky.visible=!on;scene.environment=G.env||null}};

/* ===================== MODELY: STROMY, LAMPY ===================== */
/* jehličnan výšky 7,6 (měřítko dává svet.js): patra větví s převisem a sněhem; lod 1 = zdálky */
GFX.conifer=lod=>{const G=GFX,R=G.rng(17),P=[],C=[],I=[],n=lod?8:G.q===2?13:9,T=lod?7:G.q===2?9:8,dk=G.col(0x17351f),gr=G.col(0x35592f),sn=G.col(G.leto?0x4f7a3c:0xeaf1fa),t=new THREE.Color();
  const v=(x,y,z,c)=>{P.push(x,y,z);C.push(c.r,c.g,c.b);return P.length/3-1};
  for(let k=0;k<T;k++){const f=k/(T-1),y=1.0+f*5.6,r=2.25*Math.pow(1-f,.82)+.24,h=1.5-f*.55,a0=R()*6.3,top=v(0,y+h,0,sn),ring=[],mid=[];
    for(let i=0;i<n;i++){const a=a0+i/n*Math.PI*2,rr=r*(.8+R()*.34),m=rr*.52,my=y+h*.42+(R()-.5)*.1;t.copy(gr).lerp(sn,.22+R()*.6);mid.push(v(Math.cos(a)*m,my,Math.sin(a)*m,t));t.copy(gr).lerp(sn,R()*.42);ring.push(v(Math.cos(a)*rr,y-.12-R()*.24,Math.sin(a)*rr,t));
      const b=a+Math.PI/n;ring.push(v(Math.cos(b)*rr*.66,y+h*.16,Math.sin(b)*rr*.66,dk))}
    const bot=v(0,y+h*.3,0,dk);for(let i=0;i<n;i++){const j=(i+1)%n,a=ring[i*2],b=ring[i*2+1],c=ring[j*2];I.push(top,mid[j],mid[i],mid[i],b,a,mid[i],mid[j],b,mid[j],c,b);if(!lod)I.push(bot,a,b,bot,b,c)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const M=new G.Mod();M.add(g,'m',(p,nn)=>t.setRGB(1,1,1));const b=M.J[0].b.m;b.c=C.slice();M.add(new THREE.CylinderGeometry(.13,.27,2.2,lod?4:7),'m',0x4a3528,0,.9,0);return M.build()[0].m[0][1]};
/* listnáč výšky 4,6: rozvětvená koruna, na větvích sníh */
GFX.leafless=lod=>{const G=GFX,R=G.rng(23),M=new G.Mod(),bk=G.col(0x4b3f37),b2=G.col(0x5d5047),sn=G.col(0xe6edf6),t=new THREE.Color();
  const seg=(a,b,r0,r1,s)=>{const d=new THREE.Vector3().subVectors(b,a),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,s,1,true);g.translate(0,l/2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.divideScalar(l))));g.translate(a.x,a.y,a.z);
    M.add(g,'m',(p,n)=>t.copy(bk).lerp(b2,R()).lerp(sn,Math.abs(d.y)<.86?G.ss(.25,.75,n.y)*.95:0))};
  const grow=(a,d,l,r,dep)=>{const k=lod||dep>1?1:2;let p=a.clone(),q=d.clone();for(let i=0;i<k;i++){const e=p.clone().addScaledVector(q,l/k);seg(p,e,r*(1-i*.18),r*(1-(i+1)*.18),dep===0?(lod?4:7):dep===1?(lod?3:5):3);p=e;q.x+=(R()-.5)*.3;q.z+=(R()-.5)*.3;q.y+=.05;q.normalize()}
    if(dep>=(lod?2:3))return;const n=dep===0?6:dep===1?4:3;const a0=R()*6.3;for(let i=0;i<n;i++){const an=a0+i/n*Math.PI*2,sp=dep===0?.75:.8,nd=q.clone().multiplyScalar(dep===0?.75:.9).add(new THREE.Vector3(Math.cos(an)*sp,.12,Math.sin(an)*sp)).normalize();grow(p.clone().addScaledVector(q,-l*.12*i/n),nd,l*(dep===0?.86:.66)*(.75+R()*.5),r*.5,dep+1)}
    if(dep===0)grow(p,q.clone().add(new THREE.Vector3(.1,.4,0)).normalize(),l*.85,r*.6,1)};
  grow(new THREE.Vector3(0,-.1,0),new THREE.Vector3(.03,1,.02).normalize(),1.55,.14,0);return M.build()[0].m[0][1]};
/* pouliční lampa: patka, kuželový sloup, výložník směrem +z a svítidlo */
GFX.lamp=()=>{const G=GFX,M=new G.Mod(),dk=0x39404b;M.add(G.cyl(.13,.17,.5,10),'m',0x2d333c,0,.25,0);M.add(G.cyl(.05,.09,4.6,8),'m',dk,0,2.7,0);
  M.add(G.tube([[0,4.95,0,.048],[0,5.25,.08,.045],[0,5.38,.35,.04],[0,5.36,.85,.036]],8,6),'m',dk);M.add(G.rbox(.26,.13,.62,.06,2),'m',0x4a525e,0,5.36,1.02);M.add(G.rbox(.24,.05,.55,.024),'m',0xeef3fa,0,5.44,1.02);return M.build()[0].m[0][1]};
