
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const FT=window.FT;FT.three3d=true;
document.querySelectorAll('.v3 .ph').forEach(e=>e.remove());
const RM=FT.RM,V=(x,y,z)=>new THREE.Vector3(x,y,z),views=[];
function make3D(id,cam,shared){const el=document.getElementById(id);const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));el.prepend(r.domElement);
 const scene=new THREE.Scene(),camera=shared||new THREE.PerspectiveCamera(40,1,.1,100);if(!shared)camera.position.set(...cam);
 const ctl=new OrbitControls(camera,r.domElement);ctl.enableDamping=true;ctl.enableZoom=false;ctl.enablePan=false;
 const v={el,r,scene,camera,ctl,vis:false,tick:null};const size=()=>{const w=el.clientWidth||1,h=el.clientHeight||1;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
 const ro=new ResizeObserver(size);ro.observe(el);size();const io=new IntersectionObserver(e=>{v.vis=e[0].isIntersecting;});io.observe(el);views.push(v);return v;}
let prev=performance.now();
function loop(now){const dt=Math.min(.05,(now-prev)/1000);prev=now;for(const v of views)if(v.vis){v.ctl.update();if(v.tick)v.tick(dt);v.r.render(v.scene,v.camera);}requestAnimationFrame(loop);}
requestAnimationFrame(loop);
const lin=(r,g,b)=>{const c=new THREE.Color().setRGB(r,g,b,THREE.SRGBColorSpace);return[c.r,c.g,c.b];};
function label(text,color='#e6f5c8',h=.26){const c=document.createElement('canvas'),g=c.getContext('2d');g.font='600 44px Inter, sans-serif';const w=Math.ceil(g.measureText(text).width)+16;c.width=w;c.height=64;g.font='600 44px Inter, sans-serif';g.fillStyle=color;g.textBaseline='middle';g.fillText(text,8,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(h*w/64,h,1);return s;}
const at=(o,x,y,z)=>{o.position.set(x,y,z);return o;};
function tube(pts,color,r=.03){return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(64,pts.length*2),r,8,false),new THREE.MeshBasicMaterial({color}));}
function line(pts,color,op=1){return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color,transparent:op<1,opacity:op}));}
function clear(g){while(g.children.length){const o=g.children.pop();if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();}}
const boxEdges=(s,c=0x3f7f70)=>new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s,s,s)),new THREE.LineBasicMaterial({color:c}));
function toggle(id,get,set){const b=document.getElementById(id);const u=()=>b.textContent=get()?'Pause':'Play';b.addEventListener('click',()=>{set(!get());u();});u();}

/* HELIX */
if(document.getElementById('v12')){const v=make3D('v12',[3.9,2.7,6.6]),S=v.scene,tX=t=>-3+1.5*t,wc=0x2f6b5e;
 const rect=p=>S.add(line([...p,p[0]],wc));
 rect([V(-3,-1.3,-1.5),V(3,-1.3,-1.5),V(3,1.3,-1.5),V(-3,1.3,-1.5)]);rect([V(-3,-1.5,-1.3),V(3,-1.5,-1.3),V(3,-1.5,1.3),V(-3,-1.5,1.3)]);rect([V(-3.3,-1.3,-1.3),V(-3.3,1.3,-1.3),V(-3.3,1.3,1.3),V(-3.3,-1.3,1.3)]);
 S.add(line([V(-3,0,-1.5),V(3,0,-1.5)],wc));S.add(line([V(-3,-1.5,0),V(3,-1.5,0)],wc));S.add(line([V(-3.3,0,-1.3),V(-3.3,0,1.3)],wc));S.add(line([V(-3.3,-1.3,0),V(-3.3,1.3,0)],wc));
 S.add(line([V(-3,0,0),V(3.3,0,0)],0x6f9c90));
 S.add(at(label('time t →','#cfe3d6'),2.7,.3,0));S.add(at(label('Re','#5fd3a8'),-3.3,1.5,0));S.add(at(label('Im','#ff806c'),-3.3,0,1.55));
 S.add(at(label('Re part = cos(2πft)','#5fd3a8'),.6,1.55,-1.5));S.add(at(label('Im part = sin(2πft)','#ff806c'),.6,-1.5,1.6));S.add(at(label('complex plane','#e6f5c8'),-3.3,-1.55,0));
 const dyn=new THREE.Group();S.add(dyn);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(.08,16,12),new THREE.MeshBasicMaterial({color:0xffffff}));S.add(ball);
 const pb=[0x5fd3a8,0xff806c,0xe6f5c8].map(c=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),new THREE.MeshBasicMaterial({color:c}));S.add(m);return m;});
 const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(18),3));S.add(new THREE.LineSegments(cg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.45})));
 let f=1,conj=false,play=!RM,tau=.3;
 function build(){clear(dyn);const P=[],Pc=[],Ps=[],Pk=[],Pr=[],Ri=[];for(let i=0;i<=480;i++){const t=i/480*4,th=2*Math.PI*f*t,c=Math.cos(th),s=Math.sin(th);P.push(V(tX(t),c,s));Pc.push(V(tX(t),c,-1.5));Ps.push(V(tX(t),-1.5,s));Pk.push(V(tX(t),c,-s));Pr.push(V(tX(t),c,0));}
  for(let i=0;i<=96;i++){const a=i/96*2*Math.PI;Ri.push(V(-3.3,Math.cos(a),Math.sin(a)));}
  dyn.add(tube(P,0x9af0c8,.035));dyn.add(tube(Pc,0x5fd3a8,.018));dyn.add(tube(Ps,0xff806c,.018));dyn.add(line(Ri,0xe6f5c8));
  if(conj){dyn.add(tube(Pk,0xffb199,.03));dyn.add(tube(Pr,0xffffff,.026));const l=label('½(e^(+iθ) + e^(−iθ)) = cos θ','#ffffff',.24);l.position.set(1.4,1.25,.2);dyn.add(l);}}
 v.tick=dt=>{if(play)tau=(tau+dt*.5)%4;const th=2*Math.PI*f*tau,c=Math.cos(th),s=Math.sin(th),x=tX(tau);ball.position.set(x,c,s);pb[0].position.set(x,c,-1.5);pb[1].position.set(x,-1.5,s);pb[2].position.set(-3.3,c,s);const a=cg.attributes.position.array;[x,c,s,x,c,-1.5,x,c,s,x,-1.5,s,x,c,s,-3.3,c,s].forEach((q,i)=>a[i]=q);cg.attributes.position.needsUpdate=true;};
 FT.on(['s12f','s12c'],()=>{f=FT.val('s12f');conj=FT.val('s12c');build();});f=FT.val('s12f');build();toggle('b12',()=>play,x=>play=x);}

