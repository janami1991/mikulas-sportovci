/* Hra Jízda – nejjednodušší stromy na dálku (jehličnan 7,6 m, listnáč 4,6 m) */
'use strict';
GFX.dalky=kind=>{const M=new GFX.Mod(),L=!!GFX.leto,t=new THREE.Color(),c=(a,b,k)=>GFX.col(a).lerp(GFX.col(b),k);
  if(kind){if(L){const g=new THREE.IcosahedronGeometry(1,0);const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i),p.getY(i),p.getZ(i));M.add(g,'m',(v,q)=>t.copy(c(0x2f5a24,0x628f3e,GFX.ss(-.6,1,q.y))),0,2.6,0,0,0,0,1.6,1.75,1.6)}
    else{const g=new THREE.IcosahedronGeometry(1,0),p=g.attributes.position;for(let i=0;i<p.count;i++)g.attributes.normal.setXYZ(i,p.getX(i),p.getY(i),p.getZ(i));M.add(g,'m',(v,q)=>t.copy(c(0x6f6763,0xb9b7b8,GFX.ss(-.6,1,q.y))),0,2.7,0,0,0,0,1.15,1.6,1.15);M.add(new THREE.ConeGeometry(.18,2.4,3,1,true),'m',0x55493f,0,1,0)}}
  else{const C=L?[0x1c3c22,0x44703a]:[0x2a4632,0xc4d2de];M.add(new THREE.ConeGeometry(2.1,4,6,1,true),'m',(v,q)=>t.copy(c(C[0],C[1],GFX.ss(.8,5,v.y)*.7)),0,2.9,0);M.add(new THREE.ConeGeometry(1.35,3.8,5,1,true),'m',(v,q)=>t.copy(c(C[0],C[1],GFX.ss(3,7,v.y)*.8)),0,5.7,0,0,.5)}
  return M.build()[0].m[0][1]};
