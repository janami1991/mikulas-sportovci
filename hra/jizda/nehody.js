/* Hra Jízda – nehody: plech se v místě nárazu opravdu promáčkne, světla a skla prasknou, nárazník a zrcátka odpadnou, z motoru se kouří a auto ztrácí výkon.
   Povalí se i lehké překážky (plaňkové, prkenné, drátěné a kovové ploty, branky, popelnice, lavičky). Opravu dělá R (na dotyku tlačítko Opravit).
   Načítá se před fyzika.js. */
'use strict';
const NEHODY=(()=>{const O={},V3=THREE.Vector3,_v=new V3(),_m=new THREE.Matrix4(),_i=new THREE.Matrix4(),ss=GFX.ss,TR=[],ZB=[];
const kol=d=>d==='letadlo'||d==='kolo';
/* ---------- podklady: vlastní kopie tvarů, až když je auto poprvé trefené ---------- */
function priprav(v){if(v.def)return v.def;const D=v.def=[],W=new Set(v.u.wheels||[]);v.mesh.updateMatrixWorld(true);_i.copy(v.mesh.matrixWorld).invert();
  (function jdi(o){if(W.has(o)||o.isSprite)return;if(o.isMesh&&o.geometry.attributes.position&&o!==v.u.ridic&&!(o.material.blending===THREE.AdditiveBlending)){const g=o.geometry,q={m:o,o:g,M:new THREE.Matrix4().multiplyMatrices(_i,o.matrixWorld),g:null,p0:null};q.I=new THREE.Matrix4().copy(q.M).invert();D.push(q)}for(const c of o.children)jdi(c)})(v.mesh);return D}
function kopie(q){if(q.g)return;q.g=q.o.clone();q.m.geometry=q.g;q.p0=q.o.attributes.position.array}
/* ---------- pole posunutí ---------- */
/* C místo, d směr dovnitř auta (vodorovný), A hloubka, R šířka, Z dosah; vše v souřadnicích auta */
function pole(v,C,d,A,R,vys){const L=v.d.len/2,zc=v.u.typ?MODELY.autoT[v.u.typ]:null,zf=zc?zc.zf:L,zr=zc?zc.zr:-L,Z=A*2.6+.25,ux=-d[2],uz=d[0],vel=v.d.m>5e3?1.5:.62,s0=v.id*7.13+C[0]*3.1;
  return(x,y,z,o)=>{const X=x-C[0],Q=z-C[2],t=X*d[0]+Q*d[2];o[0]=o[1]=o[2]=0;if(t>Z*1.35||t<-1.2)return 0;const u=X*ux+Q*uz,h=y>vel?Math.exp(-Math.pow((y-vel)/(vys||.62),2)):1,w=Math.exp(-u*u/(R*R))*h;if(w<.004)return 0;
    const kraj=Math.min(zf-z,z-zr),tuh=1-.62*ss(.95,1.6,kraj),T=Math.max(t,-.15),k=Math.max(0,1-T/Z),D=A*k*w*tuh,B=Math.sin(Math.PI*Math.min(1,Math.max(0,T/(Z*1.35))));
    /* záhyby: hřebeny po ~20 cm */const r=Math.abs(Math.sin(13*x+5*y+4*z+s0))+Math.abs(Math.sin(11*z-7*y+6*x+1.7+s0))-1,a=Math.min(.05,A*.17)*w*Math.max(0,1-t/(Z*1.3))*r*tuh;
    const cel=Math.abs(d[2]);o[0]=d[0]*(D+a)+(x>0?1:-1)*cel*A*.13*B*w*ss(.45,.8,Math.abs(x));o[1]=a*.7+cel*(y>vel?A*.42*B*w*(.55+.45*Math.sin(5*x+s0)):-A*.05*B*w);o[2]=d[2]*(D+a);return D}}
function promackni(v,C,d,A,R,vys){const F=pole(v,C,d,A,R,vys),a=[0,0,0],b=[0,0,0],c=[0,0,0],N=new V3(),n3=new THREE.Matrix3(),n4=new THREE.Matrix3(),e=.012;
  for(const q of priprav(v)){const G=q.o;if(!G.boundingSphere)G.computeBoundingSphere();_v.copy(G.boundingSphere.center).applyMatrix4(q.M);if(Math.hypot(_v.x-C[0],_v.z-C[2])>G.boundingSphere.radius*1.2+R*2.2+A*4)continue;
    if(q.m.material.map&&G.attributes.position.count<8){/* značka: posune se celá */const m=q.m;if(!q.z)q.z=[m.position.clone(),m.rotation.clone()];_v.copy(m.position);F(_v.x,_v.y,_v.z,a);m.position.x+=a[0];m.position.y+=a[1];m.position.z+=a[2];m.rotation.z+=a[0]*.6+a[1]*.8;m.rotation.y+=a[0]*.5;continue}
    kopie(q);const P=q.g.attributes.position,NN=q.g.attributes.normal,S=q.g.attributes.sv,CO=q.g.attributes.color,AT=q.g.attributes.a,sk=q.m===v.u.sklo;n3.getNormalMatrix(q.M);n4.getNormalMatrix(q.I);let zm=false;
    for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(q.M);const x=_v.x,y=_v.y,z=_v.z,D=F(x,y,z,a);if(!a[0]&&!a[1]&&!a[2])continue;zm=true;
      N.fromBufferAttribute(NN,i).applyMatrix3(n3).normalize();/* normála z posunutých tečen */let tx,ty,tz;if(Math.abs(N.y)<.9){tx=N.z;ty=0;tz=-N.x}else{tx=0;ty=-N.z;tz=N.y}const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const bx=N.y*tz-N.z*ty,by=N.z*tx-N.x*tz,bz=N.x*ty-N.y*tx;F(x+tx*e,y+ty*e,z+tz*e,b);F(x+bx*e,y+by*e,z+bz*e,c);
      const px=tx*e+b[0]-a[0],py=ty*e+b[1]-a[1],pz=tz*e+b[2]-a[2],qx=bx*e+c[0]-a[0],qy=by*e+c[1]-a[1],qz=bz*e+c[2]-a[2];const ox=N.x,oy=N.y,oz=N.z;N.set(py*qz-pz*qy,pz*qx-px*qz,px*qy-py*qx).normalize();if(N.x*ox+N.y*oy+N.z*oz<.05)N.set(ox,oy,oz);N.applyMatrix3(n4).normalize();NN.setXYZ(i,N.x,N.y,N.z);
      _v.set(x+a[0],y+a[1],z+a[2]).applyMatrix4(q.I);P.setXYZ(i,_v.x,_v.y,_v.z);
      if(S&&!sk){const am=Math.hypot(a[0],a[1],a[2]);if(am>.1&&AT.getX(i)<.5&&(S.getX(i)>0||AT.getY(i)>.55)){/* rozbité světlo */S.setX(i,0);CO.setXYZ(i,CO.getX(i)*.35,CO.getY(i)*.35,CO.getZ(i)*.35)}
        else if(am>.05&&AT.getX(i)>.2){/* odřený lak */const k=ss(.05,.4,am)*(.45+.55*Math.abs(Math.sin(31*x+17*y+23*z)));CO.setXYZ(i,.36,.36,.38);AT.setX(i,Math.min(AT.getX(i),1-.5*k));AT.setZ(i,Math.max(AT.getZ(i),.5+.3*k));AT.setW(i,Math.min(AT.getW(i),1-.75*k))}}}
    if(sk){/* praskliny ve skle: blízko nárazu, při velké ráně celé čelní / zadní sklo */const dosah=.35+A*2.4;for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i);const r=Math.hypot(_v.x-C[0],(_v.y-C[1])*.7,_v.z-C[2]),k=A>.12?1-ss(dosah*.55,dosah*1.25,r):0;if(k>AT.getX(i))AT.setX(i,k)}AT.needsUpdate=true}
    if(zm){P.needsUpdate=NN.needsUpdate=true;if(S)S.needsUpdate=true;if(AT)AT.needsUpdate=true;if(CO)CO.needsUpdate=true}}
  /* kola: vyvrácená osa */const W=v.u.wheels;if(W&&W.length===4){v.kl=v.kl||[0,0,0,0];for(let i=0;i<4;i++){const w=W[i].position;F(w.x,.4,w.z,a);const m=Math.hypot(a[0],a[2]);if(m>.05){v.kl[i]=clamp(v.kl[i]+m*.7*(w.x>0?-1:1)*(i%2||w.x>0?1:-1)*(Math.abs(d[0])>.6?1:.6),-.3,.3);if(!v.w0)v.w0=W.map(q=>q.position.clone());w.x+=clamp(a[0]*.5,-.12,.12);w.z+=clamp(a[2]*.45,-.14,.14)}}}
}
/* ---------- odpadlé díly ---------- */
/* vyjme z auta trojúhelníky, pro které platí f(x,y,z) (v původním tvaru), a udělá z nich volný kus */
function odpadni(v,f,rych){let nej=null;for(const q of v.def||[]){if(q.m!==v.u.lak&&q.m!==v.u.dal)continue;kopie(q);const I=q.g.index.array,p=q.p0,P=q.g.attributes,D=[],J=new (I.constructor)(I);let n=0;const ok=i=>f(p[i*3],p[i*3+1],p[i*3+2]);
    for(let i=0;i<J.length;i+=3)if(J[i]!==J[i+1]&&ok(J[i])&&ok(J[i+1])&&ok(J[i+2])){D.push(J[i],J[i+1],J[i+2]);J[i+1]=J[i+2]=J[i];n++}if(!n)continue;q.g.setIndex(new THREE.BufferAttribute(J,1));if(q.m!==v.u.lak)continue;
    const g=new THREE.BufferGeometry(),M=new Map(),X=[],A={position:[],normal:[],color:[],a:[],sv:[]};for(const i of D){let r=M.get(i);if(r===undefined){r=M.size;M.set(i,r);for(const k in A){const B=P[k],s=B.itemSize;for(let c=0;c<s;c++)A[k].push(B.array[i*s+c])}}X.push(r)}for(const k in A)g.setAttribute(k,new THREE.Float32BufferAttribute(A[k],P[k].itemSize));g.setIndex(X);nej=[g,q.m.material]}
  if(nej){const v0=new V3(v.vx,0,v.vz);volny(nej[0],nej[1],v.mesh.matrixWorld,v0.multiplyScalar(.55).add(new V3((Math.random()-.5)*2,1.6+Math.random()*1.6,(Math.random()-.5)*2)))}}
