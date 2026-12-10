
{
const TAU=2*Math.PI,D=Math.PI/180,$=id=>document.getElementById(id);
const FT=window.FT={last:{},three3d:false};
try{renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false});}catch(e){}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const F13='13px Inter, system-ui, sans-serif';

/* ---------- palette (matches CSS) ---------- */
const PAL={light:{ink:'#10201c',mut:'#566a64',grid:'#e1e9e5',line:'#c3d0cb',re:'#08795a',im:'#d9503a',mag:'#2d5bc9',fre:'rgba(8,121,90,.22)',fim:'rgba(217,80,58,.22)'},
           dark:{ink:'#e7eee9',mut:'#9fb2ab',grid:'#1f2c28',line:'#3a4c46',re:'#5fd3a8',im:'#ff806c',mag:'#93b3ff',fre:'rgba(95,211,168,.25)',fim:'rgba(255,128,108,.25)'}};
let P=PAL.light;
function readColors(){const a=document.documentElement.dataset.theme;const d=a==='dark'||(a!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);P=PAL[d?'dark':'light'];}
readColors();
const redraws=[];
function redrawAll(){readColors();redraws.forEach(f=>f());}
const themeObs=new MutationObserver(redrawAll);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redrawAll);

/* ---------- FFT ---------- */
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(let len=2;len<=n;len<<=1){const a=(inv?TAU:-TAU)/len,wr=Math.cos(a),wi=Math.sin(a),h=len>>1;for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}
 if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}}
function lines(re,im,n,count,start,stride,inv){const tr=new Float64Array(n),ti=new Float64Array(n);for(let c=0;c<count;c++){const s=start(c);for(let k=0;k<n;k++){tr[k]=re[s+k*stride];ti[k]=im[s+k*stride];}fft(tr,ti,inv);for(let k=0;k<n;k++){re[s+k*stride]=tr[k];im[s+k*stride]=ti[k];}}}
function fft2(re,im,N,inv){lines(re,im,N,N,c=>c*N,1,inv);lines(re,im,N,N,c=>c,N,inv);}
function fft3(re,im,N,inv){const N2=N*N;lines(re,im,N,N2,c=>c*N,1,inv);lines(re,im,N,N2,c=>(c%N)+Math.floor(c/N)*N2,N,inv);lines(re,im,N,N2,c=>c,N2,inv);}
FT.fft=fft;FT.fft2=fft2;FT.fft3=fft3;
FT.emit=(n,d)=>{FT.last[n]=d;window.dispatchEvent(new CustomEvent('ft:'+n,{detail:d}));};

/* ---------- canvas + controls helpers ---------- */
function cv(el,draw){const ctx=el.getContext('2d');const f=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;const d=Math.min(2,devicePixelRatio||1);if(el.width!==Math.round(W*d)||el.height!==Math.round(H*d)){el.width=Math.round(W*d);el.height=Math.round(H*d);}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);draw(ctx,W,H);};const ro=new ResizeObserver(f);ro.observe(el);redraws.push(f);return f;}
const anims=[];
function anim(el,fn){const a={fn,vis:false};const io=new IntersectionObserver(e=>{a.vis=e[0].isIntersecting});io.observe(el);anims.push(a);}
let tPrev=performance.now();
function loop(now){const dt=Math.min(.05,(now-tPrev)/1000);tPrev=now;for(const a of anims)if(a.vis)a.fn(dt);requestAnimationFrame(loop);}
requestAnimationFrame(loop);
function val(id){const e=$(id);return e.type==='checkbox'?e.checked:e.tagName==='SELECT'?e.value:+e.value;}
function show(e){const o=document.querySelector(`output[for="${e.id}"]`);if(o)o.textContent=(+e.value).toFixed(+(e.dataset.d||0))+(e.dataset.u||'');}
function on(ids,fn){for(const id of ids){const e=$(id);if(!e)continue;e.addEventListener('input',()=>{if(e.type==='range')show(e);fn();});if(e.type==='range')show(e);}}
function setV(o){for(const k in o){const e=$(k);e.value=o[k];if(e.type==='range')show(e);}}
function toggle(btn,get,set){const b=$(btn);const u=()=>b.textContent=get()?'Pause':'Play';b.addEventListener('click',()=>{set(!get());u();});u();}
FT.on=on;FT.val=val;FT.RM=RM;
function nice(a,b,n){const s=(b-a)/n,p=10**Math.floor(Math.log10(s)),m=s/p,st=(m<1.5?1:m<3.5?2:m<7.5?5:10)*p;const r=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)r.push(+v.toFixed(10));return r;}
const fmt=v=>Math.abs(v)>=1000?v.toFixed(0):String(+v.toFixed(3));
function frame(ctx,W,H,x0,x1,y0,y1,o={}){const L=o.l??36,R=o.r??10,T=o.t??10,B=o.b??22;const X=x=>L+(x-x0)/(x1-x0)*(W-L-R),Y=y=>T+(y1-y)/(y1-y0)*(H-T-B);
 const Xi=px=>x0+(px-L)/(W-L-R)*(x1-x0),Yi=py=>y1-(py-T)/(H-T-B)*(y1-y0);
 const xt=o.xt||nice(x0,x1,W<420?4:7),yt=o.yt||nice(y0,y1,H<140?2:4);
 ctx.lineWidth=1;ctx.strokeStyle=P.grid;ctx.beginPath();for(const v of xt){ctx.moveTo(X(v),T);ctx.lineTo(X(v),H-B);}for(const v of yt){ctx.moveTo(L,Y(v));ctx.lineTo(W-R,Y(v));}ctx.stroke();
 ctx.strokeStyle=P.line;ctx.beginPath();if(y0<0&&y1>0){ctx.moveTo(L,Y(0));ctx.lineTo(W-R,Y(0));}ctx.moveTo(L,T);ctx.lineTo(L,H-B);ctx.lineTo(W-R,H-B);ctx.stroke();
 ctx.fillStyle=P.mut;ctx.font=F13;ctx.textAlign='center';ctx.textBaseline='top';const xf=o.xf||fmt,yf=o.yf||fmt;
 for(const v of xt)ctx.fillText(xf(v),X(v),H-B+4);ctx.textAlign='right';ctx.textBaseline='middle';for(const v of yt)ctx.fillText(yf(v),L-5,Y(v));
 if(o.xl){ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillText(o.xl,W-R-2,H-B-3);}
 if(o.yl){ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(o.yl,L+6,T+1);}
 return{X,Y,Xi,Yi,L,R,T,B};}