/* 2D WAVE SURFACE */
function surface(id,cam,segs){const v=make3D(id,cam),S=v.scene;S.add(new THREE.AmbientLight(0xffffff,1.6));const dl=new THREE.DirectionalLight(0xffffff,2.2);dl.position.set(2,5,3);S.add(dl);
 const G=new THREE.PlaneGeometry(4,4,segs,segs);G.rotateX(-Math.PI/2);G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(G.attributes.position.count*3),3));S.add(new THREE.Mesh(G,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
 const fr=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4,.01,4)),new THREE.LineBasicMaterial({color:0x3f7f70}));S.add(fr);return{v,S,G};}
if(document.getElementById('v21s')){const {S,G}=surface('v21s',[0,3.3,4.3],90),N=128,col=G.attributes.color.array;
 const arrow=new THREE.ArrowHelper(V(1,0,0),V(0,.85,0),1.5,0xff6f59,.32,.2);S.add(arrow);S.add(at(label('k','#ff6f59'),0,1.15,0));
 const div=h=>h>=0?lin(.93+(.03-.93)*h,.95+(.47-.95)*h,.93+(.35-.93)*h):lin(.93+(.85-.93)*-h,.95+(.31-.95)*-h,.93+(.23-.93)*-h);
 function upd(d){const p=G.attributes.position;for(let i=0;i<p.count;i++){const px=(p.getX(i)+2)/4*N,py=(p.getZ(i)+2)/4*N,h=Math.cos(2*Math.PI*(d.u*px+d.v*py)/N+d.ph);p.setY(i,.38*h);const c=div(h);col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2];}p.needsUpdate=true;G.attributes.color.needsUpdate=true;G.computeVertexNormals();const m=Math.hypot(d.u,d.v);arrow.visible=m>0;if(m)arrow.setDirection(V(d.u/m,0,d.v/m));}
 addEventListener('ft:wave2d',e=>upd(e.detail));if(FT.last.wave2d)upd(FT.last.wave2d);}

/* 2D SPECTRUM SURFACE */
if(document.getElementById('v22s')){const {G}=surface('v22s',[0,3.6,3.9],127),col=G.attributes.color.array;
 function upd(d){const p=G.attributes.position;for(let i=0;i<p.count;i++){const m=d.mag[i]||0;p.setY(i,1.1*m*m);const [r,g,b]=FT.ramp(m);const c=lin(r/255,g/255,b/255);col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2];}p.needsUpdate=true;G.attributes.color.needsUpdate=true;G.computeVertexNormals();}
 addEventListener('ft:spec2d',e=>upd(e.detail));if(FT.last.spec2d)upd(FT.last.spec2d);}