/* volný kus: g v souřadnicích matice M */
function volny(g,mat,M,rv,w){g.computeBoundingBox();const c=g.boundingBox.getCenter(new V3()),s=g.boundingBox.getSize(new V3());g.translate(-c.x,-c.y,-c.z);const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;const p=c.clone().applyMatrix4(M),r=new THREE.Quaternion().setFromRotationMatrix(M);m.position.copy(p);m.quaternion.copy(r);scene.add(m);const os=s.x<=s.y&&s.x<=s.z?new V3(1,0,0):s.y<=s.z?new V3(0,1,0):new V3(0,0,1);
  TR.push({m,v:rv,w:w||new V3((Math.random()-.5)*5,(Math.random()-.5)*4,(Math.random()-.5)*5),t:0,os,h:Math.min(s.x,s.y,s.z)/2,l:Math.max(s.x,s.y,s.z)/2,z:false});while(TR.length>34){const q=TR.shift();scene.remove(q.m);q.m.geometry.dispose()}}
const _q=new THREE.Quaternion(),_u=new V3();
function kusy(dt){for(let i=TR.length-1;i>=0;i--){const q=TR[i],m=q.m;q.t+=dt;if(q.t>70){scene.remove(m);m.geometry.dispose();TR.splice(i,1);continue}if(q.z)continue;q.v.y-=GRAV*dt;m.position.addScaledVector(q.v,dt);const l=q.w.length();if(l>.01){_q.setFromAxisAngle(_u.copy(q.w).divideScalar(l),l*dt);m.quaternion.premultiply(_q)}
    const g=groundH(m.position.x,m.position.z);_u.copy(q.os).applyQuaternion(m.quaternion);const sk=Math.abs(_u.y),v=q.h*sk+q.l*Math.sqrt(1-sk*sk)*.7;if(m.position.y<g+v){m.position.y=g+v;if(q.v.y<-1.2)q.v.y*=-.28;else q.v.y=0;const f=Math.exp(-dt*5);q.v.x*=f;q.v.z*=f;q.w.multiplyScalar(Math.exp(-dt*4));/* položí se naplocho */if(_u.y<0)_u.negate();const o=_v.set(0,1,0),u=Math.acos(clamp(_u.y,-1,1));if(u>.01){const k=new V3().crossVectors(_u,o).normalize();_q.setFromAxisAngle(k,Math.min(u,dt*5));m.quaternion.premultiply(_q)}else if(q.v.length()<.15){m.position.y=g+q.h+.01;q.z=true}}}}