function curve(ctx,F,x0,x1,n,M,col,w=2,dash){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=F(x);i?ctx.lineTo(M.X(x),M.Y(y)):ctx.moveTo(M.X(x),M.Y(y));}ctx.stroke();ctx.setLineDash([]);}
function arrow(ctx,x0,y0,x1,y1,hs=9){ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();const a=Math.atan2(y1-y0,x1-x0);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-hs*Math.cos(a-.42),y1-hs*Math.sin(a-.42));ctx.lineTo(x1-hs*Math.cos(a+.42),y1-hs*Math.sin(a+.42));ctx.closePath();ctx.fillStyle=ctx.strokeStyle;ctx.fill();}
function dot(ctx,x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
function txt(ctx,s,x,y,c,al='left',bl='alphabetic'){ctx.fillStyle=c;ctx.font=F13;ctx.textAlign=al;ctx.textBaseline=bl;ctx.fillText(s,x,y);}
function drag(el,fn){let down=false;const p=e=>{const r=el.getBoundingClientRect();fn(e.clientX-r.left,e.clientY-r.top,e.type);};el.addEventListener('pointerdown',e=>{down=true;try{el.setPointerCapture(e.pointerId);}catch(_){}p(e);});el.addEventListener('pointermove',e=>{if(down)p(e);});const up=()=>{down=false;};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
const f2=v=>(Math.abs(v)<5e-4?0:v).toFixed(3);
const deg=r=>(r/D).toFixed(0)+'°';
const frac=t=>t-Math.floor(t);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* ---------- epicycles (hero + series) ---------- */
const ps=(T,t)=>{let s=0;for(const k of T)s+=k.A*Math.cos(TAU*k.n*t+k.ph);return s;};
function epi(ctx,W,H,T,t,o){const cy=H/2;let x=o.cx,y=cy;ctx.lineWidth=1;
 for(const k of T){if(!k.A)continue;const th=TAU*k.n*t+k.ph+Math.PI/2,r=k.A*o.sc;ctx.strokeStyle=o.circ;ctx.beginPath();ctx.arc(x,y,Math.abs(r),0,TAU);ctx.stroke();const nx=x+r*Math.cos(th),ny=y-r*Math.sin(th);ctx.strokeStyle=o.vec;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(nx,ny);ctx.stroke();ctx.lineWidth=1;x=nx;y=ny;}
 if(o.target){ctx.strokeStyle=o.tcol;ctx.lineWidth=1.3;ctx.setLineDash([4,4]);ctx.beginPath();let first=true;for(let px=o.wx;px<=W;px+=1.5){const yy=cy-o.target(t-(px-o.wx)/o.pp)*o.sc;first?ctx.moveTo(px,yy):ctx.lineTo(px,yy);first=false;}ctx.stroke();ctx.setLineDash([]);}
 ctx.strokeStyle=o.trace;ctx.lineWidth=2.4;ctx.beginPath();let first=true;for(let px=o.wx;px<=W;px+=1.5){const yy=cy-ps(T,t-(px-o.wx)/o.pp)*o.sc;first?ctx.moveTo(px,yy):ctx.lineTo(px,yy);first=false;}ctx.stroke();
 ctx.strokeStyle=o.vec;ctx.globalAlpha=.55;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(o.wx,y);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
 dot(ctx,x,y,3.5,o.trace);dot(ctx,o.wx,y,3.5,o.trace);}
function epiLayout(W,H){const sc=Math.min(H*.27,W*.12),cx=sc*1.8+10,wx=cx+sc*1.75+18;return{sc,cx,wx,pp:Math.max(110,(W-wx)/1.6)};}

/* HERO */
if($('hero')){let t=0.15,n=RM?5:1,cyc=0;const sq=N=>{const r=[];for(let i=0,k=1;i<N;i++,k+=2)r.push({n:k,A:4/(Math.PI*k),ph:-Math.PI/2});return r;};
 const el=$('hero');const f=cv(el,(ctx,W,H)=>{const L=epiLayout(W,H);epi(ctx,W,H,sq(n),t,{...L,circ:'rgba(230,245,200,.28)',vec:'#e6f5c8',trace:'#ff6f59',target:x=>frac(x)<.5?1:-1,tcol:'rgba(230,245,200,.35)'});
  $('heroCap').textContent=`${n} rotating circle${n>1?'s':''} (odd harmonics up to ${2*n-1}) approximating a square wave`;});
 f();if(!RM)anim(el,dt=>{t+=dt*.32;const c=Math.floor(t/2);if(c!==cyc){cyc=c;n=n>=14?1:n+1;}f();});}

/* 1.1 SINUSOID */
if($('c1')){let t1=0,play=!RM;const el=$('c1');
 const f=cv(el,(ctx,W,H)=>{const A=val('s1A'),fr=val('s1f'),ph=val('s1p')*D;
  const u=Math.min((H-32)/4.4,(W*.36)/4.3),pw=Math.max(4.3*u,90),yR=(H-32)/(2*u);
  const M=frame(ctx,W,H,0,2,-yR,yR,{l:pw+36,xl:'t (s)',yt:[-2,-1,0,1,2]});
  const cx=pw/2,cy=M.Y(0);
  ctx.strokeStyle=P.grid;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx,M.T);ctx.lineTo(cx,H-M.B);ctx.moveTo(4,cy);ctx.lineTo(pw-4,cy);ctx.stroke();
  ctx.strokeStyle=P.line;ctx.beginPath();ctx.arc(cx,cy,A*u,0,TAU);ctx.stroke();
  const th=TAU*fr*t1+ph,tx=cx-u*A*Math.sin(th),ty=cy-u*A*Math.cos(th);
  ctx.strokeStyle=P.mag;ctx.lineWidth=2.5;if(A>0.01)arrow(ctx,cx,cy,tx,ty);
  ctx.setLineDash([4,4]);ctx.strokeStyle=P.mut;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(cx,ty);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle=P.re;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx,ty);ctx.stroke();
  txt(ctx,'Re',cx+6,M.T+12,P.mut);txt(ctx,'Im',6,cy-6,P.mut);
  curve(ctx,t=>Math.cos(TAU*t),0,2,400,M,P.mut,1.2,[5,5]);
  curve(ctx,t=>A*Math.cos(TAU*fr*t+ph),0,2,700,M,P.re,2.5);
  const tc=t1%2,yc=A*Math.cos(TAU*fr*tc+ph);
  ctx.strokeStyle=P.line;ctx.beginPath();ctx.moveTo(M.X(tc),M.T);ctx.lineTo(M.X(tc),H-M.B);ctx.stroke();
  ctx.setLineDash([3,4]);ctx.strokeStyle=P.re;ctx.beginPath();ctx.moveTo(cx,ty);ctx.lineTo(M.X(tc),M.Y(yc));ctx.stroke();ctx.setLineDash([]);
  dot(ctx,M.X(tc),M.Y(yc),5,P.re);dot(ctx,cx,ty,4,P.re);
  const dt=-ph/(TAU*fr);
  $('r1').innerHTML=`Period <b>T = ${(1/fr).toFixed(3)} s</b> · ω = 2πf = <b>${(TAU*fr).toFixed(2)} rad/s</b> · phase φ is a time shift of <b>Δt = ${dt.toFixed(3)} s</b> · start value x(0) = A cos φ = <b>${(A*Math.cos(ph)).toFixed(2)}</b>`;});
 on(['s1A','s1f','s1p'],f);toggle('b1',()=>play,v=>play=v);
 anim(el,dt=>{if(play){t1+=dt*.25;f();}});}

/* 1.3 SERIES */
if($('c3')){let t3=0;const D3=new Float64Array(256).map((_,i)=>{const t=i/256;return Math.exp(-(((t-.3)/.08)**2))-.7*Math.exp(-(((t-.72)/.05)**2))+.3*(t>.45&&t<.55?1:0);});
 const tg={square:t=>frac(t)<.5?1:-1,saw:t=>2*(t-Math.floor(t+.5)),tri:t=>1-4*Math.abs(frac(t+.25)-.5),pulse:t=>frac(t)<.25?1:0,draw:t=>D3[Math.floor(frac(t)*256)]};
 function terms(){const w=val('s3w'),N=val('s3N'),r=[];
  if(w==='draw'){const re=Float64Array.from(D3),im=new Float64Array(256);fft(re,im,false);r.push({n:0,A:re[0]/256,ph:0});for(let n=1;n<=N;n++)r.push({n,A:2*Math.hypot(re[n],im[n])/256,ph:Math.atan2(im[n],re[n])});return r;}
  if(w==='pulse'){const d=.25;r.push({n:0,A:d,ph:0});for(let n=1;n<=N;n++){const s=Math.sin(Math.PI*n*d);r.push({n,A:2/(Math.PI*n)*Math.abs(s),ph:-Math.PI*n*d+(s<0?Math.PI:0)});}return r;}
  for(let n=1;n<=N;n++){let A=0,sg=1;if(w==='square'){if(n%2)A=4/(Math.PI*n);}else if(w==='saw'){A=2/(Math.PI*n);sg=n%2?1:-1;}else if(n%2){A=8/(Math.PI*Math.PI*n*n);sg=((n-1)/2)%2?-1:1;}r.push({n,A,ph:sg>0?-Math.PI/2:Math.PI/2});}
  return r;}
 let T=terms();
 const el=$('c3');const f=cv(el,(ctx,W,H)=>{const L=epiLayout(W,H),w=val('s3w');epi(ctx,W,H,T,t3,{...L,circ:P.line,vec:P.mag,trace:P.im,target:val('s3t')?tg[w]:null,tcol:P.mut});
  txt(ctx,'sum of rotating arrows',8,16,P.mut);txt(ctx,'tip height over time →',L.wx+4,16,P.mut);});
 const fb=cv($('c3b'),(ctx,W,H)=>{const N=val('s3N'),mx=Math.max(20,N);let top=0;for(const k of T)top=Math.max(top,Math.abs(k.A));const M=frame(ctx,W,H,-.5,mx+.5,0,top*1.15||1,{yl:'amplitude Aₙ',xl:'harmonic n',l:40});const bw=Math.max(1.5,(M.X(1)-M.X(0))*.6);ctx.fillStyle=P.re;for(const k of T)ctx.fillRect(M.X(k.n)-bw/2,M.Y(Math.abs(k.A)),bw,M.Y(0)-M.Y(Math.abs(k.A)));});
 let Md=null;const fd=cv($('c3d'),(ctx,W,H)=>{Md=frame(ctx,W,H,0,1,-1.5,1.5,{yl:'draw one period here (drag)',yt:[-1,0,1]});curve(ctx,t=>D3[Math.min(255,Math.floor(t*256))],0,1,511,Md,P.im,2.5);});
 let last=-1;drag($('c3d'),(x,y,type)=>{if(!Md)return;const i=Math.max(0,Math.min(255,Math.floor(Md.Xi(x)*256))),v=Math.max(-1.5,Math.min(1.5,Md.Yi(y)));if(type==='pointerdown'||last<0)last=i;const a=Math.min(last,i),b=Math.max(last,i),v0=D3[last];for(let j=a;j<=b;j++)D3[j]=b===a?v:(j===i?v:D3[j]);if(b>a){for(let j=a;j<=b;j++){const s=(j-last)/(i-last);D3[j]=v0+(v-v0)*s;}}last=i;up();fd();});
 function up(){T=terms();$('c3d').style.display=val('s3w')==='draw'?'block':'none';if(val('s3w')==='draw')fd();const w=val('s3w');let e=0;for(let j=0;j<400;j++){const t=(j+.5)/400;e+=(ps(T,t)-tg[w](t))**2;}let peak=-Infinity;for(let j=0;j<2000;j++)peak=Math.max(peak,ps(T,j/2000));
  $('r3').innerHTML=`Using harmonics n = 1…<b>${val('s3N')}</b> · mean squared error vs. the target <b>${(e/400).toFixed(4)}</b> · highest point of the sum <b>${peak.toFixed(3)}</b>${w==='square'?' (the square wave tops out at 1; the extra is the Gibbs overshoot)':''}`;f();fb();}
 on(['s3w','s3N','s3t'],up);on(['s3sp'],()=>{});up();
 anim(el,dt=>{const s=val('s3sp');if(s&&!RM||s&&RM&&false){t3+=dt*.25*s;f();}});
 if(RM){const b=document.createElement('button');b.textContent='Step';b.onclick=()=>{t3+=.03;f();};$('s3sp').closest('.ctls').append(b);}}

