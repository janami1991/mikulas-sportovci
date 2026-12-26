/* PAMÁTKY: kostel sv. Kateřiny a Čertovy skály (načítá se před svet.js; funkce se volají až při stavbě světa).
   Kostel: tvar podle fotek (Wikimedia Commons, 2013) a panoramatu mapy.cz, půdorys z OSM (116523047); výšky jsou odhad z fotek.
   Skály: poloha a obrys z ortofota ČÚZK a hranice přírodní památky, délka 133 m, stěny do 21 m nad patou. */
const PAM=(()=>{const O={},KID=116523047;
/* ---------- pomůcky ---------- */
const V3=THREE.Vector3,col=c=>new THREE.Color(c);
/* plocha vždy správnou stranou ven (o = směr ven) */
function face(gb,P,o,c){const a=P[0],b=P[1],d=P[P.length-1],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2],n=(uy*vz-uz*vy)*o[0]+(uz*vx-ux*vz)*o[1]+(ux*vy-uy*vx)*o[2];if(n<0)P=P.slice().reverse();if(P.length===3)gbTri(gb,P[0],P[1],P[2],c);else gbQuad(gb,P[0],P[1],P[2],P[3],c)}

/* ===================== KOSTEL ===================== */
O.jeK=O.je=b=>b.id===KID;
/* ohrada (souřadnice Jízdy) s vchodem na západě a na jihu; KP = první roh kostela v těch souřadnicích */
const KP=[-140.7,467.1],OHR=[[[-143.6,475.6],[-144.2,471.6],[-144.1,460.2],[-140.8,454],[-133.6,447.2],[-119,442.7],[-104.3,439.5],[-91.5,437.6],[-90.6,443.4],[-98.7,477.2],[-101.2,489.5],[-108,492.5],[-120,496.6]],[[-123.8,496.8],[-128.9,496.9],[-142.1,480.1]]];
O.kostel=b=>{const g=new THREE.Group(),P=b.p,o=P[2],l=Math.hypot(P[3][0]-o[0],P[3][1]-o[1]),ux=(P[3][0]-o[0])/l,uz=(P[3][1]-o[1])/l,vx=-uz,vz=ux;   /* u = na východ, v = na jih */
  let Y=-1e9;for(const p of P)Y=Math.max(Y,gy(p[0],p[1]));Y=(Y+gy(b.cx,b.cz))/2;const D=2.5;   /* zdi sahají pod zem kvůli svahu */
  const W=(u,v,y)=>[o[0]+ux*u+vx*v,Y+y,o[1]+uz*u+vz*v],dir=(u,v,y)=>[ux*u+vx*v,y||0,uz*u+vz*v],ry=Math.atan2(ux,uz);
  const gz=GB(),gr=GB(),gw=GB();   /* zdi, střechy a drobnosti, okna */
  const ZD=col(0xe9e2d0),SO=col(0x9a9ba0),LI=col(0xb9bcc4),RI=col(0xd5d6d6),ST=col(0x30343a),ST2=col(0x3b4047),SNH=col(0xeaf0f8),DR=col(0x5a2f1c),ZL=col(0xd9a83a),TM=col(0x14161a),SK=JZ?col(0x6d8796):col(0xffc56a),KA=col(0xb59d72);
  const box=(G,u,v,y,su,sv,sy,c)=>{const w=W(u,v,y);gbPrim(G,'box',w[0],w[1],w[2],sv,sy,su,ry,0,c)};
  /* stěna z bodu a do b (u,v), ven = n */
  const zed=(a,b2,y0,y1,c)=>{const n=[b2[1]-a[1],-(b2[0]-a[0])];face(gz,[W(a[0],a[1],y0),W(b2[0],b2[1],y0),W(b2[0],b2[1],y1),W(a[0],a[1],y1)],dir(n[0],n[1]),c)};
  /* obvod: body po směru, u kterých je venek vlevo; sokl, zeď, římsa a nárožní pásy (lizény) */
  const obvod=(Q,h,o2)=>{o2=o2||{};const n=Q.length,cu=Q.reduce((s,q)=>s+q[0],0)/n,cv=Q.reduce((s,q)=>s+q[1],0)/n,E=o2.jen||Q.map((_,i)=>i);
    for(const i of E){let a=Q[i],c=Q[(i+1)%n];const nx=c[1]-a[1],nz=-(c[0]-a[0]);if(nx*((a[0]+c[0])/2-cu)+nz*((a[1]+c[1])/2-cv)<0)[a,c]=[c,a];const L=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/L,(c[1]-a[1])/L],N=[d[1],-d[0]],y0=o2.y0||0;
      zed(a,c,y0?y0:-D,h,ZD);const pas=(s0,s1,ya,yb,t,cc)=>{const A=[a[0]+d[0]*s0+N[0]*t,a[1]+d[1]*s0+N[1]*t],B=[a[0]+d[0]*s1+N[0]*t,a[1]+d[1]*s1+N[1]*t],A0=[A[0]-N[0]*t,A[1]-N[1]*t],B0=[B[0]-N[0]*t,B[1]-N[1]*t];zed(A,B,ya,yb,cc);
        face(gz,[W(A0[0],A0[1],yb),W(A[0],A[1],yb),W(B[0],B[1],yb),W(B0[0],B0[1],yb)],[0,1,0],cc);face(gz,[W(A0[0],A0[1],ya),W(A[0],A[1],ya),W(B[0],B[1],ya),W(B0[0],B0[1],ya)],[0,-1,0],cc);face(gz,[W(A0[0],A0[1],ya),W(A[0],A[1],ya),W(A[0],A[1],yb),W(A0[0],A0[1],yb)],dir(-d[0],-d[1]),cc);face(gz,[W(B0[0],B0[1],ya),W(B[0],B[1],ya),W(B[0],B[1],yb),W(B0[0],B0[1],yb)],dir(d[0],d[1]),cc)};
      if(!y0)pas(-.07,L+.07,-D,.85,.07,SO);const lw=o2.lw||.55;if(o2.li!==0&&L>2){pas(0,lw,y0||.85,h-.3,.05,LI);pas(L-lw,L,y0||.85,h-.3,.05,LI)}pas(-.12,L+.12,h-.3,h-.12,.12,RI);pas(-.22,L+.22,h-.12,h,.22,RI)}};
  /* okno v ploše: střed (u,v), ven n (u,v), šířka, výška, patka; ob = půlkruhový oblouk */
  const okno=(u,v,n,w,h,y,ob,typ)=>{const L=Math.hypot(n[0],n[1]);n=[n[0]/L,n[1]/L];const t=[-n[1],n[0]],q=(s,yy,d)=>W(u+t[0]*s+n[0]*d,v+t[1]*s+n[1]*d,yy),N=dir(n[0],n[1]),r=w/2,yt=y+h-(ob?r:0),K=ob?10:0,
      tv=(R,e)=>{const A=[[-R,y-e],[R,y-e]];if(ob)for(let i=0;i<=K;i++){const f=i/K*Math.PI;A.push([Math.cos(f)*R,yt+Math.sin(f)*R])}else A.push([R,y+h+e],[-R,y+h+e]);return A},fan=(G,A,d,c)=>{const m=[0,y+h*.45];for(let i=0;i<A.length;i++){const a=A[i],b2=A[(i+1)%A.length];face(G,[q(m[0],m[1],d),q(a[0],a[1],d),q(b2[0],b2[1],d)],N,c)}};
    if(typ!=='maly')fan(gz,tv(r+.24,.24),.035,LI);const G=typ==='okno'||typ==='maly'?gw:gr;fan(G,tv(r,0),.06,typ==='zal'?DR:typ==='dvere'?DR:typ==='maly'&&w<.7?TM:SK);
    const tyc=(s,y0,y1,sw,c)=>{const p=q(s,(y0+y1)/2,.085);gbPrim(gr,'box',p[0],p[1],p[2],sw,y1-y0,.05,Math.atan2(N[0],N[2]),0,c)},pr=(yy,ww,sh,c,d)=>{const p=q(0,yy,d||.085);gbPrim(gr,'box',p[0],p[1],p[2],ww,sh,.05,Math.atan2(N[0],N[2]),0,c)};
    if(typ==='okno'){const c=col(0x7d8288);tyc(-w*.18,y,y+h-.12,.05,c);tyc(w*.18,y,y+h-.12,.05,c);pr(y+h*.34,w,.05,c);pr(y+h*.67,w,.05,c);pr(y-.05,w+.5,.1,LI,.1)}
    if(typ==='zal')for(let i=0;i<7;i++){const yy=y+.12+i*(h-.35)/6.4,ww=yy>yt?2*Math.sqrt(Math.max(.02,r*r-(yy-yt)**2)):w;pr(yy,ww-.08,.07,i%2?col(0x8a5a35):col(0x6d4327),.1)}
    if(typ==='dvere'){tyc(0,y,y+h,.05,col(0x3a1d10));for(const s of[-1,1])for(const yy of[y+h*.28,y+h*.7]){const p=q(s*w*.25,yy,.08);gbPrim(gr,'box',p[0],p[1],p[2],w*.34,h*.3,.04,Math.atan2(N[0],N[2]),0,col(0x74402a))}}};
  /* střešní plocha z plechu: a,b = okap, c,d = hřeben; stojaté drážky, v zimě pruh sněhu u okapu */
  const plech=(a,b2,c,d,sn)=>{const up=[0,1,0];face(gr,d?[a,b2,c,d]:[a,b2,c],up,ST);const mix=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f],L=Math.hypot(b2[0]-a[0],b2[2]-a[2]),n=Math.max(1,Math.round(L/.62));d=d||c;
    const ld=Math.hypot(c[0]-d[0],c[2]-d[2]),ex=[(b2[0]-a[0])/L,(b2[1]-a[1])/L,(b2[2]-a[2])/L],pd=(d[0]-a[0])*ex[0]+(d[1]-a[1])*ex[1]+(d[2]-a[2])*ex[2],pc=pd+ld;
    /* drážka jde kolmo k okapu až na hřeben nebo na nároží */
    const foot=[a[0]+ex[0]*pd,a[1]+ex[1]*pd,a[2]+ex[2]*pd],S=[d[0]-foot[0],d[1]-foot[1],d[2]-foot[2]],SL=Math.hypot(...S);
    for(let i=1;i<n;i++){const s=i/n*L,f=s<pd?s/Math.max(.01,pd):s>pc?(L-s)/Math.max(.01,L-pc):1;if(f<.06)continue;const A=[a[0]+ex[0]*s,a[1]+ex[1]*s+.02,a[2]+ex[2]*s],w=.028,B=[A[0]+S[0]*f,A[1]+S[1]*f,A[2]+S[2]*f],e=[ex[0]*w,ex[1]*w,ex[2]*w],T=[(A[0]+B[0])/2,(A[1]+B[1])/2+.05,(A[2]+B[2])/2],h=.05;
      face(gr,[[A[0]-e[0],A[1],A[2]-e[2]],[A[0],A[1]+h,A[2]],[B[0],B[1]+h,B[2]],[B[0]-e[0],B[1],B[2]-e[2]]],[-ex[0],.3,-ex[2]],ST2);face(gr,[[A[0]+e[0],A[1],A[2]+e[2]],[A[0],A[1]+h,A[2]],[B[0],B[1]+h,B[2]],[B[0]+e[0],B[1],B[2]+e[2]]],[ex[0],.3,ex[2]],ST2)}
    if(!LETO&&sn){const f0=.02,f1=sn,m=Math.max(4,Math.round(L/.45)),se=Math.round(a[0]*7+a[2]*3),hr=i=>f1*Math.max(.12,.55+.75*Math.sin(i*.31+se)*Math.sin(i*.13+se*2)+.35*(hashT(i*7+se)-.5));for(let i=0;i<m;i++){const s0=i/m,s1=(i+1)/m,A=mix(mix(a,b2,s0),mix(d,c,s0),f0),B=mix(mix(a,b2,s1),mix(d,c,s1),f0),C=mix(mix(a,b2,s1),mix(d,c,s1),hr(i+1)),E=mix(mix(a,b2,s0),mix(d,c,s0),hr(i));for(const p of[A,B,C,E])p[1]+=.09;face(gr,[A,B,C,E],up,SNH)}}};
  /* ---- loď a kněžiště ---- */
  const LN=21.68,SI=11.6,HE=9.2,HR=16.4,vm=SI/2,OV=.55,NAVE=[[0,0],[LN,0],[25.7,3.2],[25.7,8.4],[LN,SI],[0,SI]];
  obvod(NAVE,HE);
  /* štít na západě a střecha: sedlová, na východě valba do tří ploch */
  const yo=HE-.05,EA=W(-.35,-OV,yo),EB=W(LN+.23,-OV,yo),EC=W(25.7+OV,3.2-.23,yo),ED=W(25.7+OV,8.4+.23,yo),EE=W(LN+.23,SI+OV,yo),EF=W(-.35,SI+OV,yo),R0=W(-.35,vm,HR),R1=W(LN-1.6,vm,HR);
  face(gz,[W(0,0,HE),W(0,SI,HE),W(0,vm,HR-.25)],dir(-1,0),ZD);
  plech(EA,EB,R1,R0,.2);plech(EF,EE,R1,R0,.2);plech(EB,EC,R1,null,0);plech(EC,ED,R1,null,0);plech(ED,EE,R1,null,0);
  for(const[a,c]of[[EA,R0],[EF,R0],[R0,R1],[EB,R1],[EC,R1],[ED,R1],[EE,R1]]){const L=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);gbPrim(gr,'box',(a[0]+c[0])/2,(a[1]+c[1])/2+.05,(a[2]+c[2])/2,.2,.1,L,Math.atan2(c[0]-a[0],c[2]-a[2]),-Math.asin((c[1]-a[1])/L),ST2)}
  for(const s of[0,1])for(const u of[5.4,10.6,15.8])okno(u,s?SI:0,[0,s?1:-1],1.65,2.35,5,1,'okno');
  okno(23.7,1.6,[1.6,-2],1.4,2.2,5,1,'okno');okno(25.7,5.8,[1,0],1.4,2.2,5,1,'okno');
  /* okapy a svody */for(const s of[-1,1]){const v=s<0?-OV-.05:SI+OV+.05;box(gr,LN/2-.05,v,yo-.03,LN+.5,.14,.12,ST2);for(const u of s<0?[.35,LN-.2]:[.35]){box(gr,u,s<0?-.14:SI+.14,HE/2,.1,.1,HE,ST2)}}
  /* ---- věž ---- */
  const T0=-4.26,T1=1.64,TV0=2.93,TV1=8.83,TU=(T0+T1)/2,TVM=(TV0+TV1)/2,TH=22.6,HP=8.9,VEZ=[[T0,TV0],[T1,TV0],[T1,TV1],[T0,TV1]],zu=q=>q.map(([u,v])=>[u+(u<TU?.12:-.12),v+(v<TVM?.12:-.12)]);
  obvod(VEZ,HP,{jen:[0,2,3],lw:.7});obvod(zu(VEZ),TH,{y0:HP,lw:.7});
  const plast=(r0,y0,r1,y1,c)=>{const K=[[-1,-1],[1,-1],[1,1],[-1,1]],q=(k,r,y)=>W(TU+k[0]*r,TVM+k[1]*r,y);for(let i=0;i<4;i++){const a=K[i],d=K[(i+1)%4];face(gr,[q(a,r0,y0),q(d,r0,y0),q(d,r1,y1),q(a,r1,y1)],[...dir((a[0]+d[0])/2,(a[1]+d[1])/2)].map((v,i2)=>i2===1?.6:v),c)}};
  /* římsa se stříškou ve výšce okapu lodi (jen kolem volné části) */for(const[a,c,n]of[[[T0-.4,TV0-.4],[0,TV0-.4],[0,-1]],[[T0-.4,TV1+.4],[0,TV1+.4],[0,1]],[[T0-.4,TV0-.4],[T0-.4,TV1+.4],[-1,0]]]){const i=n[0]?[[T0+.12,TV0+.12],[T0+.12,TV1-.12]]:[[T0+.12,n[1]<0?TV0+.12:TV1-.12],[0,n[1]<0?TV0+.12:TV1-.12]];face(gr,[W(a[0],a[1],HP),W(c[0],c[1],HP),W(i[1][0],i[1][1],HP+.55),W(i[0][0],i[0][1],HP+.55)],[dir(n[0],n[1])[0],1.2,dir(n[0],n[1])[2]],LETO?ST:SNH)}
  plast(3.75,TH-.05,3.0,TH+.5,ST);plast(3.0,TH+.5,2.0,TH+1.25,ST2);face(gr,[[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>W(TU+k[0]*3.75,TVM+k[1]*3.75,TH-.05)),[0,-1,0],ST);
  /* báň: rotační tvar s plechovými žebry */
  const ban=(cu,cv,PR,seg,c1,c2)=>{for(let i=1;i<PR.length;i++){const[r0,y0]=PR[i-1],[r1,y1]=PR[i];for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2,d=(k+1)/seg*Math.PI*2,m=(a+d)/2,p=(r,y,f)=>W(cu+Math.cos(f)*r,cv+Math.sin(f)*r,y),s=(r1-r0)/Math.max(.01,Math.abs(y1-y0)),cc=k%2?c1:c2;
      if(r0<.012)face(gr,[p(r0,y0,a),p(r1,y1,d),p(r1,y1,a)],dir(Math.cos(m),Math.sin(m),-s),cc);else if(r1<.012)face(gr,[p(r0,y0,a),p(r0,y0,d),p(r1,y1,a)],dir(Math.cos(m),Math.sin(m),-s),cc);else face(gr,[p(r0,y0,a),p(r0,y0,d),p(r1,y1,d),p(r1,y1,a)],dir(Math.cos(m),Math.sin(m),-s*(y1>y0?1:-1)),cc)}}};
  const kriz=(cu,cv,y,h)=>{const w=W(cu,cv,y+h/2);gbPrim(gr,'box',w[0],w[1],w[2],.07,h,.07,ry,0,ZL);const q=W(cu,cv,y+h*.68);gbPrim(gr,'box',q[0],q[1],q[2],h*.5,.07,.07,ry+Math.PI/2,0,ZL)};
  const y=TH+1.2;ban(TU,TVM,[[2.0,y-.1],[2.05,y+.15],[2.45,y+.55],[2.85,y+1.15],[3.02,y+1.8],[2.95,y+2.45],[2.6,y+3.1],[2.05,y+3.7],[1.55,y+4.2],[1.25,y+4.7],[1.12,y+5.2]],24,ST,ST2);
  const y2=y+5.2;ban(TU,TVM,[[1.12,y2],[1.45,y2+.1],[1.45,y2+.22],[1.12,y2+.3],[1.08,y2+1.25],[1.55,y2+1.32],[1.5,y2+1.45],[1.1,y2+1.75]],8,ST,ST2);
  for(let k=0;k<8;k++){const a=(k+.5)/8*Math.PI*2,w=W(TU+Math.cos(a)*1.0,TVM+Math.sin(a)*1.0,y2+.78),d=dir(Math.cos(a),Math.sin(a));gbPrim(gr,'box',w[0],w[1],w[2],.42,.66,.08,Math.atan2(d[0],d[2]),0,TM)}
  const y3=y2+1.7;ban(TU,TVM,[[1.05,y3],[1.28,y3+.35],[1.3,y3+.7],[1.0,y3+1.15],[.55,y3+1.55],[.28,y3+2],[.12,y3+2.7],[.06,y3+3.3]],16,ST,ST2);ban(TU,TVM,[[.01,y3+3.2],[.24,y3+3.32],[.3,y3+3.5],[.24,y3+3.68],[.01,y3+3.8]],12,ZL,ZL);kriz(TU,TVM,y3+3.7,1.5);
  /* okna, hodiny a dveře věže */
  const ST4=[[TU,TV1-.12,[0,1]],[TU,TV0+.12,[0,-1]],[T0+.12,TVM,[-1,0]],[T1-.12,TVM,[1,0]]];
  const cif=O.cif||(O.cif=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);x.fillStyle='#f4f1e8';x.beginPath();x.arc(0,0,62,0,7);x.fill();x.strokeStyle='#23262b';x.lineWidth=4;x.beginPath();x.arc(0,0,60,0,7);x.stroke();x.fillStyle='#17191c';x.font='bold 17px Georgia,serif';x.textAlign='center';x.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((s,i)=>{const a=i*Math.PI/6;x.save();x.rotate(a);x.fillText(s,0,-47);x.restore()});x.lineCap='round';x.lineWidth=6;x.beginPath();x.moveTo(0,8);x.lineTo(-14,24);x.moveTo(0,0);x.lineTo(17,-22);x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(4,-42);x.stroke();return new THREE.CanvasTexture(c)})());
  for(const[u,v,n]of ST4){okno(u,v,n,1.25,1.95,18.6,1,'zal');okno(u,v,n,.5,.65,14.2,0,'maly');const w=W(u+n[0]*.08,v+n[1]*.08,21.5),d=dir(n[0],n[1]),m=new THREE.Mesh(new THREE.CircleGeometry(.62,28),new THREE.MeshLambertMaterial({map:cif,emissive:JZ?0:0x55503f}));m.position.set(...w);m.rotation.y=Math.atan2(d[0],d[2]);g.add(m)}
  okno(T0,TVM,[-1,0],.55,.75,5.6,0,'maly');okno(T0,TVM,[-1,0],1.7,2.6,.12,0,'dvere');box(gr,T0-.55,TVM,-.35,1.1,2.6,.9,col(0x9b958a));
  /* schodišťová věžička v rohu */
  {const Q=[[-2.27,TV1],[0,TV1],[0,11.1],[-2.27,11.1]];obvod(Q,6.1,{jen:[2,3],lw:.3});const a=W(-2.6,TV1,6.1),c=W(-2.6,11.45,6.1),d=W(0,11.45,6.1),t=W(0,TV1,8.2);face(gr,[a,c,t],dir(-1,0,1),ST);face(gr,[c,d,t],dir(0,1,1),ST);okno(-1.2,11.1,[0,1],.35,.55,3.4,0,'maly')}
  /* ---- sakristie: nižší a vyšší díl ---- */
  const valba=(u0,u1,v0,v1,he,hr,sn)=>{const o3=.45,a=W(u0-o3,v1+o3,he),b2=W(u1+o3,v1+o3,he),c=W(u1+o3,v0,he),d=W(u0-o3,v0,he),k=Math.min((u1-u0)/2,(v1-v0)*.8),e=W(u0+k,v0,hr),f=W(u1-k,v0,hr);plech(a,b2,f,u1-u0-2*k>.05?e:null,sn);face(gr,[a,d,e],dir(-1,0,1),ST);face(gr,[b2,c,f],dir(1,0,1),ST)};
  obvod([[10.2,SI],[15.7,SI],[15.7,15],[10.2,15]],3.5,{jen:[2,3],lw:.4});valba(10.2,15.7,SI,15,3.5,5.1,.75);
  obvod([[15.7,SI],[21.7,SI],[21.7,16],[15.7,16]],5.6,{jen:[1,2,3],lw:.4});valba(15.7,21.7,SI,16,5.6,8.3,.4);
  okno(12.9,15,[0,1],.75,.7,2,0,'maly');for(const u of[18.7]){okno(u,16,[0,1],.95,1.25,1.25,0,'okno');okno(u,16,[0,1],.8,.75,4.1,0,'maly')}okno(21.7,13.8,[1,0],.95,1.25,1.25,0,'okno');
  /* ---- sanktusník na hřebeni ---- */
  {const u=11.6,v=vm,B=col(0x5b3426),q=(r0,ya,r1,yb,c)=>{const K=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const a=K[i],d=K[(i+1)%4],n=dir((a[0]+d[0])/2,(a[1]+d[1])/2,.3);face(gr,[W(u+a[0]*r0,v+a[1]*r0,ya),W(u+d[0]*r0,v+d[1]*r0,ya),W(u+d[0]*r1,v+d[1]*r1,yb),W(u+a[0]*r1,v+a[1]*r1,yb)],n,c)}};
    q(.72,HR-1,.62,HR+.75,B);q(.85,HR+.75,.6,HR+.95,ST);q(.52,HR+.95,.52,HR+1.95,B);for(const[n0,n1]of[[0,1],[0,-1],[1,0],[-1,0]]){const w=W(u+n0*.5,v+n1*.5,HR+1.45),d=dir(n0,n1);gbPrim(gr,'box',w[0],w[1],w[2],.5,.66,.08,Math.atan2(d[0],d[2]),0,TM)}q(.95,HR+1.9,.55,HR+2.25,ST);
    ban(u,v,[[.5,HR+2.2],[.68,HR+2.5],[.66,HR+2.8],[.4,HR+3.15],[.16,HR+3.5],[.07,HR+4.1]],12,ST,ST2);ban(u,v,[[.01,HR+4.05],[.15,HR+4.15],[.15,HR+4.3],[.01,HR+4.4]],8,ZL,ZL);kriz(u,v,HR+4.35,.85)}
  /* ---- socha světce na podstavci s balustrádou (jižně od sakristie) ---- */
  {const u=14.4,v=20.5,w=W(u,v,0),yb=gy(w[0],w[2])-Y,K=[[-1.7,-1.1],[1.7,-1.1],[1.7,1.1],[-1.7,1.1]];
    box(gr,u,v,yb+.1,3.7,2.5,.5,KA);for(let i=0;i<4;i++){const a=K[i],d=K[(i+1)%4],L=Math.hypot(d[0]-a[0],d[1]-a[1]);box(gr,u+(a[0]+d[0])/2,v+(a[1]+d[1])/2,yb+1.05,a[0]===d[0]?.22:L+.2,a[0]===d[0]?L+.2:.22,.14,KA);const n=Math.round(L/.34);for(let k=0;k<=n;k++)box(gr,u+a[0]+(d[0]-a[0])*k/n,v+a[1]+(d[1]-a[1])*k/n,yb+.68,.12,.12,.66,KA)}
    box(gr,u,v,yb+.95,1.25,1.05,1.4,KA);box(gr,u,v,yb+1.7,1.45,1.25,.16,KA);box(gr,u,v,yb+2.1,.85,.75,.7,KA);
    const s=col(0xa38c62),y0=yb+2.4;ban(u,v,[[.42,y0],[.46,y0+.25],[.36,y0+.8],[.33,y0+1.15],[.38,y0+1.4],[.2,y0+1.62],[.1,y0+1.68]],10,s,KA);ban(u,v,[[.02,y0+1.66],[.14,y0+1.76],[.155,y0+1.88],[.12,y0+2.0],[.17,y0+2.02],[.13,y0+2.14],[.02,y0+2.16]],10,s,s);box(gr,u-.32,v+.2,y0+1.15,.12,.12,.6,s);box(gr,u+.1,v+.33,y0+1.2,.5,.1,.1,s);box(gr,u+.22,v+.42,y0+1.35,.06,.06,.75,ZL);box(gr,u+.22,v+.42,y0+1.55,.34,.06,.06,ZL);O.socha=[w[0],w[2]]}
  /* ---- ohrada kolem kostela (panorama 2023): kamenná podezdívka, hnědé laťky, šindelová stříška, kamenné pilíře ---- */
  {const KM=col(0x9d978a),LT=col(0x4b2f22),SD=col(0x5d4636),dx=P[0][0]-KP[0],dz=P[0][1]-KP[1];O.ohr=[];
   const pil=(x,z,h)=>{const y=groundH(x,z);gbPrim(gz,'box',x,y+h/2-.3,z,.42,h+.6,.42,0,0,KM);gbPrim(gr,'box',x,y+h+.04,z,.56,.1,.56,0,0,LETO?SD:SNH)};
   for(const L of OHR)for(let i=1;i<L.length;i++){const ax=L[i-1][0]+dx,az=L[i-1][1]+dz,bx=L[i][0]+dx,bz=L[i][1]+dz,l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/3.2)),a=Math.atan2(bx-ax,bz-az),ex=(bx-ax)/l,ez=(bz-az)/l;O.ohr.push([ax,az,bx,bz]);
     for(let k=0;k<n;k++){const x0=ax+(bx-ax)*k/n,z0=az+(bz-az)*k/n,x1=ax+(bx-ax)*(k+1)/n,z1=az+(bz-az)*(k+1)/n,y0=groundH(x0,z0),y1=groundH(x1,z1),s=l/n,pt=-Math.atan2(y1-y0,s),LL=Math.hypot(s,y1-y0),cx=(x0+x1)/2,cz=(z0+z1)/2,cy=(y0+y1)/2;
       gbPrim(gz,'box',cx,cy+.02,cz,.3,.75,LL,a,pt,KM);for(const yy of[.55,1.02])gbPrim(gr,'box',cx,cy+yy,cz,.05,.08,LL,a,pt,LT);const m=Math.round(s/.17);for(let q=0;q<m;q++){const f=(q+.5)/m;gbPrim(gr,'box',x0+(x1-x0)*f+ez*.04,y0+(y1-y0)*f+.76,z0+(z1-z0)*f-ex*.04,.025,.76,.095,a,0,LT)}
       for(const sd of[-1,1]){const o=(yy,w)=>[[x0+ez*w*sd,y0+yy,z0-ex*w*sd],[x1+ez*w*sd,y1+yy,z1-ex*w*sd]],[A,B]=o(1.12,.27),[C,E]=o(1.3,0);face(gr,[A,B,E,C],[ez*sd,1.5,-ex*sd],LETO?SD:SNH);face(gr,[[A[0],A[1]-.05,A[2]],[B[0],B[1]-.05,B[2]],B,A],[ez*sd,0,-ex*sd],LT)}
       if(k%2===0||k===n-1)pil(k===n-1&&k%2?x1:x0,k===n-1&&k%2?z1:z0,1.28)}
     if(i===L.length-1)pil(bx,bz,1.45)}
   /* dřevěný kříž u západního vchodu */const x=-143+dx,z=478.2+dz,y=groundH(x,z);gbPrim(gr,'box',x,y+1.6,z,.16,3.6,.16,.2,0,LT);gbPrim(gr,'box',x,y+2.55,z,.14,.14,1.5,.2,0,LT)}
  const m1=gbMesh(gz,MAT.house),m2=gbMesh(gr,MAT.vc);for(const m of[m1,m2]){m.castShadow=m.receiveShadow=true;g.add(m)}m1.userData.houses=true;
  const m3=gbMesh(gw,JZ?new THREE.MeshPhongMaterial({vertexColors:true,specular:0x99aabb,shininess:80,side:THREE.DoubleSide}):new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));g.add(m3);return g};