/* ---------- náraz do vozidla ---------- */
/* x,z místo ve světě, nx,nz směr, kterým překážka auto tlačí, s rychlost nárazu m/s, typ 'zed' | 'sloup' | 'auto' */
O.zasah=(v,x,z,nx,nz,s,typ)=>{if(kol(v.druh)||s<2.2)return;const t0=performance.now();if(v.zasT&&t0-v.zasT<130&&s<v.zasS*1.3)return;v.zasT=t0;v.zasS=s;
  const S=Math.sin(v.face),C=Math.cos(v.face),X=x-v.x,Z=z-v.z,lx=X*C-Z*S,lz=X*S+Z*C,dx=nx*C-nz*S,dz=nx*S+nz*C,W=v.d.W/2;/* místní osa x auta = vlevo ve směru jízdy */
  const tez=clamp(Math.pow(1500/v.d.m,.42),.35,1.1);let A=clamp((s-1.6)*.046*tez,.015,.62);const cel=Math.abs(dz);if(cel<.6)A*=typ==='auto'?.85:.65;
  promackni(v,[lx,.55,lz],[dx,0,dz],A,typ==='sloup'?.42+A*.3:typ==='auto'?.85+A*.5:1.5,typ==='sloup'?1.3:.62);
  const k=v.sk||(v.sk={p:0,z:0,b:0,c:0});if(cel>.55)k[dz<0?'p':'z']+=A*1.7;else k.b+=A*1.5;k.c=Math.min(2,k.p+k.z*.6+k.b*.7);
  if(v.u.lak&&v.u.typ){const T=MODELY.autoT[v.u.typ],hk=T.S[T.S.length-1][1]-.655,ys=.55+hk;
    if(k.p>.5&&!k.np){k.np=1;const w=T.wz[0];odpadni(v,(x,y,z)=>z>w+.12&&y<ys&&Math.hypot(z-w,y-T.r)>T.R+.012);for(const q of v.def)if(q.m.material.map&&q.m.position.z>0)q.m.visible=false}
    if(k.z>.5&&!k.nz){k.nz=1;const w=T.wz[1],y1=T.old?.5:T.van?.55:.6;odpadni(v,(x,y,z)=>z<w-.12&&y<y1&&Math.hypot(z-w,y-T.r)>T.R+.012)}
    const zz=T.ws-.5,yz=T.hc-.02;for(const e of[-1,1]){const n=e>0?'z1':'z2';if(!k[n]&&(Math.hypot(lx-e*T.W,lz-zz)<.75&&s>4.5||cel<.6&&lx*e>0&&Math.abs(lz-zz)<1.1&&s>3.5)){k[n]=1;odpadni(v,(x,y,z)=>x*e>T.W+.012&&y>yz-.06&&y<yz+.32&&Math.abs(z-zz)<.22)}}}
  /* střepy a prach */if(typeof JZH!=='undefined'&&JZH.PR){const n=Math.min(26,Math.round(s*1.7)),y=v.y+.6;for(let i=0;i<n;i++){const c=Math.random(),q=c<.5?[.82,.88,.92]:c<.75?[.1,.1,.11]:[.55,.1,.08];JZH.PR.add(x,y+Math.random()*.4,z,nx*(1+Math.random()*3)+(Math.random()-.5)*4,1.5+Math.random()*3,nz*(1+Math.random()*3)+(Math.random()-.5)*4,.9+Math.random()*.6,.07,.05,1,q,GRAV)}for(let i=0;i<7;i++)JZH.PR.add(x,y-.2,z,(Math.random()-.5)*2,.6,(Math.random()-.5)*2,1.3,.5,2,.22,[.62,.6,.56])}
  if(s>11&&typeof ZASAH!=='undefined')ZASAH.bouracka(v,s);
  if(v.sk.p>1.15&&!k.mrt&&!v.npc&&!v.vrak&&v.druh!=='hasici'){k.mrt=1;v.ovl.g=0;obr(['auto','ne',isTouch?'klic':'#R',isTouch?null:'klic'],3000)}};