/* 1.4 PROJECTION */
if($('c4a')){const presets={cos:{s4a1:1,s4f1:3,s4p1:0,s4a2:0,s4k:3},sin:{s4a1:1,s4f1:3,s4p1:-90,s4a2:0,s4k:3},two:{s4a1:1,s4f1:2,s4p1:30,s4a2:.6,s4f2:5,s4p2:-60,s4k:2},leak:{s4a1:1,s4f1:3,s4p1:0,s4a2:0,s4k:3.5}};
 function st(){const a1=val('s4a1'),f1=val('s4f1'),p1=val('s4p1')*D,a2=val('s4a2'),f2=val('s4f2'),p2=val('s4p2')*D,k=val('s4k');const x=t=>a1*Math.cos(TAU*f1*t+p1)+a2*Math.cos(TAU*f2*t+p2);let c=0,s=0;const M=2000;for(let j=0;j<M;j++){const t=(j+.5)/M,v=x(t);c+=v*Math.cos(TAU*k*t);s+=v*Math.sin(TAU*k*t);}return{x,k,re:c/M,im:-s/M,R:Math.max(.5,a1+a2)*1.1};}
 function fillS(ctx,F,M){for(const [sg,col] of [[1,P.fre],[-1,P.fim]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(M.X(0),M.Y(0));for(let i=0;i<=500;i++){const t=i/500,v=F(t);ctx.lineTo(M.X(t),M.Y(sg>0?Math.max(v,0):Math.min(v,0)));}ctx.lineTo(M.X(1),M.Y(0));ctx.closePath();ctx.fill();}}
 const fa=cv($('c4a'),(ctx,W,H)=>{const S=st();const M=frame(ctx,W,H,0,1,-S.R,S.R,{yl:'signal x(t) and test cos(2πkt)'});curve(ctx,t=>Math.cos(TAU*S.k*t),0,1,600,M,P.mut,1.2,[4,4]);curve(ctx,S.x,0,1,600,M,P.mag,2.2);});
 const fbb=cv($('c4b'),(ctx,W,H)=>{const S=st(),F=t=>S.x(t)*Math.cos(TAU*S.k*t);const M=frame(ctx,W,H,0,1,-S.R,S.R,{yl:`x·cos → average ${f2(S.re)}`});fillS(ctx,F,M);curve(ctx,F,0,1,600,M,P.re,1.8);});
 const fc=cv($('c4c'),(ctx,W,H)=>{const S=st(),F=t=>S.x(t)*Math.sin(TAU*S.k*t);const M=frame(ctx,W,H,0,1,-S.R,S.R,{yl:`x·sin → average ${f2(-S.im)}`,xl:'t (s)'});fillS(ctx,F,M);curve(ctx,F,0,1,600,M,P.im,1.8);});
 const fz=cv($('c4z'),(ctx,W,H)=>{const S=st(),R=Math.max(.8,S.R/2*1.15),c=W/2,u=(W/2-10)/R;ctx.strokeStyle=P.grid;ctx.beginPath();ctx.moveTo(4,c);ctx.lineTo(W-4,c);ctx.moveTo(c,4);ctx.lineTo(c,H-4);ctx.stroke();ctx.strokeStyle=P.line;ctx.beginPath();ctx.arc(c,c,.5*u,0,TAU);ctx.stroke();
  const x=c+S.re*u,y=c-S.im*u;ctx.strokeStyle=P.mag;ctx.lineWidth=2.5;if(Math.hypot(S.re,S.im)>.01)arrow(ctx,c,c,x,y);dot(ctx,x,y,4,P.mag);txt(ctx,'Re',W-6,c-6,P.mut,'right');txt(ctx,'Im',c+6,14,P.mut);txt(ctx,'X(k)',x+6,y-6,P.mag);
  const m=Math.hypot(S.re,S.im);$('r4').innerHTML=`<b>X(${S.k.toFixed(2)}) = ${f2(S.re)} ${S.im<0?'−':'+'} ${f2(Math.abs(S.im))}i</b><br>|X| = ${f2(m)} → amplitude 2|X| = <b>${f2(2*m)}</b><br>∠X = <b>${m>1e-3?deg(Math.atan2(S.im,S.re)):'—'}</b><br>The circle marks |X| = 0.5, a full-strength tone.`;});
 const all=()=>{fa();fbb();fc();fz();};
 on(['s4a1','s4f1','s4p1','s4a2','s4f2','s4p2','s4k'],all);
 document.querySelectorAll('[data-p4]').forEach(b=>b.addEventListener('click',()=>{setV(presets[b.dataset.p4]);all();}));}

/* 1.5 WINDING */
if($('c5p')){const sig={one:t=>1+Math.cos(TAU*3*t),two:t=>1+.5*Math.cos(TAU*2*t)+.5*Math.cos(TAU*3*t),burst:t=>(1+Math.cos(TAU*3*t))*Math.exp(-(((t-2)/.6)**2))};
 const T5=4,M5=1000;let spec=[],sweep=false;
 const cent=(g,w)=>{let a=0,b=0;for(let j=0;j<M5;j++){const t=(j+.5)/M5*T5,v=g(t);a+=v*Math.cos(TAU*w*t);b-=v*Math.sin(TAU*w*t);}return[a/M5,b/M5];};
 function pre(){const g=sig[val('s5sig')];spec=[];for(let i=0;i<=300;i++)spec.push(Math.hypot(...cent(g,i/60)));}
 const fp=cv($('c5p'),(ctx,W,H)=>{const g=sig[val('s5sig')],w=val('s5w');let mx=0;for(let j=0;j<400;j++)mx=Math.max(mx,Math.abs(g(j/400*T5)));const c=W/2,R=(W/2-12)/(mx||1);
  ctx.strokeStyle=P.grid;ctx.beginPath();ctx.moveTo(4,c);ctx.lineTo(W-4,c);ctx.moveTo(c,4);ctx.lineTo(c,H-4);ctx.stroke();
  ctx.strokeStyle=P.mag;ctx.globalAlpha=.75;ctx.lineWidth=1.2;ctx.beginPath();for(let j=0;j<=1600;j++){const t=j/1600*T5,v=g(t),a=-TAU*w*t,x=c+R*v*Math.cos(a),y=c-R*v*Math.sin(a);j?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.globalAlpha=1;
  const [a,b]=cent(g,w);ctx.strokeStyle=P.im;ctx.lineWidth=2.5;arrow(ctx,c,c,c+R*a,c-R*b,8);dot(ctx,c+R*a,c-R*b,5,P.im);txt(ctx,'centre of mass',8,16,P.im);
  $('r5').innerHTML=`Winding at <b>${w.toFixed(2)} Hz</b>: centre of mass = ${f2(a)} ${b<0?'−':'+'} ${f2(Math.abs(b))}i, distance from origin <b>${f2(Math.hypot(a,b))}</b>.`;});
 const ft=cv($('c5t'),(ctx,W,H)=>{const g=sig[val('s5sig')];const M=frame(ctx,W,H,0,T5,-.2,2.2,{xl:'t (s)',yl:'g(t)'});curve(ctx,g,0,T5,800,M,P.mag,1.8);});
 const fs=cv($('c5s'),(ctx,W,H)=>{let mx=0;for(const s of spec)mx=Math.max(mx,s);const M=frame(ctx,W,H,0,5,0,mx*1.15||1,{xl:'winding frequency f (Hz)',yl:'|centre of mass| = |ĝ(f)|'});curve(ctx,x=>spec[Math.round(x*60)],0,5,300,M,P.re,2.2);const w=val('s5w');ctx.strokeStyle=P.im;ctx.beginPath();ctx.moveTo(M.X(w),M.T);ctx.lineTo(M.X(w),H-M.B);ctx.stroke();dot(ctx,M.X(w),M.Y(spec[Math.round(w*60)]),5,P.im);});
 on(['s5sig'],()=>{pre();fp();ft();fs();});on(['s5w'],()=>{fp();fs();});pre();fp();ft();fs();
 $('b5').addEventListener('click',()=>{sweep=!sweep;$('b5').textContent=sweep?'Stop':'Sweep';if(sweep&&val('s5w')>=4.99)setV({s5w:0});});
 anim($('c5p'),dt=>{if(!sweep)return;let w=val('s5w')+dt*.35;if(w>=5){w=5;sweep=false;$('b5').textContent='Sweep';}setV({s5w:w});fp();fs();});}

/* 1.6 DFT */
if($('c6x')){const N=16;let x=new Float64Array(N);const R=rng(3);
 const pre={impulse:n=>n===0?1:0,cos2:n=>Math.cos(TAU*2*n/N),sin2:n=>Math.sin(TAU*2*n/N),box:n=>n<4?1:0,ramp:n=>n/N*2-1,mix:n=>.8*Math.cos(TAU*n/N)+.5*Math.cos(TAU*5*n/N+1),rand:()=>R()*2-1};
 function load(){const p=pre[val('s6pre')];x=x.map((_,n)=>+p(n).toFixed(3));}
 function dft(){const re=new Float64Array(N),im=new Float64Array(N);for(let k=0;k<N;k++)for(let n=0;n<N;n++){re[k]+=x[n]*Math.cos(TAU*k*n/N);im[k]-=x[n]*Math.sin(TAU*k*n/N);}return{re,im};}
 function recon(S,K){const idx=[...Array(N).keys()].sort((a,b)=>Math.hypot(S.re[b],S.im[b])-Math.hypot(S.re[a],S.im[a])).slice(0,K);const out=new Float64Array(N);for(let n=0;n<N;n++){let s=0;for(const k of idx)s+=S.re[k]*Math.cos(TAU*k*n/N)-S.im[k]*Math.sin(TAU*k*n/N);out[n]=s/N;}return out;}
 let S=dft(),Mx=null;
 const fx=cv($('c6x'),(ctx,W,H)=>{Mx=frame(ctx,W,H,-.5,N-.5,-1.6,1.6,{xt:[0,2,4,6,8,10,12,14],yt:[-1,0,1],xl:'sample n',yl:'xₙ (drag the dots)'});const k=val('s6k');
  curve(ctx,n=>Math.cos(TAU*k*n/N),-.5,N-.5,600,Mx,P.re,1,[]);curve(ctx,n=>Math.sin(TAU*k*n/N),-.5,N-.5,600,Mx,P.im,1,[2,3]);
  const rc=recon(S,val('s6K'));for(let n=0;n<N;n++){ctx.strokeStyle=P.line;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(Mx.X(n),Mx.Y(0));ctx.lineTo(Mx.X(n),Mx.Y(x[n]));ctx.stroke();dot(ctx,Mx.X(n),Mx.Y(x[n]),6,P.mag);ctx.strokeStyle=P.im;ctx.lineWidth=2;ctx.beginPath();ctx.arc(Mx.X(n),Mx.Y(rc[n]),9,0,TAU);ctx.stroke();}});
 let Mm=null;const fm=cv($('c6m'),(ctx,W,H)=>{let mx=1;for(let k=0;k<N;k++)mx=Math.max(mx,Math.hypot(S.re[k],S.im[k]));Mm=frame(ctx,W,H,-.5,N-.5,0,mx*1.15,{xt:[0,4,8,12],yl:'|Xₖ| (click a bar)',l:32});const ks=val('s6k'),bw=(Mm.X(1)-Mm.X(0))*.7;
  for(let k=0;k<N;k++){const m=Math.hypot(S.re[k],S.im[k]);ctx.fillStyle=k===ks||k===(N-ks)%N?P.im:P.mag;ctx.globalAlpha=k===ks?1:k===(N-ks)%N?.55:.8;ctx.fillRect(Mm.X(k)-bw/2,Mm.Y(m),bw,Mm.Y(0)-Mm.Y(m));}ctx.globalAlpha=1;
  ctx.strokeStyle=P.mut;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(Mm.X(N/2),Mm.T);ctx.lineTo(Mm.X(N/2),H-Mm.B);ctx.stroke();ctx.setLineDash([]);txt(ctx,'Nyquist',Mm.X(N/2)+4,Mm.T+28,P.mut);});
 $('c6m').addEventListener('click',e=>{if(!Mm)return;const r=$('c6m').getBoundingClientRect();const k=Math.round(Mm.Xi(e.clientX-r.left));if(k>=0&&k<N){setV({s6k:k});all();}});
 const fp=cv($('c6p'),(ctx,W,H)=>{const M=frame(ctx,W,H,-.5,N-.5,-Math.PI*1.1,Math.PI*1.1,{xt:[0,4,8,12],yt:[-Math.PI,0,Math.PI],yf:v=>v>0?'π':v<0?'−π':'0',yl:'phase ∠Xₖ',l:32});let mx=0;for(let k=0;k<N;k++)mx=Math.max(mx,Math.hypot(S.re[k],S.im[k]));const ks=val('s6k');
  for(let k=0;k<N;k++){const m=Math.hypot(S.re[k],S.im[k]);if(m<1e-6*Math.max(1,mx)+1e-9)continue;const a=Math.atan2(S.im[k],S.re[k]);ctx.strokeStyle=P.line;ctx.beginPath();ctx.moveTo(M.X(k),M.Y(0));ctx.lineTo(M.X(k),M.Y(a));ctx.stroke();dot(ctx,M.X(k),M.Y(a),k===ks?6:4,k===ks?P.im:P.mag);}});
 const fw=cv($('c6W'),(ctx,W,H)=>{const s=Math.min((W-30)/2,H-24),c=s/N,ks=val('s6k');const draw=(ox,fn,title)=>{for(let k=0;k<N;k++)for(let n=0;n<N;n++){const v=fn(k,n),t=Math.abs(v),z=P===PAL.dark?[20,32,29]:[240,244,241],e=v>=0?[8,121,90]:[217,80,58];ctx.fillStyle=`rgb(${z.map((q,i)=>q+(e[i]-q)*t|0).join(',')})`;ctx.fillRect(ox+n*c,20+k*c,c+.5,c+.5);}
   ctx.strokeStyle=P.ink;ctx.lineWidth=2;ctx.strokeRect(ox,20+ks*c,s,c);txt(ctx,title,ox,14,P.mut);};
  draw(0,(k,n)=>Math.cos(TAU*k*n/N),'Re W = cos(2πkn/N)');draw(s+30,(k,n)=>-Math.sin(TAU*k*n/N),'Im W = −sin(2πkn/N)');txt(ctx,'outlined row = test wave k',W-2,H-4,P.mut,'right');});
 function readout(){const k=val('s6k'),a=S.re[k],b=S.im[k],m=Math.hypot(a,b);let ex=0,eX=0;for(let n=0;n<N;n++){ex+=x[n]**2;eX+=S.re[n]**2+S.im[n]**2;}const kk=(N-k)%N;
  $('r6').innerHTML=`<b>X<sub>${k}</sub> = ${f2(a)} ${b<0?'−':'+'} ${f2(Math.abs(b))}i</b> · |X| = ${f2(m)} · ∠X = ${m>1e-6?deg(Math.atan2(b,a)):'—'} · mirror bin X<sub>${kk}</sub> = ${f2(S.re[kk])} ${S.im[kk]<0?'−':'+'} ${f2(Math.abs(S.im[kk]))}i<br>Parseval: Σ|xₙ|² = <b>${ex.toFixed(3)}</b> and (1/N)Σ|Xₖ|² = <b>${(eX/N).toFixed(3)}</b> · each one-sample shift turns X<sub>${k}</sub> by −360°·${k}/16 = <b>${(-360*k/N).toFixed(1)}°</b>`;}
 function all(){S=dft();fx();fm();fp();fw();readout();}
 drag($('c6x'),(px,py)=>{if(!Mx)return;const n=Math.round(Mx.Xi(px));if(n<0||n>=N)return;x[n]=Math.max(-1.5,Math.min(1.5,Mx.Yi(py)));all();});
 const shift=d=>{const y=new Float64Array(N);for(let n=0;n<N;n++)y[(n+d+N)%N]=x[n];x=y;all();};
 $('b6l').onclick=()=>shift(-1);$('b6r').onclick=()=>shift(1);
 on(['s6pre'],()=>{load();all();});on(['s6k','s6K'],all);load();all();}

/* 1.7 SAMPLING */
if($('c7t')){const fa=()=>{const f=val('s7f'),fs=val('s7s');return Math.abs(f-fs*Math.round(f/fs));};
 const ft=cv($('c7t'),(ctx,W,H)=>{const f=val('s7f'),fs=val('s7s'),a=fa();const M=frame(ctx,W,H,0,1,-1.25,1.25,{xl:'t (s)',yt:[-1,0,1]});curve(ctx,t=>Math.cos(TAU*f*t),0,1,1600,M,P.mag,1.3);curve(ctx,t=>Math.cos(TAU*a*t),0,1,800,M,P.im,2.2,[6,4]);
  for(let n=0;n<=fs;n++){const t=n/fs;if(t>1)break;const v=Math.cos(TAU*f*t);ctx.strokeStyle=P.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(M.X(t),M.Y(0));ctx.lineTo(M.X(t),M.Y(v));ctx.stroke();dot(ctx,M.X(t),M.Y(v),4.5,P.ink);}
  txt(ctx,'true tone',M.L+6,M.T+12,P.mag);txt(ctx,'what the samples suggest',M.L+80,M.T+12,P.im);});
 const ff=cv($('c7f'),(ctx,W,H)=>{const f=val('s7f'),fs=val('s7s'),a=fa(),xm=45;const M=frame(ctx,W,H,0,xm,0,1.25,{xl:'frequency (Hz)',yt:[]});ctx.fillStyle=P.fre;ctx.fillRect(M.X(0),M.T,M.X(fs/2)-M.X(0),H-M.T-M.B);txt(ctx,'0 … fs/2: unambiguous',M.X(0)+6,M.T+14,P.re);
  const ln=(x,h,c,w,d)=>{if(x<0||x>xm)return;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(d||[]);ctx.beginPath();ctx.moveTo(M.X(x),M.Y(0));ctx.lineTo(M.X(x),M.Y(h));ctx.stroke();ctx.setLineDash([]);};
  for(let m=1;m<=8;m++){ln(m*fs-f,.7,P.mut,1.3,[3,3]);ln(m*fs+f,.7,P.mut,1.3,[3,3]);}ln(f,1,P.mag,3);ln(a,.85,P.im,3);
  for(let m=1;m*fs<=xm;m++){txt(ctx,`${m}fs`,M.X(m*fs),H-M.B-4,P.mut,'center');}});
 const up=()=>{ft();ff();const f=val('s7f'),fs=val('s7s'),a=fa();$('r7').innerHTML=`Nyquist limit fs/2 = <b>${(fs/2).toFixed(1)} Hz</b> · the ${f.toFixed(1)} Hz tone ${f<fs/2?'is below it and is captured correctly':f===fs/2?'sits exactly on the limit (ambiguous)':`is above it and <b>aliases to ${a.toFixed(1)} Hz</b>`}. Grey dashed lines mark the copies at m·fs ± f that the samples cannot distinguish.`;};
 on(['s7f','s7s'],up);up();}

/* 1.8 UNCERTAINTY */
if($('c8t')){const ft=cv($('c8t'),(ctx,W,H)=>{const s=val('s8s'),f0=val('s8f');const M=frame(ctx,W,H,-2,2,-1.15,1.15,{xl:'t (s)',yt:[-1,0,1]});const e=t=>Math.exp(-t*t/(2*s*s));curve(ctx,e,-2,2,600,M,P.mut,1.2,[4,4]);curve(ctx,t=>-e(t),-2,2,600,M,P.mut,1.2,[4,4]);curve(ctx,t=>e(t)*Math.cos(TAU*f0*t),-2,2,1400,M,P.mag,2);
  ctx.strokeStyle=P.im;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(M.X(-s),M.T+4);ctx.lineTo(M.X(s),M.T+4);ctx.stroke();txt(ctx,'±σt',M.X(s)+6,M.T+9,P.im);});
 const ff=cv($('c8f'),(ctx,W,H)=>{const s=val('s8s'),f0=val('s8f'),G=f=>s*Math.sqrt(TAU)/2*(Math.exp(-2*Math.PI**2*s*s*(f-f0)**2)+Math.exp(-2*Math.PI**2*s*s*(f+f0)**2));let mx=0;for(let i=0;i<=600;i++)mx=Math.max(mx,G(-15+30*i/600));const M=frame(ctx,W,H,-15,15,0,mx*1.2,{xl:'f (Hz)',yl:'G(f)'});
  ctx.fillStyle=P.fre;ctx.beginPath();ctx.moveTo(M.X(-15),M.Y(0));for(let i=0;i<=900;i++){const f=-15+30*i/900;ctx.lineTo(M.X(f),M.Y(G(f)));}ctx.lineTo(M.X(15),M.Y(0));ctx.fill();curve(ctx,G,-15,15,900,M,P.re,2.2);
  const sf=1/(TAU*s);ctx.strokeStyle=P.im;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(M.X(f0-sf),M.T+4);ctx.lineTo(M.X(f0+sf),M.T+4);ctx.stroke();txt(ctx,'±σf',M.X(f0+sf)+6,M.T+9,P.im);});
 const up=()=>{ft();ff();const s=val('s8s'),sf=1/(TAU*s);$('r8').innerHTML=`σ<sub>t</sub> = <b>${s.toFixed(2)} s</b> → σ<sub>f</sub> = 1/(2πσ<sub>t</sub>) = <b>${sf.toFixed(2)} Hz</b> · product σ<sub>t</sub>σ<sub>f</sub> = <b>${(s*sf).toFixed(4)}</b> = 1/(2π), whatever the width. Halve one and the other doubles.`;};
 on(['s8s','s8f'],up);up();}

/* ================= 2D ================= */
const N2=128,IMG={};let userImg=null;
function raster(fn){const a=new Float64Array(N2*N2);for(let y=0;y<N2;y++)for(let x=0;x<N2;x++)a[y*N2+x]=fn(x,y);return a;}
function norm(a){let mn=Infinity,mx=-Infinity;for(const v of a){if(v<mn)mn=v;if(v>mx)mx=v;}const o=new Float64Array(a.length),s=mx-mn||1;for(let i=0;i<a.length;i++)o[i]=(a[i]-mn)/s;return o;}
function textImg(str,size){const c=document.createElement('canvas');c.width=c.height=N2;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N2,N2);g.fillStyle='#fff';g.font=`700 ${size}px Inter, Arial, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(str,N2/2,N2/2+4);const d=g.getImageData(0,0,N2,N2).data,a=new Float64Array(N2*N2);for(let i=0;i<a.length;i++)a[i]=d[i*4]/255;return a;}
function texture(){const r=rng(11),re=new Float64Array(N2*N2),im=new Float64Array(N2*N2);for(let i=0;i<re.length;i++)re[i]=r()-.5;fft2(re,im,N2,false);for(let v=0;v<N2;v++)for(let u=0;u<N2;u++){const fu=u<N2/2?u:u-N2,fv=v<N2/2?v:v-N2,s=1/Math.max(1,Math.hypot(fu,fv))**1.25,i=v*N2+u;re[i]*=s;im[i]*=s;}fft2(re,im,N2,true);return norm(re);}
const GENS={shapes:()=>raster((x,y)=>{let v=.15+.12*y/N2;if((x-40)**2+(y-40)**2<17**2)v=.95;if(x>68&&x<112&&y>28&&y<50)v=.7;if(y>66&&y<112&&Math.abs(x-40)<(y-66)*.55)v=.55;const r=Math.hypot(x-88,y-90);if(r>12&&r<20)v=.85;return v;}),
 letters:()=>textImg('Fx',84),texture,stripes:()=>raster(x=>.5+.5*Math.cos(TAU*8*x/N2)),checker:()=>raster((x,y)=>((x>>4)+(y>>4))&1),disk:()=>raster((x,y)=>Math.hypot(x-64,y-64)<12?1:0),square:()=>raster((x,y)=>Math.abs(x-64)<12&&Math.abs(y-64)<12?1:0),blob:()=>raster((x,y)=>Math.exp(-((x-64)**2+(y-64)**2)/200))};
const IMGOPTS=[['shapes','Shapes'],['letters','Letters “Fx”'],['texture','Natural texture'],['stripes','Stripes'],['checker','Checkerboard'],['disk','Disk'],['square','Square'],['blob','Gaussian blob']];
document.querySelectorAll('select.imgsel').forEach(s=>{for(const [v,l] of IMGOPTS)s.add(new Option(l,v));s.value=s.dataset.v;});
const UKEY='ft-user-img';
function addUserOpt(){document.querySelectorAll('select.imgsel').forEach(sl=>{if(!sl.querySelector('option[value="user"]'))sl.add(new Option('Your image','user'));});}
try{const s=localStorage.getItem(UKEY);if(s){const b=atob(s);if(b.length===N2*N2){userImg=new Float64Array(N2*N2);for(let i=0;i<b.length;i++)userImg[i]=b.charCodeAt(i)/255;addUserOpt();}}}catch(e){}
function getImg(n){if(n==='user')return userImg||getImg('shapes');return IMG[n]||(IMG[n]=GENS[n]());}
function bil(a,N,X,Y){const x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0;const g=(x,y)=>x<0||y<0||x>=N||y>=N?0:a[y*N+x];return(g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy;}
function bilW(a,N,X,Y){const x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0;const g=(x,y)=>a[(((y%N)+N)%N)*N+(((x%N)+N)%N)];return(g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy;}
function rotImg(a,dg){if(!dg)return a;const t=dg*D,c=Math.cos(t),s=Math.sin(t),h=(N2-1)/2;return raster((x,y)=>bil(a,N2,c*(x-h)+s*(y-h)+h,-s*(x-h)+c*(y-h)+h));}
function roll(a,dx,dy){const o=new Float64Array(N2*N2);for(let y=0;y<N2;y++)for(let x=0;x<N2;x++)o[((y+dy+N2*4)%N2)*N2+((x+dx+N2*4)%N2)]=a[y*N2+x];return o;}
function fft2r(a){const re=Float64Array.from(a),im=new Float64Array(a.length);fft2(re,im,N2,false);return{re,im};}
function magLog(S,ref){const n=S.re.length,m=new Float64Array(n);let mx=0;for(let i=0;i<n;i++){m[i]=Math.log1p(Math.hypot(S.re[i],S.im[i]));if(i&&m[i]>mx)mx=m[i];}mx=ref||mx||1;for(let i=0;i<n;i++)m[i]=Math.min(1,m[i]/mx);m.max=mx;return m;}
const RAMP=[[0,6,42,36],[.35,8,121,90],[.65,150,215,110],[.85,230,245,200],[1,255,255,255]];
function ramp(v){v=Math.max(0,Math.min(1,v));for(let i=1;i<RAMP.length;i++)if(v<=RAMP[i][0]){const a=RAMP[i-1],b=RAMP[i],t=(v-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t];}return[255,255,255];}
function hue(ph,w=1){const h=((ph+Math.PI)/TAU)*6%6,c=.85*w,x=c*(1-Math.abs(h%2-1));let r=0,g=0,b=0;if(h<1){r=c;g=x}else if(h<2){r=x;g=c}else if(h<3){g=c;b=x}else if(h<4){g=x;b=c}else if(h<5){r=x;b=c}else{r=c;b=x}const m=.08*w;return[(r+m)*255,(g+m)*255,(b+m)*255];}
function div(v){v=Math.max(-1,Math.min(1,v));const z=[238,241,236],e=v>=0?[8,121,90]:[217,80,58],t=Math.abs(v);return[z[0]+(e[0]-z[0])*t,z[1]+(e[1]-z[1])*t,z[2]+(e[2]-z[2])*t];}
const gray=v=>{const g=Math.max(0,Math.min(1,v))*255;return[g,g,g];};
FT.ramp=ramp;
function off(arr,N,map,shift){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createImageData(N,N),h=N/2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=shift?((y+h)%N)*N+((x+h)%N):y*N+x,[r,gg,b]=map(arr[i],i),k=(y*N+x)*4;d.data[k]=r;d.data[k+1]=gg;d.data[k+2]=b;d.data[k+3]=255;}g.putImageData(d,0,0);return c;}
function imgView(el,smooth){let src=null;const v={over:null};v.f=cv(el,(ctx,W,H)=>{if(!src)return;ctx.imageSmoothingEnabled=smooth;ctx.drawImage(src,0,0,W,H);if(v.over)v.over(ctx,W,H);});v.set=o=>{src=o;v.f();};return v;}

/* 2.1 PLANE WAVES */
if($('c21i')){const vi=imgView($('c21i'),true);
 vi.over=(ctx,W)=>{const u=val('s21u'),v=val('s21v'),m=Math.hypot(u,v);if(!m)return;const c=W/2,L=W*.3;ctx.strokeStyle='#10201c';ctx.lineWidth=4.5;arrow(ctx,c,c,c+u/m*L,c+v/m*L,13);ctx.strokeStyle='#fff';ctx.lineWidth=2.2;arrow(ctx,c,c,c+u/m*L,c+v/m*L,10);
  ctx.font='600 15px Inter,sans-serif';ctx.fillStyle='#10201c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('k',c+u/m*(L+16),c+v/m*(L+16));};
 const fs=cv($('c21s'),(ctx,W,H)=>{const u=val('s21u'),v=val('s21v'),Z=12,c=W/(2*Z+1);ctx.fillStyle='#062a24';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(230,245,200,.10)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<=2*Z+1;i++){ctx.moveTo(i*c,0);ctx.lineTo(i*c,H);ctx.moveTo(0,i*c);ctx.lineTo(W,i*c);}ctx.stroke();
  ctx.strokeStyle='rgba(230,245,200,.35)';ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.moveTo(0,H/2);ctx.lineTo(W,H/2);ctx.stroke();
  const pt=(a,b)=>{ctx.fillStyle='#e6f5c8';ctx.beginPath();ctx.arc((a+Z+.5)*c,(b+Z+.5)*c,Math.max(4,c*.42),0,TAU);ctx.fill();};pt(u,v);pt(-u,-v);
  txt(ctx,'u →',W-8,H/2-8,'#cfe3d6','right');txt(ctx,'v ↓',W/2+6,H-8,'#cfe3d6');});
 function up(){const u=val('s21u'),v=val('s21v'),ph=val('s21p')*D;vi.set(off(raster((x,y)=>Math.cos(TAU*(u*x+v*y)/N2+ph)),N2,div));fs();FT.emit('wave2d',{u,v,ph});const m=Math.hypot(u,v);
  $('r21').innerHTML=m?`|k| = <b>${m.toFixed(2)}</b> cycles per image · stripe spacing λ = N/|k| = <b>${(N2/m).toFixed(1)} px</b> · k points at <b>${(Math.atan2(v,u)/D).toFixed(0)}°</b> (measured clockwise from →, because y grows downward)`:'u = v = 0: a flat image of value cos φ. All of it sits in the single zero-frequency (DC) coefficient.';}
 on(['s21u','s21v','s21p'],up);up();
 anim($('c21i'),dt=>{if(!val('s21a'))return;const e=$('s21p');e.value=((+e.value+180+dt*120)%360)-180;show(e);up();});}

/* 2.2 SPECTRUM EXPLORER */
let up22,up23,up24,up25j,up26;
if($('c22i')){const vi=imgView($('c22i'),true),vm=imgView($('c22m'),false),vp=imgView($('c22p'),false),vb=imgView($('c22b'),true);let S=null,S0=null,sel={u:4,v:2};
 vm.over=(ctx,W)=>{const s=W/N2,x=(sel.u+N2/2+.5)*s,y=(sel.v+N2/2+.5)*s;ctx.strokeStyle='#ff6f59';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,7,0,TAU);ctx.stroke();};
 function inspect(){if(!S)return;const i=((sel.v+N2)%N2)*N2+((sel.u+N2)%N2),m=Math.hypot(S.re[i],S.im[i]),a=Math.atan2(S.im[i],S.re[i]);vb.set(off(raster((x,y)=>Math.cos(TAU*(sel.u*x+sel.v*y)/N2+a)),N2,v=>gray((v+1)/2)));vm.f();
  const dx=val('s22dx'),dy=val('s22dy'),i0=i,m0=Math.hypot(S0.re[i0],S0.im[i0]);let dphi='';if(m0>1e-6*(Math.abs(S0.re[0])+1)){const meas=Math.atan2(S.im[i],S.re[i])-Math.atan2(S0.im[i0],S0.re[i0]),th=-TAU*(sel.u*dx+sel.v*dy)/N2,w=r=>((r%TAU)+3*Math.PI)%TAU-Math.PI;dphi=`<br>Shift changed this phase by <b>${(w(meas)/D).toFixed(1)}°</b>. Theory: −2π(u·dx+v·dy)/N = <b>${(w(th)/D).toFixed(1)}°</b>.`;}
  $('r22k').innerHTML=`Clicked frequency <b>(u, v) = (${sel.u}, ${sel.v})</b>: |F| = ${m.toFixed(1)}, ∠F = ${deg(a)}. That one spectrum point is this stripe pattern. |F| sets its contrast and ∠F slides it.${dphi}`;}
 up22=function(){const base=rotImg(getImg(val('s22img')),val('s22rot')),sh=roll(base,val('s22dx'),val('s22dy'));S=fft2r(sh);S0=fft2r(base);vi.set(off(sh,N2,gray));const m=magLog(S);vm.set(off(m,N2,ramp,true));const wgt=val('s22w');
  vp.set(off(S.re.map((r,i)=>Math.atan2(S.im[i],r)),N2,(p,i)=>hue(p,wgt?Math.min(1,Math.max(.06,(m[i]-.25)*2)):1),true));
  let dm=0,mm=0;for(let i=0;i<S.re.length;i++){const a=Math.hypot(S.re[i],S.im[i]),b=Math.hypot(S0.re[i],S0.im[i]);dm=Math.max(dm,Math.abs(a-b));mm=Math.max(mm,b);}
  $('r22').innerHTML=`Shift (${val('s22dx')}, ${val('s22dy')}) px → largest change in any |F| = <b>${(dm/mm*100).toFixed(6)}%</b> of the peak: magnitude unchanged. Phase panel changes, because position lives there.`;
  const ms=new Float32Array(N2*N2),h=N2/2;for(let y=0;y<N2;y++)for(let x=0;x<N2;x++)ms[y*N2+x]=m[((y+h)%N2)*N2+((x+h)%N2)];FT.emit('spec2d',{mag:ms,N:N2});inspect();};
 $('c22m').addEventListener('click',e=>{const r=$('c22m').getBoundingClientRect(),px=Math.floor((e.clientX-r.left)/r.width*N2),py=Math.floor((e.clientY-r.top)/r.height*N2);sel={u:px-N2/2,v:py-N2/2};inspect();});
 on(['s22img','s22dx','s22dy','s22rot','s22w'],up22);up22();}

/* 2.3 FILTER */
if($('c23i')){const vi=imgView($('c23i'),true),vm=imgView($('c23m'),false),vo=imgView($('c23o'),true);
 up23=function(){const img=getImg(val('s23img')),S=fft2r(img),ty=val('s23type'),r=val('s23r'),w=val('s23w'),soft=val('s23soft'),n=N2*N2,re=new Float64Array(n),im=new Float64Array(n);let eA=0,eK=0;
  for(let v=0;v<N2;v++)for(let u=0;u<N2;u++){const i=v*N2+u,rho=Math.hypot(u<N2/2?u:u-N2,v<N2/2?v:v-N2);let m;if(ty==='band')m=soft?Math.exp(-((rho-r)**2)/(2*(w/2)**2)):(Math.abs(rho-r)<=w/2?1:0);else{const lo=soft?Math.exp(-rho*rho/(2*r*r)):(rho<=r?1:0);m=ty==='low'?lo:1-lo;}
   re[i]=S.re[i]*m;im[i]=S.im[i]*m;const e=S.re[i]**2+S.im[i]**2;eA+=e;eK+=e*m*m;}
  const ref=magLog(S).max;vi.set(off(img,N2,gray));vm.set(off(magLog({re,im},ref),N2,ramp,true));fft2(re,im,N2,true);vo.set(off(ty==='low'?re:norm(re),N2,gray));
  $('r23').innerHTML=`Energy kept: <b>${(eK/eA*100).toFixed(2)}%</b>. ${ty==='low'?'Most of an image’s energy is in low frequencies, so a blur keeps nearly all of it.':ty==='high'?'Only a tiny share of the energy remains, yet it is where all the edges are.':'One band of scales: details of one size only.'} ${soft?'Gaussian edge: no ripples.':'Hard edge: look for ripples (ringing) beside sharp edges.'}`;};
 on(['s23img','s23type','s23r','s23w','s23soft'],up23);up23();}

/* 2.4 PHASE SWAP */
if($('c24a')){const ids=['c24a','c24b','c24ab','c24ba','c24r','c24z'],V=Object.fromEntries(ids.map(i=>[i,imgView($(i),true)]));let RP=null;
 function mix(A,B){const n=N2*N2,re=new Float64Array(n),im=new Float64Array(n);for(let i=0;i<n;i++){const m=Math.hypot(A.re[i],A.im[i]),p=Math.atan2(B.im[i],B.re[i]);re[i]=m*Math.cos(p);im[i]=m*Math.sin(p);}fft2(re,im,N2,true);return norm(re);}
 up24=function(){if(!RP){const r=rng(5);RP=fft2r(raster(()=>r()-.5));}const a=getImg(val('s24a')),b=getImg(val('s24b')),A=fft2r(a),B=fft2r(b),Z={re:new Float64Array(N2*N2).fill(1),im:new Float64Array(N2*N2)};
  V.c24a.set(off(a,N2,gray));V.c24b.set(off(b,N2,gray));V.c24ab.set(off(mix(A,B),N2,gray));V.c24ba.set(off(mix(B,A),N2,gray));V.c24r.set(off(mix(A,RP),N2,gray));V.c24z.set(off(mix(A,Z),N2,v=>gray(v**.35),true));};
 on(['s24a','s24b'],up24);up24();}

/* 2.5 DCT */
if($('c25')){const CT=[];for(let k=0;k<8;k++){CT[k]=[];for(let n=0;n<8;n++)CT[k][n]=(k?.5:Math.sqrt(1/8))*Math.cos(Math.PI*(2*n+1)*k/16);}
 function dct8(b){const t=new Float64Array(64),o=new Float64Array(64);for(let y=0;y<8;y++)for(let u=0;u<8;u++){let s=0;for(let x=0;x<8;x++)s+=CT[u][x]*b[y*8+x];t[y*8+u]=s;}for(let v=0;v<8;v++)for(let u=0;u<8;u++){let s=0;for(let y=0;y<8;y++)s+=CT[v][y]*t[y*8+u];o[v*8+u]=s;}return o;}
 function idct8(c){const t=new Float64Array(64),o=new Float64Array(64);for(let v=0;v<8;v++)for(let x=0;x<8;x++){let s=0;for(let u=0;u<8;u++)s+=CT[u][x]*c[v*8+u];t[v*8+x]=s;}for(let y=0;y<8;y++)for(let x=0;x<8;x++){let s=0;for(let v=0;v<8;v++)s+=CT[v][y]*t[v*8+x];o[y*8+x]=s;}return o;}
 /* two-pixel */
 const f2p=cv($('c25'),(ctx,W,H)=>{const a=val('s25a'),b=val('s25b'),mo=val('s25m'),lo=-150,hi=300,X=v=>(v-lo)/(hi-lo)*W,Y=v=>H-(v-lo)/(hi-lo)*H,s2=Math.SQRT2,C0=(a+b)/s2,C1=(a-b)/s2;
  ctx.strokeStyle=P.grid;ctx.lineWidth=1;ctx.beginPath();for(let v=-100;v<=300;v+=50){ctx.moveTo(X(v),0);ctx.lineTo(X(v),H);ctx.moveTo(0,Y(v));ctx.lineTo(W,Y(v));}ctx.stroke();
  ctx.strokeStyle=P.line;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(lo),Y(0));ctx.lineTo(X(hi),Y(0));ctx.moveTo(X(0),Y(lo));ctx.lineTo(X(0),Y(hi));ctx.stroke();txt(ctx,'pixel a →',W-6,Y(0)-6,P.mut,'right');txt(ctx,'pixel b ↑',X(0)+6,14,P.mut);
  ctx.strokeStyle=P.re;ctx.lineWidth=2;arrow(ctx,X(0),Y(0),X(280),Y(280));txt(ctx,'C₀ axis (1,1)/√2',X(150)+8,Y(165),P.re);
  ctx.strokeStyle=P.im;arrow(ctx,X(0),Y(0),X(140),Y(-140));txt(ctx,'C₁ axis (1,−1)/√2',X(60),Y(-128),P.im);
  const p0=[C0/s2,C0/s2],p1=[C1/s2,-C1/s2];ctx.setLineDash([4,4]);ctx.lineWidth=1.3;ctx.strokeStyle=P.re;ctx.beginPath();ctx.moveTo(X(a),Y(b));ctx.lineTo(X(p0[0]),Y(p0[1]));ctx.stroke();ctx.strokeStyle=P.im;ctx.beginPath();ctx.moveTo(X(a),Y(b));ctx.lineTo(X(p1[0]),Y(p1[1]));ctx.stroke();ctx.setLineDash([]);
  dot(ctx,X(p0[0]),Y(p0[1]),4,P.re);dot(ctx,X(p1[0]),Y(p1[1]),4,P.im);dot(ctx,X(a),Y(b),6,P.mag);txt(ctx,'(a, b)',X(a)+8,Y(b)-8,P.mag);
  if(mo){const c1=Math.abs(C1),ra=(C0+c1)/s2,rb=(C0-c1)/s2;ctx.strokeStyle=P.im;ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(ra),Y(rb),8,0,TAU);ctx.stroke();txt(ctx,'rebuilt from |C₁|',X(ra)+10,Y(rb)+16,P.im);}});
 const fpx=cv($('c25px'),(ctx,W,H)=>{const a=val('s25a'),b=val('s25b'),s2=Math.SQRT2,C0=(a+b)/s2,C1=val('s25m')?Math.abs((a-b)/s2):(a-b)/s2,ra=(C0+C1)/s2,rb=(C0-C1)/s2,sz=Math.min(54,H-26);
  const sw=(x,v,l)=>{const g=Math.round(Math.max(0,Math.min(255,v)));ctx.fillStyle=`rgb(${g},${g},${g})`;ctx.fillRect(x,22,sz,sz);ctx.strokeStyle=P.line;ctx.strokeRect(x+.5,22.5,sz-1,sz-1);txt(ctx,String(g),x+sz/2,22+sz/2,g>130?'#10201c':'#fff','center','middle');if(l)txt(ctx,l,x,14,P.mut);};
  sw(0,a,'original a, b');sw(sz+4,b);const o=Math.max(2*sz+40,W/2);sw(o,ra,'rebuilt by inverse DCT');sw(o+sz+4,rb);});
 const up2=()=>{f2p();fpx();const a=val('s25a'),b=val('s25b'),s2=Math.SQRT2;$('r25').innerHTML=`C₀ = (a+b)/√2 = <b>${((a+b)/s2).toFixed(1)}</b> (average × √2) · C₁ = (a−b)/√2 = <b>${((a-b)/s2).toFixed(1)}</b> (difference). ${val('s25m')?'With only |C₁|, the rebuilt pair always puts the bright pixel first: the sign held the position.':'The sign of C₁ says which pixel is brighter.'}`;};
 on(['s25a','s25b','s25m'],up2);$('b25s').onclick=()=>{const a=val('s25a');setV({s25a:val('s25b'),s25b:a});up2();};up2();
 /* basis grid */
 let hov=-1;const fbz=cv($('c25basis'),(ctx,W)=>{const g=Math.max(3,W/90),t=(W-7*g)/8,c=t/8;ctx.fillStyle='#062a24';ctx.fillRect(0,0,W,W);for(let v=0;v<8;v++)for(let u=0;u<8;u++){const ox=u*(t+g),oy=v*(t+g);let m=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++)m=Math.max(m,Math.abs(CT[u][x]*CT[v][y]));for(let y=0;y<8;y++)for(let x=0;x<8;x++){const B=CT[u][x]*CT[v][y];const [r,gg,b]=div(B/m);ctx.fillStyle=`rgb(${r|0},${gg|0},${b|0})`;ctx.fillRect(ox+x*c,oy+y*c,c+.4,c+.4);}if(v*8+u===hov){ctx.strokeStyle=P.ink;ctx.lineWidth=2;ctx.strokeRect(ox-1,oy-1,t+2,t+2);}}});
 $('c25basis').addEventListener('pointermove',e=>{const r=$('c25basis').getBoundingClientRect(),u=Math.min(7,Math.floor((e.clientX-r.left)/r.width*8)),v=Math.min(7,Math.floor((e.clientY-r.top)/r.height*8));const h=v*8+u;if(h!==hov){hov=h;fbz();$('c25bcap').textContent=`Basis (u, v) = (${u}, ${v}): ${u} half-cycles across, ${v} down${u===0&&v===0?' (the flat average)':''}`;}});
 $('c25basis').addEventListener('pointerleave',()=>{hov=-1;fbz();$('c25bcap').textContent='The 64 DCT basis images (u across, v down)';});
 /* JPEG pipeline */
 const QT=[16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99];
 const qtab=q=>{const s=q<50?5000/q:200-2*q;return QT.map(t=>Math.max(1,Math.min(255,Math.floor((t*s+50)/100))));};
 function grid8(id){let d=null;const f=cv($(id),(ctx,W)=>{if(!d)return;const c=W/8;for(let i=0;i<64;i++){const x=i%8,y=i>>3,[r,g,b]=d.col(d.v[i]);ctx.fillStyle=`rgb(${r|0},${g|0},${b|0})`;ctx.fillRect(x*c,y*c,c+.5,c+.5);if(c>=27){const L=.299*r+.587*g+.114*b;ctx.fillStyle=L>140?'#10201c':'#fff';ctx.font=`${c>=36?13:12}px Inter,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d.t(d.v[i]),x*c+c/2,y*c+c/2+.5);}}});return o=>{d=o;f();};}
 const G=[1,2,3,4,5,6].map(i=>grid8('g'+i));
 let blk={bx:6,by:7};const vs=imgView($('c25src'),true),vo=imgView($('c25out'),true);
 const ov=(ctx,W)=>{const s=W/16;ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1;ctx.beginPath();for(let i=1;i<16;i++){ctx.moveTo(i*s,0);ctx.lineTo(i*s,W);ctx.moveTo(0,i*s);ctx.lineTo(W,i*s);}ctx.stroke();ctx.strokeStyle='#ff6f59';ctx.lineWidth=2.5;ctx.strokeRect(blk.bx*s,blk.by*s,s,s);};vs.over=ov;vo.over=ov;
 const lg=(c,k)=>Math.sign(c)*Math.min(1,Math.log1p(Math.abs(c))/Math.log1p(k));
 up25j=function(){const img=getImg(val('s25img')),q=val('s25q'),Q=qtab(q),out=new Float64Array(N2*N2);let nz=0,se=0,cur=null;
  for(let by=0;by<16;by++)for(let bx=0;bx<16;bx++){const b=new Float64Array(64);for(let y=0;y<8;y++)for(let x=0;x<8;x++)b[y*8+x]=Math.round(img[(by*8+y)*N2+bx*8+x]*255)-128;const C=dct8(b),Cq=C.map((c,i)=>Math.round(c/Q[i]));let bnz=0;for(const c of Cq)if(c){nz++;bnz++;}const R=idct8(Cq.map((c,i)=>c*Q[i])),Rc=R.map(r=>Math.max(0,Math.min(255,Math.round(r+128))));
   for(let y=0;y<8;y++)for(let x=0;x<8;x++){const i=y*8+x;out[(by*8+y)*N2+bx*8+x]=Rc[i]/255;se+=(Rc[i]-(b[i]+128))**2;}if(bx===blk.bx&&by===blk.by)cur={b,C,Cq,Rc,bnz};}
  vs.set(off(img,N2,gray));vo.set(off(out,N2,gray));
  G[0]({v:cur.b,col:v=>gray((v+128)/255),t:v=>String(v+128)});G[1]({v:cur.C,col:v=>div(lg(v,600)),t:v=>String(Math.round(v))});G[2]({v:Q,col:v=>ramp(.92-Math.min(1,v/160)*.75),t:String});
  G[3]({v:cur.Cq,col:v=>v?div(lg(v,40)):(P===PAL.dark?[40,52,48]:[226,231,228]),t:v=>v?String(v):'0'});G[4]({v:cur.Rc,col:v=>gray(v/255),t:String});G[5]({v:cur.Rc.map((r,i)=>r-(cur.b[i]+128)),col:v=>div(v/24),t:String});
  const mse=se/(N2*N2),psnr=mse?10*Math.log10(255*255/mse):Infinity;
  $('r25j').innerHTML=`Quality <b>${q}</b>: <b>${nz}</b> of 16384 coefficients are non-zero (<b>${(nz/163.84).toFixed(1)}%</b>). The selected block keeps <b>${cur.bnz}</b> of 64. Peak signal-to-noise ratio <b>${isFinite(psnr)?psnr.toFixed(1)+' dB':'∞ (exact)'}</b>. Steps 1→2 and 4→5 are exact transforms; all the loss happens in step 4's rounding. At low quality, look for blocky 8 × 8 edges in the output.`;};
 $('c25src').addEventListener('click',e=>{const r=$('c25src').getBoundingClientRect();blk={bx:Math.min(15,Math.floor((e.clientX-r.left)/r.width*16)),by:Math.min(15,Math.floor((e.clientY-r.top)/r.height*16))};up25j();});
 on(['s25img','s25q'],up25j);up25j();}