/* ===================== ČERTOVY SKÁLY ===================== */
/* souřadnice Jízdy (= strana Nádraží); v obchůzce se posunou podle budovy, která je v obou mapách */
const S0=[-399.7,-936.6],SD=[.8314,-.5557],SF=[.5557,.8314],SL=137.2;
const FR=[[0,1],[19,1.6],[30,1.5],[42,1.1],[55,2.4],[71,4],[85,4.6],[92,5.9],[104,3.7],[124,4.2],[137.2,1.8]],BK=[[0,-2.6],[11,-6],[27,-6.6],[42,-7.8],[50,-7.8],[68,-5.2],[76,-10.4],[86,-9.4],[99,-8],[117,-7],[137.2,-4.4]];
/* výška hrany nad patou stěny podle fotek (zleva = od západu) */
const HK=[[0,2.5],[6,5],[14,8],[22,9.5],[30,12],[36,15],[42,18],[47.5,20.6],[50.6,21],[51.4,12.5],[53,12.5],[53.6,16],[57,17.2],[60,18.6],[60.6,13],[61.6,13],[62.4,18.4],[65,20],[68,20.4],[68.7,13],[73,14.4],[77,17],[82,18.6],[82.4,9],[83.5,9],[84.1,18.8],[86,21.2],[99,20.6],[99.7,13.4],[103,12.2],[108,13.4],[113,11.6],[117.6,9.2],[118.7,6.4],[119.2,.2],[121.2,.2],[121.7,4.2],[122.8,7.2],[128,6],[133,4],[137.2,1.2]];
const PRUCH=[119.0,121.4];
const lin=(K,x)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return K[K.length-1][1]};
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const KOT=[[116523005,-346,-836.4],[116523087,-379.4,-833.4]];   /* první bod budovy v souřadnicích Jízdy */
let pos;function posun(){if(pos!==undefined)return pos;pos=null;if(JZ)return pos=[0,0];for(const[id,x,z]of KOT){const b=M.b.find(q=>q.id===id);if(b)return pos=[b.p[0][0]-x,b.p[0][1]-z]}return pos}
const bod=(u,t)=>[S0[0]+SD[0]*u+SF[0]*t+pos[0],S0[1]+SD[1]*u+SF[1]*t+pos[1]];
const ut=(x,z)=>{x-=S0[0]+pos[0];z-=S0[1]+pos[1];return[x*SD[0]+z*SD[1],x*SF[0]+z*SF[1]]};
/* je bod ve skále nebo těsně u ní? (stromy tam nerostou) */
O.skala=(x,z)=>{if(!posun())return false;const[u,t]=ut(x,z);return u>-3&&u<SL+3&&t<lin(FR,u)+7&&t>lin(BK,u)-1.2};
/* louka pod stěnou je volná (ortofoto), jen pár mladých stromků; u vchodu do kostela strom nestojí */
const LOU=[[0,8],[28,10],[36,26],[56,44],[112,46],[120,18],[137,9]];
O.volno=(x,z,h,i)=>{if(posun()){const[u,t]=ut(x,z);if(u>5&&u<SL&&t>0&&t<lin(LOU,u)&&!(h<7&&hashT(Math.round(x*7+z*3))<.12))return true}const k=O.kb||(O.kb=B.find(O.jeK)||1);if(k!==1){const P=k.p,dx=x-(P[0][0]+P[12][0])/2,dz=z-(P[0][1]+P[12][1])/2;if(dx*dx+dz*dz<121&&!inPoly(x,z,P)&&dx<3)return true}return false};
/* vysoké smrky a borovice hned za skálou (fotky): [x,z,výška,0 = jehličnan] */
O.stromy=()=>{if(!posun())return[];const rn=GFX.rng(41),A=[];for(let u=1;u<SL;u+=1.5+rn()*1.7){if(u>PRUCH[0]-2&&u<PRUCH[1]+2)continue;const p=bod(u,lin(BK,u)-2.4-rn()*7);A.push([+p[0].toFixed(1),+p[1].toFixed(1),Math.round(17+rn()*9),rn()<.86?0:1])}return A};
/* stezka po hřebeni (OSM 37726881) vede těsně za skálou, ne skrz ni */
O.cesty=()=>{if(!posun())return;const r=M.r.find(q=>q.id===37726881);if(r)r.p=r.p.map(p=>{const[u,t]=ut(p[0],p[1]);if(u<2||u>SL-3||t>lin(FR,u)+.5||t<lin(BK,u)-1.6)return p;const q=bod(u,lin(BK,u)-1.8);return[+q[0].toFixed(1),+q[1].toFixed(1)].concat(p.slice(2))})};
/* šum */
const h3=(x,y,z)=>{let n=(x*374761393+y*668265263+z*1440662683)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function n2(x,y,s){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),f=(p,q)=>h3(p,q,s);return(f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v}
const fb=(x,y,s)=>n2(x,y,s)*.55+n2(x*2.1,y*2.1,s+7)*.28+n2(x*4.3,y*4.3,s+13)*.17;
/* bloky: šikmé spáry stoupající doprava (celou stěnou) + nepravidelné ložné spáry; vrací [posun bloku, hloubka spáry 0–1, zaoblení hrany] */
const JW=7.2;function bloky(u,h,sd){const kr=(fb(u*.11,h*.11,sd+3)-.5)*5+(fb(u*.45,h*.45,sd+4)-.5)*1.1,a=(u-h*.5+kr)/JW,i=Math.floor(a),fa=a-i,J=q=>h3(q,0,sd)*.55+.02,j0=J(i),j1=J(i+1);let c=i,l=fa-j0,r=1+j1-fa,jl=i,jr=i+1;if(fa<j0){c=i-1;l=fa+1-J(i-1);r=j0-fa;jl=i-1;jr=i}
  const sl=.35+.65*h3(jl,3,sd),sr=.35+.65*h3(jr,3,sd),el=l*JW*.89/sl,er=r*JW*.89/sr,hh=4.5+h3(c,5,sd)*6,b=(h+u*(.05+.16*h3(c,6,sd))+(fb(u*.17,h*.17,sd+9)-.5)*3.4+(fb(u*.6,h*.6,sd+10)-.5)*.8+h3(c,9,sd)*hh)/hh,k=Math.floor(b),fb2=b-k,S=q=>{const w=h3(c,q+20,sd);return w<.22?0:.3+.7*w},s0=S(k),s1=S(k+1),e0=s0?fb2*hh/s0:9,e1=s1?(1-fb2)*hh/s1:9,ev=Math.min(el,er),eh=Math.min(e0,e1),e=Math.min(ev,eh);
  /* velký blok bez spáry drží pohromadě */const kk=(s0?k:k-1);
  return[(h3(c,3,sd)-.5)*1.5+(h3(c,kk+40,sd)-.5)*1.1+(fa-.5)*(h3(c,kk+80,sd)-.5)*1.4,Math.exp(-(e*e)/.075),Math.exp(-e/.4)]}
O.skaly=()=>{if(!posun())return null;const g=new THREE.Group(),Q=GFX.q===undefined?2:GFX.q,DU=Q===2?.3:Q===1?.46:.7,nf=Q===2?74:Q===1?48:32,nc=7,nb=Q===2?26:18,NR=nf+nc+nb+1,P=[],C=[],U=[],I=[];
  const tk=c=>[c.r,c.g,c.b],SE=[.66,.665,.635],SV=[.88,.86,.79],ZLU=[.92,.77,.53],MO=[.42,.48,.27],mix=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
  /* sloupce sítě: rovnoměrně, u schodů v hraně a u průchodu hustě (boky věží) */
  const ZL=[[50.5,51.5,10],[52.9,53.7,6],[59.9,60.7,7],[61.5,62.5,6],[67.9,68.8,8],[81.9,82.5,9],[83.4,84.2,9],[98.9,99.8,9],[117.6,119.3,16],[121.1,122.8,14]],US=[];for(let u=0;u<SL;u+=DU)if(!ZL.some(z=>u>z[0]&&u<z[1]))US.push(u);US.push(SL);for(const[a,b,n]of ZL)for(let k=0;k<=n;k++)US.push(a+(b-a)*k/n);US.sort((a,b)=>a-b);const nu=US.length-1;
  const patY=(K,u)=>{const p=bod(u,lin(K,u));return gy(p[0],p[1])},vyh=u=>{let s=0;for(let k=-4;k<=4;k++)s+=patY(FR,clamp(u+k*.6,0,SL));return s/9};
  for(let i=0;i<=nu;i++){const u=US[i],F=lin(FR,u),K=lin(BK,u),gF=vyh(u),gK=patY(BK,u),bok=ss(117.2,118.4,u)*(1-ss(122,123.2,u)),pr=u>PRUCH[0]&&u<PRUCH[1],H0=lin(HK,u)+(pr?0:(fb(u*.5,1,21)-.5)*2.2),H=Math.max(pr?-.8:.8,H0),top=pr?Math.min(gF,gK)-.8:Math.max(gF+H,gK+Math.min(1.5,H*.25)),
      cap=Math.max(ss(83.6,84.6,u)*(1-ss(98.4,99.4,u)),ss(43,45,u)*(1-ss(50,51,u)),ss(63,64.4,u)*(1-ss(67.6,68.6,u))),W0=F-K,run=Math.min(W0*.55,H*.2+Math.max(0,H-15)*.12),cw=Math.min(W0*.3,2.8);
    for(let j=0;j<NR;j++){let t,y,fr=0,nn=0,h,yl=0;
      if(j<=nf){const y0=gF-1.6;y=Math.min(top,y0+24.6*j/nf);h=y-gF;const qh=clamp(h/Math.max(2,H),0,1);t=F-Math.min(run,Math.max(0,h)*.2+Math.max(0,h-15)*.12);fr=1;nn=1;
        const hz=12.4+(fb(u*.14,3,8)-.5)*2.4+(u-90)*.02,z0=ss(hz-.9,hz-.1,h)*(1-ss(hz+.25,hz+.5,h))*ss(13.5,15,H);t-=z0*(.3+1.05*cap);yl=ss(hz-2.2,hz-.5,h)*(1-ss(hz+.2,hz+.7,h))*ss(13.5,15,H)*(.35+.65*cap);t+=ss(hz+.3,hz+.6,h)*(1-ss(H-1.6,H,h))*1.1*cap;
        const zz=ss(-.6,.4,h)*(1-ss(.8,1.8,h));t-=zz*.35*(fb(u*.3,0,5)>.5?1:.2);yl=Math.max(yl,ss(0,.8,h)*(1-ss(2,3.5,h))*ss(.52,.66,fb(u*.13,2,31)))}
      else if(j<=nf+nc){const q=(j-nf)/nc;t=F-run-cw*q;y=top+Math.sin(q*Math.PI)*.35-(q>.7?(q-.7)*1.2:0);h=y-gF;nn=0}
      else{const q=(j-nf-nc)/nb,y0=gK-1.6;y=top-.36+(y0-top+.36)*q;h=y-gF;const zb=F-run-cw;t=zb+(K-zb)*Math.pow(q,.8);nn=-1}
      const sd=nn<0?77:11,[bl,sp,ob]=bloky(u,h,sd),sil=pr?.15:Math.min(1,H/6),rg=(fb(u*.33,h*.33,sd+1)-.5)*1.5+(fb(u*1.1,h*1.1,sd+6)-.5)*.6+(fb(u*2.6,h*2.6,sd+2)-.5)*.26;
      const ry=Math.abs(fb(u*.55+h*.1,h*.8-u*.25,sd+5)-.5)*2,tr=Math.exp(-ry*ry/.0016)*.5;let d=(bl-sp*.75-ob*.16+rg-tr*.22)*sil;if(nn)t+=nn*d;else y+=d*.45-sp*.25*sil;if(j<=nf&&top-y<1)y-=(ob*.3+(fb(u*.9,3,sd)-.5)*.5)*(1-(top-y));
      const sk=pr?0:.2*Math.max(0,h-5)*(1-ss(110,118,u)),pp=bod(clamp(u+sk*ss(3,9,H)+bok*ss(0,1.5,h)*((fb(t*.7,h*.5,71)-.5)*1.5+(fb(t*1.7,h*1.7,72)-.5)*.6),0,SL),t);P.push(pp[0],y,pp[1]);U.push(u/4,(j<=nf?h:h+t)/4);
      let c=mix(SE,SV,ss(.32,.68,fb(u*.22,h*.22,41)));c=mix(c,[.40,.41,.40],ss(.5,.78,fb(u*.9,h*.13,51))*.6);c=mix(c,ZLU,clamp(yl,0,1)*.8);const br=(1-.62*sp)*(1-.12*ob)*(1-.4*tr)*(.86+.28*fb(u*3,h*3,61));C.push(c[0]*br,c[1]*br,c[2]*br)}
    if(i)for(let j=1;j<NR;j++){const a=(i-1)*NR+j-1,b=i*NR+j-1;I.push(a,b,b+1,a,b+1,a+1)}}
  /* balvany pod stěnou a za ní */
  const rn=GFX.rng(77),kam=(u,t,r,sy)=>{const G=new THREE.IcosahedronGeometry(1,Q===2?4:3),A=G.attributes.position,o=P.length/3,p=bod(u,t),y=gy(p[0],p[1]),a=rn()*6.3,ca=Math.cos(a),sa=Math.sin(a),sd=Math.floor(rn()*900),sx=r*(1+rn()*.5),sz=r*(.75+rn()*.4);
    for(let i=0;i<A.count;i++){let x=A.getX(i),yy=A.getY(i),z=A.getZ(i);const f=1+(n2(x*1.6+9+z*1.1,yy*1.6+9-z*.7,sd)-.5)*.62+(n2(x*4+20,yy*4+z*4+20,sd+1)-.5)*.14;const m=Math.max(Math.abs(x),Math.abs(yy),Math.abs(z)),k=f*(.62+.38*.78/m);x*=k*sx;z*=k*sz;yy*=k*r*sy;P.push(p[0]+x*ca+z*sa,y+yy+r*sy*.3,p[1]-x*sa+z*ca);U.push((x+z)/4,(yy+z*.5)/4);const c=mix(SE,SV,n2(x*.8+50,yy*.8+z*.6+50,sd+2)),b=.82+.3*n2(x*3+40,yy*3+z*2+40,sd+3);C.push(c[0]*b,c[1]*b,c[2]*b);I.push(o+i)}};
  for(const[u,t,r,s]of[[101,1.6,1.5,.7],[105,2.2,1.9,.65],[109.5,1.7,1.5,.7],[113,1.6,1.8,.6],[116.8,2.1,1.2,.75],[126,2.6,1.3,.7],[131,2.2,1,.8],[135.5,.5,1.3,.7],[88,5.2,1,.6],[66,2.6,.9,.6],[45,1.8,1.1,.7],[24,1.2,1.2,.7],[9,.6,1.3,.8],[2,-1,1.5,.7]])kam(u,t,r,s);
  for(let i=0;i<(Q?16:8);i++){const u=14+rn()*112;if(u>116&&u<124)continue;kam(u,lin(BK,u)-.4-rn()*2.6,.5+rn()*1.1,.55+rn()*.3)}
  let G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);const nv=(nu+1)*NR;G.computeVertexNormals();
  /* balvany mají trojúhelníky zvlášť: normála podle polohy (hladké) */
  {const N=G.attributes.normal,mp=new Map();for(let i=nv;i<P.length/3;i++){const k=Math.round(P[i*3]*200)+','+Math.round(P[i*3+1]*200)+','+Math.round(P[i*3+2]*200);let q=mp.get(k);if(!q)mp.set(k,q=[0,0,0]);q[0]+=N.getX(i);q[1]+=N.getY(i);q[2]+=N.getZ(i)}
   for(let i=nv;i<P.length/3;i++){const q=mp.get(Math.round(P[i*3]*200)+','+Math.round(P[i*3+1]*200)+','+Math.round(P[i*3+2]*200)),l=Math.hypot(...q)||1;N.setXYZ(i,q[0]/l,q[1]/l,q[2]/l)}
   /* vršky: v létě mech a hlína, v zimě sníh */
   for(let i=0;i<P.length/3;i++){const ny=N.getY(i),x=P[i*3],z=P[i*3+2],m=fb(x*.35,z*.35,91);if(!LETO){const f=ss(.45,.72,ny+(m-.5)*.35);const q=mix(C.slice(i*3,i*3+3),[.88,.92,.98],f);C[i*3]=q[0];C[i*3+1]=q[1];C[i*3+2]=q[2]}else{const f=ss(.66,.92,ny)*ss(.42,.62,m)*.75,q=mix(C.slice(i*3,i*3+3),MO,f);C[i*3]=q[0];C[i*3+1]=q[1];C[i*3+2]=q[2]}}}
  G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const tx=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S),per=(a,b,f,s)=>{const i=Math.floor(a*f),j=Math.floor(b*f),u=a*f-i,v=b*f-j,e=u*u*(3-2*u),w=v*v*(3-2*v),q=(p,r)=>h3((p%f+f)%f,(r%f+f)%f,s);return(q(i,j)*(1-e)+q(i+1,j)*e)*(1-w)+(q(i,j+1)*(1-e)+q(i+1,j+1)*e)*w};
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){const a=i/S,b=j/S,v=per(a,b,8,1)*.3+per(a,b,20,2)*.27+per(a,b,48,3)*.23+per(a,b,110,4)*.2,k=Math.round(178+v*82-(per(a,b,34,5)>.82?26:0)),o=(j*S+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=k;im.data[o+3]=255}x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
  const mt=new THREE.MeshPhongMaterial({vertexColors:true,map:tx,bumpMap:tx,bumpScale:.09,specular:0x0c0d0e,shininess:6,side:THREE.DoubleSide}),ms=new THREE.Mesh(G,mt);ms.castShadow=ms.receiveShadow=true;g.add(ms);
  /* naučná tabule se stříškou, rozcestník a přístřešek s lavicemi na louce */
  {const gb=GB(),D1=col(0x4a2f22),D2=col(0x6b4632),B1=col(0xe8efe6),up=(u,t,rot,f)=>{const p=bod(u,t),y=groundH(p[0],p[1]),a=Math.atan2(SF[0],SF[1])+rot,c=Math.cos(a),s=Math.sin(a);f((x,yy,z,sx,sy,sz,cl,rz)=>gbPrim(gb,'box',p[0]+x*c+z*s,y+yy,p[1]-x*s+z*c,sx,sy,sz,a,0,cl,rz||0))};
    up(104,19,0,b=>{for(const x of[-.75,.75])b(x,1.05,0,.12,2.3,.12,D1);b(0,1.35,.03,1.45,.95,.05,D2);b(0,1.35,.065,1.32,.84,.03,B1);b(-.3,1.45,.085,.55,.4,.01,col(0x8fb27a));b(.35,1.4,.085,.5,.55,.01,col(0xc9d4c4));b(0,1.7,.085,1.2,.1,.01,col(0x2f6b45));for(const s of[-1,1])b(0,2.28,s*.24,1.9,.05,.6,D1);b(0,2.38,0,1.9,.05,.2,LETO?D1:col(SN(0x4a2f22)))});
    up(107.5,17.5,.2,b=>{b(0,1.35,0,.16,2.9,.16,D1);b(0,2.1,.1,.5,.36,.04,B1);b(0,1.65,.1,.7,.2,.04,col(0xf3e9b0));b(0,1.4,.1,.7,.2,.04,col(0xf3e9b0));b(0,2.86,0,.75,.06,.75,D1);b(0,2.96,0,.4,.1,.4,LETO?D1:col(SN(0x4a2f22)))});
    up(122,24,.5,b=>{for(const x of[-1.35,1.35])for(const z of[-.75,.75])b(x,1.05,z,.14,2.3,.14,D1);for(const z of[-.45,.45])b(0,2.35+(.45-Math.abs(z))*.1,z,3.4,.07,1.05,LETO?D2:col(SN(0x6b4632)));b(0,2.5,0,3.4,.07,.35,LETO?D1:col(SN(0x4a2f22)));b(0,.75,0,2.1,.07,.7,D2);for(const x of[-.8,.8])b(x,.35,0,.1,.75,.55,D1);for(const z of[-.72,.72]){b(0,.45,z,2.2,.06,.32,D2);for(const x of[-.85,.85])b(x,.2,z,.1,.45,.28,D1)}});
    const m=gbMesh(gb,MAT.vc);m.castShadow=m.receiveShadow=true;g.add(m)}
  return g};
/* kolize: obvod skály po 1,5 m, průchod zůstává volný */
O.deska=[[104,19],[107.5,17.5],[122,24]];
O.kolize=()=>{const k=B.find(O.jeK);if(k&&O.socha)addCirc(O.socha[0],O.socha[1],1.9);if(k&&O.ohr)for(const s of O.ohr)addWallSeg(s[0],s[1],s[2],s[3],.18,1.2);if(!posun())return;
  let A=null,Z=null;const stena=(a,b)=>addWallSeg(a[0],a[1],b[0],b[1],.25,0),kraj=(a,b)=>stena(a,b),n=Math.round(SL/1.5);
  for(let i=0;i<=n;i++){const u=i/n*SL;if(u>PRUCH[0]-.7&&u<PRUCH[1]+.7){if(A){kraj(A,Z);A=null}continue}const f=bod(u,lin(FR,u)-.3),z=bod(u,lin(BK,u)+.3);if(A){stena(A,f);stena(Z,z)}else kraj(f,z);A=f;Z=z}if(A)kraj(A,Z);
  if(O.deska)for(const[u,t]of O.deska){const p=bod(u,t);addCirc(p[0],p[1],t===24?1.5:.5)}};
O._={face,posun};
O.stavba=O.kostel;
return O})();