/* 3D PLANE WAVE */
if(document.getElementById('v31')){const v=make3D('v31',[4.4,3.2,5.4]),S=v.scene,n=18,cnt=n**3,base=new Float32Array(cnt*3),pos=new Float32Array(cnt*3),col=new Float32Array(cnt*3);
 let i=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){base[i*3]=(x/(n-1)-.5)*3;base[i*3+1]=(y/(n-1)-.5)*3;base[i*3+2]=(z/(n-1)-.5)*3;i++;}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));
 S.add(new THREE.Points(G,new THREE.PointsMaterial({size:.12,vertexColors:true,transparent:true,opacity:.95,depthWrite:false})));S.add(boxEdges(3));
 S.add(at(label('x','#cfe3d6'),1.75,-1.5,1.5));S.add(at(label('y','#cfe3d6'),-1.5,1.75,1.5));S.add(at(label('z','#cfe3d6'),-1.5,-1.5,1.8));
 const arrow=new THREE.ArrowHelper(V(1,0,0),V(0,0,0),2,0xff6f59,.35,.2);S.add(arrow);const kl=label('k','#ff6f59');S.add(kl);
 const lime=lin(.78,.96,.42),coral=lin(1,.44,.35);let ph=0,dirty=true;
 function recolor(){const kx=FT.val('s31x'),ky=FT.val('s31y'),kz=FT.val('s31z'),crest=FT.val('s31c');let c=0;for(let j=0;j<cnt;j++){const X=base[j*3]/3+.5,Y=base[j*3+1]/3+.5,Z=base[j*3+2]/3+.5,w=Math.cos(2*Math.PI*(kx*X+ky*Y+kz*Z)+ph);if(crest&&w<.82)continue;pos[c*3]=base[j*3];pos[c*3+1]=base[j*3+1];pos[c*3+2]=base[j*3+2];const e=w>=0?lime:coral,a=crest?1:Math.abs(w)*.95+.05;col[c*3]=e[0]*a;col[c*3+1]=e[1]*a;col[c*3+2]=e[2]*a;c++;}
  G.setDrawRange(0,c);G.attributes.position.needsUpdate=true;G.attributes.color.needsUpdate=true;}
 function geo(){const kx=FT.val('s31x'),ky=FT.val('s31y'),kz=FT.val('s31z'),m=Math.hypot(kx,ky,kz);arrow.visible=kl.visible=m>0;if(m){const d=V(kx/m,ky/m,kz/m);arrow.setDirection(d);kl.position.copy(d.multiplyScalar(2.3));}
  document.getElementById('r31').innerHTML=m?`k = (${kx}, ${ky}, ${kz}) · |k| = <b>${m.toFixed(2)}</b> cycles per box · sheet spacing L/|k| = <b>${(1/m).toFixed(3)} L</b>. Lime crests are flat sheets perpendicular to the coral arrow.`:'k = 0: the whole box has the same value. Pick a non-zero k.';dirty=true;}
 FT.on(['s31x','s31y','s31z','s31c'],geo);geo();
 v.ctl.autoRotate=!RM;v.ctl.autoRotateSpeed=.7;v.ctl.addEventListener('start',()=>v.ctl.autoRotate=false);
 v.tick=dt=>{if(FT.val('s31a')&&!RM){ph-=dt*2.4;dirty=true;}if(dirty){recolor();dirty=false;}};}