/* 2.6 CT */
if($('c26i')){const vi=imgView($('c26i'),true),vs=imgView($('c26s'),false);let proj=null,cmp=null;
 const dirs=()=>{const t=val('s26th')*D;return[Math.cos(t),Math.sin(t)];};
 vi.over=(ctx,W)=>{const [c,s]=dirs(),m=W/2,L=W*.7;ctx.strokeStyle='rgba(255,111,89,.55)';ctx.lineWidth=1;for(let k=-4;k<=4;k++){const ox=m+c*k*W*.09,oy=m+s*k*W*.09;ctx.beginPath();ctx.moveTo(ox+s*L,oy-c*L);ctx.lineTo(ox-s*L,oy+c*L);ctx.stroke();}ctx.strokeStyle='#ff6f59';ctx.lineWidth=3;arrow(ctx,m-c*W*.45,m-s*W*.45,m+c*W*.45,m+s*W*.45,11);};
 vs.over=(ctx,W)=>{const [c,s]=dirs(),m=W/2;ctx.strokeStyle='#ff6f59';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(m-c*W*.7,m-s*W*.7);ctx.lineTo(m+c*W*.7,m+s*W*.7);ctx.stroke();};
 const fp=cv($('c26p'),(ctx,W,H)=>{if(!proj)return;let mx=0;for(const v of proj)mx=Math.max(mx,v);const M=frame(ctx,W,H,-64,64,0,mx*1.12||1,{xl:'detector position s (px)',yl:'projection p_θ(s)'});ctx.fillStyle=P.fim;ctx.beginPath();ctx.moveTo(M.X(-64),M.Y(0));proj.forEach((v,i)=>ctx.lineTo(M.X(i-64),M.Y(v)));ctx.lineTo(M.X(63),M.Y(0));ctx.fill();curve(ctx,x=>proj[Math.max(0,Math.min(127,Math.round(x+64)))],-64,63,127,M,P.im,1.8);});
 const fc=cv($('c26c'),(ctx,W,H)=>{if(!cmp)return;let mx=0;for(const v of cmp.a)mx=Math.max(mx,v);for(const v of cmp.b)mx=Math.max(mx,v);const M=frame(ctx,W,H,-64,63,0,mx*1.1,{xl:'frequency along the slice ω',yl:'log(1+|·|)'});curve(ctx,x=>cmp.b[Math.round(x+64)],-64,63,127,M,P.mag,3);curve(ctx,x=>cmp.a[Math.round(x+64)],-64,63,127,M,P.im,1.8,[5,3]);
  txt(ctx,'slice of 2D spectrum',W-M.R-4,M.T+14,P.mag,'right');txt(ctx,'1D transform of projection (dashed)',W-M.R-4,M.T+30,P.im,'right');});
 up26=function(){const img=getImg(val('s26img')),[c,s]=dirs(),h=N2/2,p=new Float64Array(N2);for(let i=0;i<N2;i++){const S=i-h;let sum=0;for(let t=-91;t<=91;t++)sum+=bil(img,N2,h+S*c-t*s,h+S*s+t*c);p[i]=sum;}proj=p;
  const pr=Float64Array.from(p),pi=new Float64Array(N2);fft(pr,pi,false);const F=fft2r(img),M=new Float64Array(N2*N2);for(let i=0;i<M.length;i++)M[i]=Math.hypot(F.re[i],F.im[i]);
  const a=[],b=[];for(let k=-h;k<h;k++){const kk=(k+N2)%N2;a.push(Math.log1p(Math.hypot(pr[kk],pi[kk])));b.push(Math.log1p(bilW(M,N2,k*c,k*s)));}cmp={a,b};
  vi.set(off(img,N2,gray));vs.set(off(magLog(F),N2,ramp,true));fp();fc();
  const ma=a.reduce((x,y)=>x+y)/a.length,mb=b.reduce((x,y)=>x+y)/b.length;let sab=0,saa=0,sbb=0;for(let i=0;i<a.length;i++){sab+=(a[i]-ma)*(b[i]-mb);saa+=(a[i]-ma)**2;sbb+=(b[i]-mb)**2;}
  $('r26').innerHTML=`At θ = ${val('s26th')}°, the two curves agree with correlation <b>${(sab/Math.sqrt(saa*sbb)).toFixed(3)}</b>. Small differences come from interpolating between pixels. Sweep θ through 180° and the slices cover the whole 2D spectrum, which is what lets CT rebuild the image.`;};
 on(['s26img','s26th'],up26);up26();}