/* ohořelé auto: lak zčerná, skla popraskají */
O.ohor=v=>{for(const q of priprav(v)){if(q.m.material.map)continue;kopie(q);const g=q.g.attributes,C=g.color,A=g.a,P=g.position;if(!C)continue;for(let i=0;i<C.count;i++){const k=.1+.08*Math.abs(Math.sin(P.getX(i)*9+P.getZ(i)*7)*Math.sin(P.getY(i)*11));if(q.m===v.u.sklo){if(A)A.setX(i,1);continue}C.setXYZ(i,Math.min(C.getX(i),k),Math.min(C.getY(i),k*.93),Math.min(C.getZ(i),k*.88));if(A){A.setX(i,Math.min(A.getX(i),.1));if(A.itemSize>2)A.setZ(i,Math.max(A.getZ(i),.9));if(A.itemSize>3)A.setW(i,Math.min(A.getW(i),.1))}}C.needsUpdate=true;if(A)A.needsUpdate=true}};
/* zbylý výkon 0–1 */
O.vykon=v=>{const k=v.sk;if(!k)return 1;if(k.mrt)return 0;if(v.druh==='hasici')return Math.max(.7,1-.3*k.p);/* hasiči vždycky dojedou */return 1-.55*ss(.2,1.1,k.p)};
/* opravené auto */
O.oprav=v=>{if(!v.def)return false;const byl=!!v.sk;for(const q of v.def){if(q.g){q.m.geometry=q.o;q.g.dispose()}if(q.z){q.m.position.copy(q.z[0]);q.m.rotation.copy(q.z[1])}if(q.m.material.map)q.m.visible=true}if(v.w0)v.u.wheels.forEach((w,i)=>w.position.copy(v.w0[i]));v.w0=null;v.kl=null;v.def=null;v.sk=null;v.havar=0;return byl};
O.uklid=v=>{if(v.def)for(const q of v.def)if(q.g)q.g.dispose()};
/* ---------- lehké překážky ---------- */
const PEV={latky:3.2,prkna:4.2,pletivo:4.5,kov:6.5,zivy:4.5},MALE={popelnice:2.2,lavicka:3.5,snehulak:1.5,branka:3};
function lze(o){if(!o)return 0;if(o.k==='plot'){const st=o.st||'latky';if(st==='zed')return 0;/* s podezdívkou nebo zděnými sloupky až od asi 32 km/h */return o.pod||o.pil?9:PEV[st]||0}return MALE[o.k]||0}
/* auto jede: co lehkého má těsně před sebou, to povalí */
O.pred=(v,dt)=>{const rr=Math.hypot(v.vx,v.vz);if(rr<2||kol(v.druh))return;const S=Math.sin(v.face),C=Math.cos(v.face),sm=v.v<0?-1:1,d=v.d,h=(d.len/2-.1)*sm,k=Math.pow(1500/v.hm,.5);
  for(const b of[-1,0,1]){const o=b*(d.W/2-.12),x=v.x+S*h+C*o,z=v.z+C*h-S*o,gx=Math.floor(x/WC),gz=Math.floor(z/WC);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const K=(gx+i)+','+(gz+j);
      for(const s of WALLG.get(K)||[]){const P=lze(s.o);if(!P||rr<P*k)continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);if(Math.hypot(x-q[0],z-q[1])<s[4]+.24+rr*dt){bourej(v,s,q,rr);return}}
      for(const c of CIRC.get(K)||[]){const P=lze(c.o);if(!P||rr<P*k)continue;if(Math.hypot(x-c[0],z-c[1])<c[2]+.3+rr*dt){bourej(v,c,[c[0],c[1]],rr,true);return}}}}};