/* 3D VOLUME FFT */
if(document.getElementById('v32o')){const N=32,cnt=N**3,h=N/2,sc=3/N;const vo=make3D('v32o',[3.8,2.9,4.8]);const vs=make3D('v32s',null,vo.camera);
 for(const v of[vo,vs])v.scene.add(boxEdges(3));
 [['x',1.75,-1.5,1.5],['y',-1.5,1.75,1.5],['z',-1.5,-1.5,1.8]].forEach(([t,x,y,z])=>{vo.scene.add(at(label(t,'#cfe3d6'),x,y,z));vs.scene.add(at(label('k'+t,'#cfe3d6'),x,y,z));});
 const oPos=new Float32Array(cnt*3),oG=new THREE.BufferGeometry();oG.setAttribute('position',new THREE.BufferAttribute(oPos,3));vo.scene.add(new THREE.Points(oG,new THREE.PointsMaterial({size:.11,color:new THREE.Color('#c8f07a')})));
 const sPos=new Float32Array(cnt*3),sCol=new Float32Array(cnt*3),sG=new THREE.BufferGeometry();sG.setAttribute('position',new THREE.BufferAttribute(sPos,3));sG.setAttribute('color',new THREE.BufferAttribute(sCol,3));
 vs.scene.add(new THREE.Points(sG,new THREE.PointsMaterial({size:.1,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
 vo.ctl.autoRotate=!RM;vo.ctl.autoRotateSpeed=.8;for(const v of[vo,vs])v.ctl.addEventListener('start',()=>vo.ctl.autoRotate=false);
 const why={lattice:'Points every 8 voxels → a lattice of spots every 32/8 = 4 frequency steps: the reciprocal lattice that X-ray crystallographers measure.',sphere:'A ball → concentric shells, the 3D cousin of the rings around a disk. A smaller ball gives wider shells.',cube:'A cube → a bright cross along the three axes: a sinc pattern in each direction.',slab:'A thin flat sheet (thin in z) → a line along k_z. Thin in one direction means wide in that frequency.',rod:'A rod along z → a flat disc in the k_z = 0 plane: the reverse of the slab.',pair:'Two points → parallel bright sheets perpendicular to the line joining them: interference fringes, like Young’s double slit.',helix:'A helix → an X-shaped cross in planes containing k_z (switch the slice to k_y = constant). This is the pattern in X-ray Photo 51 that pointed to DNA’s helical shape.'};
 function obj(name){const a=new Float64Array(cnt);for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x-h,Y=y-h,Z=z-h;let v=0;
  switch(name){case'sphere':v=X*X+Y*Y+Z*Z<=36?1:0;break;case'cube':v=Math.max(Math.abs(X),Math.abs(Y),Math.abs(Z))<=4?1:0;break;case'lattice':v=(x%8===4&&y%8===4&&z%8===4)?1:0;break;case'slab':v=(Z===0||Z===-1)?1:0;break;case'rod':v=(X===0||X===-1)&&(Y===0||Y===-1)?1:0;break;case'pair':v=(Math.abs(X)===5&&Y===0&&Z===0)?1:0;break;
   case'helix':{const a2=2*Math.PI*Z/16;v=Math.hypot(X-7*Math.cos(a2),Y-7*Math.sin(a2))<1.6?1:0;break;}}a[(z*N+y)*N+x]=v;}return a;}
 let mag=null;const sl=document.getElementById('c32'),sctx=sl.getContext('2d');
 function slice(){if(!mag)return;const W=sl.clientWidth;if(!W)return;const d=Math.min(2,devicePixelRatio||1);sl.width=sl.height=Math.round(W*d);sctx.setTransform(d,0,0,d,0,0);const ax=FT.val('s32ax'),k=FT.val('s32k')+h,c=W/N;
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){const m=ax==='z'?mag[(k*N+b)*N+a]:mag[((N-1-b)*N+k)*N+a];const [r,g,bb]=FT.ramp(m);sctx.fillStyle=`rgb(${r|0},${g|0},${bb|0})`;sctx.fillRect(a*c,b*c,c+.5,c+.5);}
  sctx.font='13px Inter,sans-serif';sctx.fillStyle='#e6f5c8';sctx.fillText(ax==='z'?'kx →, ky ↓':'kx →, kz ↑',6,16);}
 const sro=new ResizeObserver(slice);sro.observe(sl);
 function spec(){const th=FT.val('s32th');let c=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const m=mag[(z*N+y)*N+x];if(m<=th)continue;sPos[c*3]=(x-h)*sc;sPos[c*3+1]=(y-h)*sc;sPos[c*3+2]=(z-h)*sc;const t=(m-th)/(1-th),[r,g,b]=FT.ramp(.35+.65*t),q=lin(r/255,g/255,b/255),a=.35+.65*t;sCol[c*3]=q[0]*a;sCol[c*3+1]=q[1]*a;sCol[c*3+2]=q[2]*a;c++;}
  sG.setDrawRange(0,c);sG.attributes.position.needsUpdate=true;sG.attributes.color.needsUpdate=true;return c;}
 function compute(){const name=FT.val('s32obj'),a=obj(name),re=Float64Array.from(a),im=new Float64Array(cnt);FT.fft3(re,im,N,false);mag=new Float32Array(cnt);let mx=0;
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=(((z+h)%N)*N+((y+h)%N))*N+((x+h)%N),m=Math.log1p(Math.hypot(re[s],im[s]));mag[(z*N+y)*N+x]=m;if(m>mx)mx=m;}for(let i=0;i<cnt;i++)mag[i]/=mx||1;
  let c=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(a[(z*N+y)*N+x]>.5){oPos[c*3]=(x-h)*sc;oPos[c*3+1]=(y-h)*sc;oPos[c*3+2]=(z-h)*sc;c++;}oG.setDrawRange(0,c);oG.attributes.position.needsUpdate=true;
  const n=spec();slice();document.getElementById('r32').innerHTML=`<b>${why[name]}</b><br>${c} filled voxels → ${n} spectrum voxels above the threshold.`;}
 FT.on(['s32obj'],compute);FT.on(['s32th'],()=>{const n=spec();const r=document.getElementById('r32');r.innerHTML=r.innerHTML.replace(/→ \d+ spectrum/,`→ ${n} spectrum`);});FT.on(['s32ax','s32k'],slice);compute();}