/* upload */
if($('upl'))$('upl').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const bmp=await createImageBitmap(f),c=document.createElement('canvas');c.width=c.height=N2;const g=c.getContext('2d'),s=Math.min(bmp.width,bmp.height);g.drawImage(bmp,(bmp.width-s)/2,(bmp.height-s)/2,s,s,0,0,N2,N2);const d=g.getImageData(0,0,N2,N2).data;userImg=new Float64Array(N2*N2);let str='';for(let i=0;i<userImg.length;i++){const v=(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255;userImg[i]=v;str+=String.fromCharCode(Math.round(v*255));}
  let kept=true;try{localStorage.setItem(UKEY,btoa(str));}catch(_){kept=false;}addUserOpt();document.querySelectorAll('select.imgsel').forEach(sl=>{if(sl.id!=='s24b')sl.value='user';});[up22,up23,up24,up25j,up26].forEach(fn=>fn&&fn());
  $('uplmsg').textContent=kept?'Loaded. “Your image” is now in the image menu on every 2D lesson.':'Loaded on this page. Your browser did not let it be remembered for the other lessons.';}
 catch(err){$('uplmsg').textContent='That file could not be read as an image.';}});

/* HEAT */
if($('c9')){let play=false;const init={bump:x=>x>.3&&x<.6?1:0,spike:x=>Math.exp(-(((x-.3)/.03)**2)),two:x=>(x>.15&&x<.3?1:0)+(x>.6&&x<.85?.6:0),tri:x=>1-Math.abs(2*x-1)};let b=[];
 const tt=()=>.08*val('s9t')**2;
 function coef(){const f=init[val('s9i')],M=800;b=[0];for(let n=1;n<=60;n++){let s=0;for(let j=0;j<M;j++){const x=(j+.5)/M;s+=f(x)*Math.sin(n*Math.PI*x);}b.push(2*s/M);}}
 const u=(x,t,N)=>{let s=0;for(let n=1;n<=N;n++)s+=b[n]*Math.sin(n*Math.PI*x)*Math.exp(-n*n*Math.PI*Math.PI*t);return s;};
 const f=cv($('c9'),(ctx,W,H)=>{const N=val('s9N'),t=tt(),M=frame(ctx,W,H,0,1,-.15,1.25,{xl:'position x along the rod',yl:'temperature u(x, t)',yt:[0,.5,1]});curve(ctx,init[val('s9i')],0,1,600,M,P.mut,1.2,[4,4]);
  ctx.fillStyle=P.fim;ctx.beginPath();ctx.moveTo(M.X(0),M.Y(0));for(let i=0;i<=400;i++){const x=i/400;ctx.lineTo(M.X(x),M.Y(u(x,t,N)));}ctx.lineTo(M.X(1),M.Y(0));ctx.fill();curve(ctx,x=>u(x,t,N),0,1,400,M,P.im,2.5);});
 const fb=cv($('c9b'),(ctx,W,H)=>{const N=val('s9N'),t=tt();let mx=0;for(let n=1;n<=60;n++)mx=Math.max(mx,Math.abs(b[n]));const M=frame(ctx,W,H,.5,Math.max(20,N)+.5,-mx*1.1,mx*1.1,{xl:'mode n',yl:'bₙ e^(−n²π²t) (grey: at t = 0)',l:40});const bw=Math.max(1.5,(M.X(1)-M.X(0))*.6);
  for(let n=1;n<=N;n++){const v0=b[n],v=b[n]*Math.exp(-n*n*Math.PI*Math.PI*t);ctx.fillStyle=P.grid;ctx.fillRect(M.X(n)-bw/2,Math.min(M.Y(0),M.Y(v0)),bw,Math.abs(M.Y(v0)-M.Y(0)));ctx.fillStyle=P.im;ctx.fillRect(M.X(n)-bw/2,Math.min(M.Y(0),M.Y(v)),bw,Math.abs(M.Y(v)-M.Y(0)));}});
 const up=()=>{const t=tt();$('o9t').textContent=t.toFixed(4);f();fb();const k=n=>(Math.exp(-n*n*Math.PI*Math.PI*t)*100);$('r9').innerHTML=`At t = ${t.toFixed(4)}: mode 1 keeps <b>${k(1).toFixed(1)}%</b> of its size, mode 3 keeps <b>${k(3).toFixed(1)}%</b>, mode 10 keeps <b>${k(10)>=.1?k(10).toFixed(1):k(10).toExponential(1)}%</b>. Sharp features vanish first, and the rod relaxes into a single sine hump.`;};
 on(['s9i'],()=>{coef();up();});on(['s9t','s9N'],up);coef();up();
 $('b9').onclick=()=>{play=!play;if(play&&val('s9t')>=1)setV({s9t:0});$('b9').textContent=play?'Pause':'Play';};
 anim($('c9'),dt=>{if(!play)return;let s=val('s9t')+dt*.12;if(s>=1){s=1;play=false;$('b9').textContent='Play';}setV({s9t:s});up();});}

setTimeout(()=>{if(!FT.three3d)document.querySelectorAll('.v3 .ph').forEach(e=>e.textContent='This 3D view needs WebGL and the three.js library, which could not start here. Every other instrument still works.');},12000);
}