function smazSeg(s){for(const l of WALLG.values()){const i=l.indexOf(s);if(i>=0)l.splice(i,1)}}
function bourej(v,s,q,rr,kruh){const o=s.o,z={x:q[0],z:q[1],zpet:[],dil:[]};let f;
  if(kruh){const K=Math.floor(s[0]/WC)+','+Math.floor(s[1]/WC),l=CIRC.get(K),i=l.indexOf(s);l.splice(i,1);z.zpet.push(()=>{(CIRC.get(K)||CIRC.set(K,[]).get(K)).push(s)});const R=o.k==='lavicka'?1.15:.62;f=(x,y,Z)=>Math.hypot(x-s[0],Z-s[1])<R}
  else{const l=Math.hypot(s[2]-s[0],s[3]-s[1])||1,ux=(s[2]-s[0])/l,uz=(s[3]-s[1])/l,t=(q[0]-s[0])*ux+(q[1]-s[1])*uz,H=Math.min(1.7,v.d.W/2+.55),a=t-H<.5?0:t-H,b=t+H>l-.5?l:t+H;smazSeg(s);KOL_O=o;const C=[];if(a>0)C.push(addWallSeg(s[0],s[1],s[0]+ux*a,s[1]+uz*a,s[4],s[5],s[6]));if(b<l)C.push(addWallSeg(s[0]+ux*b,s[1]+uz*b,s[2],s[3],s[4],s[5],s[6]));KOL_O=null;z.zpet.push(()=>{for(const c of C)smazSeg(c);const O2=KOL_O;KOL_O=o;addWallSeg(...s);KOL_O=O2});
    f=(x,y,Z)=>{const X=x-s[0],Q=Z-s[1],T=X*ux+Q*uz;return T>a-.12&&T<b+.12&&Math.abs(-X*uz+Q*ux)<(o.k==='branka'?.3:.24)};f.q={x:s[0],z:s[1],ux,uz,a:a-.05,b:b+.05,k0:0,k1:l,ker:o.st==='zivy',s:o.st==='zivy'?.95:o.pil?.32:.27}}
  ZB.push(z);const P=lze(o),kv=clamp(P*P*42/(v.hm*rr*rr*.5)*22,.02,.45);v.vx*=1-kv;v.vz*=1-kv;v.bum=Math.max(v.bum||0,2+rr*.25);
  vyjmi(q[0],q[1],f,v,rr);if(rr>5&&v.d.m<4e3){const S=Math.sin(v.face),C=Math.cos(v.face),sm=v.v<0?-1:1;O.zasah(v,q[0],q[1],-S*sm,-C*sm,o.st==='zivy'?2.2+(rr-5)*.06:o.pod||o.pil?rr*.52:2.3+(rr-5)*.16,kruh?'sloup':'auto')}
  /* listí a zdivo */const zv=o.st==='zivy',zd=o.pod||o.pil;if(zv||zd)for(let i=0;i<26;i++){const b=.75+Math.random()*.5;JZH.PR.add(q[0]+(Math.random()-.5)*2,v.y+.3+Math.random()*.9,q[1]+(Math.random()-.5)*2,v.vx*.4+(Math.random()-.5)*4,1+Math.random()*2.5,v.vz*.4+(Math.random()-.5)*4,1.3+Math.random(),zv?.12:.2,zv?.1:.9,zv?1:.35,zv?[.2*b,.34*b,.13*b]:[.6*b,.57*b,.52*b],zv?4:3)}}
