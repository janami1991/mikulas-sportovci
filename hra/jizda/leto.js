/* Hra Jízda – letní podoba: silnice bez sněhu, tráva, listnaté stromy. Načítá se po grafika.js a před modely.js (jen v létě). */
'use strict';
(()=>{const G=GFX,ss=G.ss,half=G.touch?1:2,px=G.pix,N=G.noise,TX=G.TX,rng=G.rng;
G.leto=true;
/* vesnická silnice: světlejší starý asfalt, záplaty, štěrkové kraje */
TX.road=()=>{const n=N(11),m=N(12),R=rng(4);return px(512*half,128*half,(u,v,o)=>{const f=n(u,v,10,5,4),f2=m(u,v,48,16,3),e=Math.min(v,1-v),g=(a,b)=>Math.exp(-((v-a)*(v-a))/(b*b)),tr=g(.3,.1)+g(.7,.1),gr=(R()-.5)*20;
  let a=116+gr+(f2-.5)*34+(f-.5)*22-tr*9;const zp=m(u+.3,v,5,3,2);if(zp>.66)a-=20;const cr=Math.abs(n(u,v,7,4,4)-.5);if(cr<.004)a-=30;
  const st=1-ss(.05,.16,e+(f-.5)*.1),c=150+(f2-.5)*60+gr;o[0]=a+(c-a)*st*.7;o[1]=a+(c-6-a)*st*.7;o[2]=a+3+(c-22-a)*st*.7;o[3]=255*ss(.0,.11,e+(f-.5)*.12)},{clampV:true})};
/* hlavní silnice: tmavší asfalt, bílé čáry */
TX.main=()=>{const n=N(21),m=N(22),R=rng(8);return px(512*half,256*half,(u,v,o)=>{const f=n(u,v,10,8,4),f2=m(u,v,48,26,3),e=Math.min(v,1-v),gr=(R()-.5)*18,g=(a,b)=>Math.exp(-((v-a)*(v-a))/(b*b)),tr=g(.17,.05)+g(.37,.05)+g(.63,.05)+g(.83,.05);
  let a=92+gr+(f2-.5)*26-tr*8+(f-.5)*14;if(Math.abs(m(u,v,6,5,4)-.5)<.003&&f>.5)a-=22;const worn=.65+.35*ss(.35,.6,f2),dash=u<.36?1:0,lc=dash*ss(.0135,.0105,Math.abs(v-.5))*worn,le=ss(.011,.008,Math.abs(e-.085))*worn,l=Math.max(lc,le)*.92;
  let r=a,gg=a+1,b=a+4;r+=(236-r)*l;gg+=(236-gg)*l;b+=(230-b)*l;const st=1-ss(.02,.06,e+(f-.5)*.03),c=146+(f2-.5)*60;r+=(c-r)*st*.7;gg+=(c-8-gg)*st*.7;b+=(c-24-b)*st*.7;o[0]=r;o[1]=gg;o[2]=b;o[3]=255*ss(0,.045,e+(f-.5)*.04)},{clampV:true})};
/* chodník: zámková dlažba s obrubníkem */
TX.pave=()=>{const m=N(32),NX=10,NY=16,R=rng(3),tone=[];for(let i=0;i<NX*NY;i++)tone.push(R());return px(256*half,256*half,(u,v,o)=>{const row=Math.floor(v*NY),fx=u*NX+(row%2)*.5,col=Math.floor(fx)%NX,cu=fx-Math.floor(fx),cv=v*NY-row,t=tone[row*NX+col],f2=m(u,v,40,40,2),e=Math.min(v,1-v);
  const j=Math.min(Math.min(cu,1-cu)*2,Math.min(cv,1-cv)),jt=ss(.05,.13,j);let a=150+t*30+(f2-.5)*34,r=a+4,g=a-4,b=a-12;if(t>.8){r+=16;g-=12;b-=16}
  const kr=ss(.072,.066,e);if(kr>0){const q=172+(f2-.5)*26;r+=(q-r)*kr;g+=(q-g)*kr;b+=(q-4-b)*kr}const jo=(1-jt)*(1-kr);r+=(104-r)*jo*.7;g+=(100-g)*jo*.7;b+=(88-b)*jo*.7;o[0]=r;o[1]=g;o[2]=b;o[3]=255*ss(0,.03,e)},{clampV:true})};
/* pěšina a polní cesta */
TX.path=()=>{const n=N(41),m=N(42);return px(256*half,128*half,(u,v,o)=>{const f=n(u,v,7,4,4),f2=m(u,v,34,18,3),e=Math.min(v,1-v),g=138+(f2-.5)*60+(f-.5)*30;o[0]=g+8;o[1]=g-10;o[2]=g-38;o[3]=235*ss(.06,.34,e+(f-.5)*.3)},{clampV:true})};
TX.track=()=>{const n=N(51),m=N(52);return px(512,128,(u,v,o)=>{const w=(n(u,v,3,2,3)-.5)*.07,g=(a,b)=>Math.exp(-((v+w-a)*(v+w-a))/(b*b)),tr=Math.min(1,g(.25,.12)+g(.75,.12)),f=n(u,v,12,6,4),f2=m(u,v,40,14,3),e=Math.min(v,1-v),c=146+(f2-.5)*64;o[0]=c+6;o[1]=c-8;o[2]=c-34;
  o[3]=255*Math.max(ss(.3,.6,tr+(f-.5)*.5),.25*ss(.5,.8,f2))*ss(0,.14,e+(f-.5)*.1)},{clampV:true})};
TX.snow=()=>{const n=N(3);return px(256*half,256*half,(u,v,o)=>{const a=n(u,v,5,5,4),b=n(u+.37,v+.11,46,46,3),g=(a-.5)*40+(b-.5)*70;o[0]=112+g;o[1]=142+g;o[2]=74+g*.7})};
/* listnatý strom výšky 4,6 (stejné měřítko jako holý strom ve hře): kmen + shluky listí */
G.leafless=lod=>{const R=rng(23),M=new G.Mod(),t=new THREE.Color(),a=G.col(0x2f5a24),b=G.col(0x6fa045),bk=0x5a4a3c;
  M.add(new THREE.CylinderGeometry(.09,.17,2,lod?4:7),'m',bk,0,.9,0);if(!lod)for(let i=0;i<4;i++){const q=i*1.6;M.add(G.bar([0,1.4+i*.12,0],[Math.cos(q)*.8,2.5+i*.15,Math.sin(q)*.8],.09),'m',bk)}
  const B=lod?[[0,2.9,0,1.55,1.5],[.55,2.35,.5,.95,.8],[-.6,2.4,-.35,1,.85]]:[[0,3.2,0,1.2,1.15],[.85,2.6,.3,.95,.8],[-.8,2.65,.35,1,.85],[.15,2.5,-.95,.95,.8],[-.2,2.3,.95,.85,.7],[.5,3.6,-.3,.8,.7],[-.5,3.65,.2,.75,.65]];
  for(const[x,y,z,r,h]of B){const g=new THREE.IcosahedronGeometry(1,lod?1:2),p=g.attributes.position,mp=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*99)).join();let q=mp.get(k);if(!q){q=.8+R()*.36;mp.set(k,q)}p.setXYZ(i,p.getX(i)*r*q,p.getY(i)*h*q,p.getZ(i)*r*q)}
    g.computeVertexNormals();for(let i=0;i<p.count;i++){const l=Math.hypot(p.getX(i),p.getY(i),p.getZ(i))||1;g.attributes.normal.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l)}
    M.add(g,'m',(v,n)=>t.copy(a).lerp(b,ss(-.7,1,n.y)*.75+R()*.3),x,y,z)}
  return M.build()[0].m[0][1]};
})();