/* z hotových čtverců okolí vyjme trojúhelníky v oblasti f a udělá z nich letící kusy; R = [f.T podél plotu, od, do]: dlouhá prkna a pletivo se na kraji díry rozříznou (roztřepeně) */
function vyjmi(x,z,f,v,rr){const g=groundH(x,z),q=f.q;for(const h of SVET.HS.values()){if(!h.ready||Math.abs(h.x-x)>95||Math.abs(h.z-z)>95)continue;for(const m of h.g.children.slice()){if(!m.isMesh||m.material===MAT.house||m.geometry.index||m.material.transparent&&m.material!==MAT.mesh||m.renderOrder===2)continue;const G=m.geometry,P=G.attributes.position,p=P.array,At=G.attributes,D=[],zmen=[],ven=[];
      for(let i=0;i<P.count;i+=3){const a=i*3;if(p[a+1]>g+3.2||p[a+1]<g-2)continue;if(!q){if(Math.abs(p[a]-x)>2||Math.abs(p[a+2]-z)>2)continue;const X=(p[a]+p[a+3]+p[a+6])/3,Y=(p[a+1]+p[a+4]+p[a+7])/3,Z=(p[a+2]+p[a+5]+p[a+8])/3;if(Y<g+2.3&&Y>g-.6&&f(X,Y,Z)){D.push([[i,1,i,0],[i+1,1,i,0],[i+2,1,i,0]]);zmen.push(i)}continue}
        if(Math.abs(p[a]-x)>14||Math.abs(p[a+2]-z)>14||p[a]===p[a+3]&&p[a+2]===p[a+5]&&p[a+1]===p[a+4])continue;let ok=true,t0=1e9,t1=-1e9;const T=[0,0,0];for(let c=0;c<3&&ok;c++){const X=p[a+c*3]-q.x,Z=p[a+c*3+2]-q.z;T[c]=X*q.ux+Z*q.uz;if(Math.abs(Z*q.ux-X*q.uz)>q.s)ok=false;t0=Math.min(t0,T[c]);t1=Math.max(t1,T[c])}if(!ok||t1<q.a||t0>q.b)continue;
        /* roztřepený kraj podle výšky */const Y=(p[a+1]+p[a+4]+p[a+7])/3,rz=Math.sin(Y*37+7)*.13,A=q.a>q.k0?q.a+rz:-1e9,B=q.b<q.k1?q.b+Math.sin(Y*29+2)*.13:1e9,rez=(L,M,znam)=>{/* L = body [i0,w0,i1,w1], M = mez */const O=[];for(let c=0;c<L.length;c++){const e=L[c],n=L[(c+1)%L.length],s0=(e.t-M)*znam,s1=(n.t-M)*znam;if(s0>=0)O.push(e);if(s0>=0!==s1>=0){const k=s0/(s0-s1);O.push({w:e.w.map((u,i)=>u+(n.w[i]-u)*k),t:M})}}return O};
        const L=[0,1,2].map(c=>({w:[c===0?1:0,c===1?1:0,c===2?1:0],t:T[c]})),vej=(pl,do_)=>{for(let c=2;c<pl.length;c++)do_.push([pl[0],pl[c-1],pl[c]].map(e=>[i,...e.w]))};let uv=L;if(t0<A){vej(rez(uv,A,-1),ven);uv=rez(uv,A,1)}if(uv.length>2&&t1>B){vej(rez(uv,B,1),ven);uv=rez(uv,B,-1)}if(uv.length>2){vej(uv,D);zmen.push(i)}else if(t0<A||t1>B)zmen.push(i)}
      if(!D.length)continue;const kus=(Q,k)=>{const B=At[k],s=B.itemSize,A=new Float32Array(Q.length*3*s);let o=0;for(const t of Q)for(const e of t){if(q)for(let c=0;c<s;c++)A[o++]=B.array[e[0]*s+c]*e[1]+B.array[(e[0]+1)*s+c]*e[2]+B.array[(e[0]+2)*s+c]*e[3];else for(let c=0;c<s;c++)A[o++]=B.array[e[0]*s+c]}return A};
      /* živý plot: tmavý vnitřek zmizí, listí se rozpadne na menší trsy; ostatní ploty letí v kuse */const zk=q&&q.ker,SK=[];if(!zk)SK.push(D);else if(m.material===GFX.mat.z){const B=new Map();for(const t of D){const e=t[0],i=e[0]*3,X=p[i]-q.x,Z=p[i+2]-q.z,K=Math.floor((X*q.ux+Z*q.uz-q.a)/.85)+','+Math.floor((p[i+1]-g)/.75)+','+(Z*q.ux-X*q.uz>0?1:0);(B.get(K)||B.set(K,[]).get(K)).push(t)}SK.push(...[...B.values()].filter(a=>a.length>3).sort((a,b)=>b.length-a.length).slice(0,14))}
      const NN=SK.map(Q=>{const N=new THREE.BufferGeometry();for(const k in At)N.setAttribute(k,new THREE.BufferAttribute(kus(Q,k),At[k].itemSize));return N});const pr=ven.length?Object.keys(At).map(k=>[k,kus(ven,k)]):[];
      for(const i of zmen){const a=i*3;for(let c=3;c<9;c++)p[a+c]=p[a+c%3]}P.needsUpdate=true;
      if(ven.length){const E=new THREE.BufferGeometry();for(const[k,A]of pr)E.setAttribute(k,new THREE.BufferAttribute(A,At[k].itemSize));const e=new THREE.Mesh(E,m.material);e.castShadow=m.castShadow;e.receiveShadow=true;h.g.add(e)}
      for(const N of NN){const j=zk?.35+Math.random()*.75:.75,o=zk?5:1;volny(N,m.material,_m.identity().clone(),new V3(v.vx*j+(Math.random()-.5)*o,(zk?.8+Math.random()*2.4:1.4)+rr*.13,v.vz*j+(Math.random()-.5)*o),zk?null:new V3(v.vz*.22,(Math.random()-.5)*2.5,-v.vx*.22))}}}}
/* ---------- každý snímek ---------- */
let tz=0;O.upd=(dt,P)=>{kusy(dt);for(const v of VOZY){const u=v.u;if(u.ridic){u.ridic.visible=!!v.ridic&&!(v===P.vuz&&JZH.kam===2);const st=v.ridic?(v.ovl.b||v.ovl.h||v.brz||v.ovl.g<0&&v.v>.6||v.npc&&(v.ax||0)<-.8?2:1):0;if(u.st!==st){u.st=st;u.lak.material=u.dal.material=MODELY.autoLak(u.barva,st)}}
    const k=v.sk;if(k&&k.p>.42&&Math.hypot(v.x-P.x,v.z-P.z)<150&&Math.random()<dt*(k.p>.9?22:9)*(k.mrt||v.ridic?1:.35)){const S=Math.sin(v.face),C=Math.cos(v.face),L=v.d.len/2-.75,o=(Math.random()-.5)*.8,b=k.p>.9?.32:.86;JZH.PR.add(v.x+S*L+C*o,v.y+(v.d.m>5e3?1.5:.95),v.z+C*L-S*o,v.vx*.35+(Math.random()-.5)*.4,1.1,v.vz*.35+(Math.random()-.5)*.4,2.2,.35,2.4,k.p>.9?.34:.24,[b,b,b*1.02])}}
  tz-=dt;if(tz<0){tz=2;for(let i=ZB.length-1;i>=0;i--)if(Math.hypot(ZB[i].x-P.x,ZB[i].z-P.z)>560){for(const f of ZB[i].zpet)f();ZB.splice(i,1)}}};
O.TR=TR;O.ZB=ZB;return O})();
