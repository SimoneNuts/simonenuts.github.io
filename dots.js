// Every dot has one home per scene. Scrolling blends between homes; a click pushes dots off, and a spring brings them back.
{
const $=s=>document.querySelector(s),cv=$('#c'),real=$('#real'),story=$('#story'),pin=$('#pin'),steps=[...document.querySelectorAll('.step')];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,G=DATA.g;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};

// ---------- scene 0: portrait ----------
// Two pictures of the same person on the same grid: each dot has a home and a colour in both (RGB565; 0 means no dot).
const cells=s=>{const r=atob(s),m=new Map();for(let i=0;i<G*G;i++){const v=r.charCodeAt(i*2)|r.charCodeAt(i*2+1)<<8;if(v)m.set(i,v)}return m};
const first=cells(DATA.p),spare=cells(DATA.a),pairs=[];
{ // Dots present in both keep their place; the others are matched, and any left over double up.
 const x=[...first.keys()].filter(i=>!spare.has(i)),y=[...spare.keys()].filter(i=>!first.has(i)),fk=[...first.keys()],sk=[...spare.keys()];
 for(const i of first.keys())if(spare.has(i))pairs.push([i,i]);
 for(let i=0;i<Math.max(x.length,y.length);i++)pairs.push([x[i]??fk[Math.random()*fk.length|0],y[i]??sk[Math.random()*sk.length|0]]);
 pairs.sort((p,q)=>p[0]-q[0])}
const spot=i=>[(i%G+.5)/G*2-1,(Math.floor(i/G)+.5)/G*2-1],rgb=v=>[(v>>11)/31,(v>>5&63)/63,(v&31)/31];
// Near the sides and the bottom the dots shrink away, so the bust never ends in a hard square edge.
const edge=([x,y])=>{const s=smooth((1-Math.abs(x))/.42),b=smooth((1-y)/.34),f=s*b;return 1.34*Math.pow(clamp(f*1.12-Math.random()*.12),.6)};
const N=pairs.length,P0=pairs.map(p=>[...spot(p[0]),edge(spot(p[0])),0]),col=pairs.flatMap(p=>rgb(first.get(p[0])));
const colB=Float32Array.from(pairs.flatMap(p=>rgb(spare.get(p[1])))),posB=Float32Array.from(pairs.flatMap(p=>spot(p[1]))),sizB=Float32Array.from(pairs.map(p=>edge(spot(p[1]))));

// Draw a shape on a hidden canvas, then spread n dots evenly over it. Grey level sets the density.
const sample=(n,draw,size=1,g=0)=>{
  const S=520,k=document.createElement('canvas');k.width=k.height=S;
  const x=k.getContext('2d',{willReadFrequently:true});x.translate(S/2,S/2);x.scale(S/2,S/2);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#fff';
  draw(x);
  const d=x.getImageData(0,0,S,S).data;let sum=0;for(let i=0;i<S*S;i++)sum+=d[i*4+3];
  const o=[];let acc=Math.random()*sum/n,c=0;
  for(let i=0;i<S*S&&o.length<n;i++){c+=d[i*4+3];while(c>acc&&o.length<n){o.push([((i%S)+Math.random())/S*2-1,(Math.floor(i/S)+Math.random())/S*2-1,size,g]);acc+=sum/n*(.45+Math.random()*1.1)}}
  while(o.length<n)o.push([...o[o.length-1]||[0,0,0,0]]);
  return o};
const a=(x,v)=>x.globalAlpha=v;
const ell=(x,cx,cy,rx,ry=rx,r=0)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,r,0,TAU)};

// ---------- scene 1: car ----------
const W=[[-.53,.3],[.55,.3]],WR=.165;
const body=x=>{x.beginPath();x.moveTo(-.93,.28);x.bezierCurveTo(-.97,.12,-.95,.02,-.84,-.03);x.bezierCurveTo(-.7,-.08,-.58,-.1,-.45,-.11);x.bezierCurveTo(-.3,-.24,-.16,-.35,.04,-.36);x.bezierCurveTo(.3,-.37,.48,-.27,.64,-.12);x.bezierCurveTo(.8,-.11,.9,-.08,.92,.02);x.bezierCurveTo(.95,.12,.95,.2,.92,.28);x.closePath()};
const cut=x=>{x.globalCompositeOperation='destination-out';a(x,1);for(const w of W){ell(x,w[0],w[1],WR+.035);x.fill()}x.globalCompositeOperation='source-over'};
const car=[
 ...sample(Math.round(N*.40),x=>{a(x,.42);body(x);x.fill();x.globalCompositeOperation='destination-out';a(x,1);
   x.beginPath();x.moveTo(-.36,-.11);x.bezierCurveTo(-.24,-.22,-.12,-.3,.02,-.305);x.lineTo(.04,-.11);x.closePath();x.fill();
   x.beginPath();x.moveTo(.09,-.305);x.bezierCurveTo(.28,-.3,.42,-.23,.52,-.12);x.lineTo(.1,-.11);x.closePath();x.fill();x.globalCompositeOperation='source-over';cut(x)},.8),
 ...sample(Math.round(N*.24),x=>{x.lineWidth=.014;body(x);x.stroke();x.lineWidth=.008;x.beginPath();x.moveTo(.065,-.1);x.lineTo(.075,.27);x.moveTo(-.4,-.08);x.lineTo(-.36,.2);x.moveTo(-.85,.06);x.bezierCurveTo(-.4,0,.4,0,.9,.05);x.moveTo(.14,-.04);x.lineTo(.22,-.04);x.stroke();a(x,1);ell(x,-.86,.05,.05,.024,-.2);x.fill();x.fillRect(.86,.0,.05,.05);cut(x)},1),
 ...W.flatMap((w,j)=>sample(Math.round(N*.09),x=>{x.translate(...w);x.lineWidth=.045;ell(x,0,0,WR-.02);x.stroke();x.lineWidth=.018;for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(i*TAU/5)*.12,Math.sin(i*TAU/5)*.12);x.stroke()}},.9,1+j)),
 ...sample(Math.round(N*.06),x=>{for(let i=0;i<7;i++)x.fillRect(-1+i*2/7,.52,.17,.018)},.9,3),
 ...[0,1,2].flatMap(i=>sample(Math.round(N*.04),x=>{x.lineWidth=.02;x.beginPath();x.arc(.04,-.42,.1+i*.11,-Math.PI*.78,-Math.PI*.22);x.stroke()},1,4+i))];

// ---------- scene 2: robots ----------
const loops=[-.5,.5],R=8,robots=[...sample(Math.round(N*.36),x=>{for(const cx of loops)for(let r=0;r<5;r++){a(x,1);x.lineWidth=.012;x.strokeRect(cx-.22,-.62+r*.27,.44,.15);a(x,.4);for(let i=0;i<4;i++)if((i*7+r*3+(cx>0))%5)x.fillRect(cx-.2+i*.105,-.6+r*.27,.085,.11)}},.85),
 ...sample(Math.round(N*.08),x=>{x.lineWidth=.01;x.setLineDash([.03,.04]);x.lineCap='butt';for(const cx of loops)x.strokeRect(cx-.38,-.82,.76,1.64)},.8),
 ...Array.from({length:R},(_,j)=>sample(Math.round(N*.07),x=>{x.beginPath();x.roundRect(-.088,-.07,.176,.14,.035);x.globalAlpha=.75;x.fill();x.globalCompositeOperation='destination-out';x.globalAlpha=1;ell(x,-.02,0,.038);x.fill();x.fillRect(.05,-.045,.015,.09);x.globalCompositeOperation='source-over';ell(x,-.02,0,.016);x.fill()},1.05,10+j)).flat()];
const track=(j,t)=>{const cx=loops[j%2],dir=j%2?1:-1,w=.76,h=1.64,L=2*(w+h);let s=(((Math.floor(j/2)/4)*L+t*.16*dir)%L+L)%L,x,y,r;
 if(s<w){x=-w/2+s;y=-h/2;r=0}else if((s-=w)<h){x=w/2;y=-h/2+s;r=Math.PI/2}else if((s-=h)<w){x=w/2-s;y=h/2;r=Math.PI}else{s-=w;x=-w/2;y=h/2-s;r=-Math.PI/2}
 return[cx+x,y,r+(dir<0?Math.PI:0)]};

// ---------- scene 3: Italy ----------
const geo=(lo,la)=>[(lo-12.3)*.744/5.55,-(la-41.85)/5.55];
const cities=[[7.69,45.07],[7.32,45.74],[9.19,45.46],[11.12,46.07],[12.33,45.44],[13.77,45.65],[8.93,44.41],[11.34,44.49],[11.25,43.77],[13.51,43.62],[12.39,43.11],[13.4,42.35],[14.66,41.56],[14.27,40.85],[15.81,40.64],[16.87,41.12],[16.59,38.91],[13.36,38.12],[9.12,39.22]].map(c=>geo(...c)),rome=geo(12.49,41.9);
const land=x=>{x.beginPath();for(const r of DATA.it){r.forEach((p,i)=>x[i?'lineTo':'moveTo'](...geo(...p)));x.closePath()}};
const LN=Math.round(N*.17/cities.length),links=[];
cities.forEach((c,j)=>{for(let i=0;i<LN;i++)links.push([0,0,.95,40+j,i/LN])});
const italy=[...sample(Math.round(N*.4),x=>{land(x);x.fill()},.62),...sample(Math.round(N*.25),x=>{land(x);x.lineWidth=.009;x.stroke()},.95),
 ...sample(Math.round(N*.13),x=>{for(const c of cities){ell(x,...c,.021);x.fill()}},1.1,30),...sample(Math.round(N*.04),x=>{ell(x,...rome,.05);x.fill()},1.3,31),...links];

// ---------- scene 4: drum kit ----------
const part=(f,g,d,s=1)=>sample(Math.round(N*f),d,s,g);
const drum=(x,cx,cy,rx,ry,h)=>{a(x,.4);x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI);x.lineTo(cx-rx,cy+h);x.ellipse(cx,cy+h,rx,ry,0,Math.PI,0,true);x.lineTo(cx+rx,cy);x.closePath();x.fill();a(x,1);x.lineWidth=.016;ell(x,cx,cy,rx,ry);x.stroke();x.beginPath();x.ellipse(cx,cy+h,rx,ry,0,0,Math.PI);x.stroke();x.lineWidth=.01;for(const k of[-.8,-.3,.3,.8]){const y=cy+ry*Math.sqrt(1-k*k);x.beginPath();x.moveTo(cx+k*rx,y+.02);x.lineTo(cx+k*rx,y+h-.02);x.stroke()}};
const cym=(x,cx,cy,r,rot)=>{a(x,.65);ell(x,cx,cy,r,r*.16,rot);x.fill();a(x,1);x.lineWidth=.012;x.stroke();ell(x,cx,cy-.02,r*.2,r*.1,rot);x.fill()};
const kit=[...part(.09,0,x=>{x.lineWidth=.014;const l=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
  l(-.8,-.12,-.8,.78);l(-.94,.86,-.8,.66,-.66,.86);l(.68,-.4,.74,.8);l(.6,.86,.74,.68,.9,.86);l(-.42,-.56,-.4,-.1);l(-.5,.42,-.5,.74);l(-.64,.86,-.5,.7,-.36,.86);l(.34,.2,.34,.86);l(.86,.2,.86,.86)},.9),
 ...part(.29,70,x=>{a(x,.35);ell(x,.0,.42,.4);x.fill();a(x,1);x.lineWidth=.045;x.stroke();x.lineWidth=.012;ell(x,0,.42,.33);x.stroke();for(let i=0;i<8;i++){const t=i*TAU/8+.39;x.beginPath();x.moveTo(Math.cos(t)*.37,.42+Math.sin(t)*.37);x.lineTo(Math.cos(t)*.44,.42+Math.sin(t)*.44);x.stroke()}}),
 ...part(.13,71,x=>drum(x,-.52,.2,.21,.06,.15)),...part(.13,0,x=>drum(x,-.03,-.28,.2,.07,.2)),...part(.17,0,x=>drum(x,.6,.16,.25,.075,.36)),
 ...part(.08,72,x=>cym(x,.62,-.46,.33,.16)),...part(.05,73,x=>{cym(x,-.8,-.14,.19,0);cym(x,-.8,-.085,.19,0)}),...part(.06,0,x=>cym(x,-.4,-.6,.27,-.14))];
const beats={70:[[0,.5],[1,.35],[2,.5],[3,.35]],71:[[2.667,1]],72:[[0,1],[1,1],[1.667,.7],[2,1],[3,1],[3.667,.7]],73:[[1,1],[3,1]]};
const hit=(g,b)=>{let v=0;for(const[h,f]of beats[g]){const d=((b-h)%4+4)%4;v=Math.max(v,f*Math.exp(-d*5))}return v};

// ---------- pack ----------
// Same top-to-bottom order in every scene, so a dot travels a short way between homes.
const scenes=[P0,car,robots,italy,kit].map((s,k)=>{while(s.length<N)s.push([...s[Math.floor(Math.random()*s.length)]]);s.length=N;if(k)s.sort((p,q)=>(p[1]-q[1])+(Math.random()-.5)*.25);
 const f=new Float32Array(N*4);s.forEach((p,i)=>f.set([p[0],p[1],p[2],p[3]+(p[4]||0)*.9],i*4));return f});
const rnd=Float32Array.from({length:N},Math.random),ox=new Float32Array(N),oy=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),down=new Float32Array(N),push=new Float32Array(N*3);

// ---------- drawing: the graphics card works out every dot's position, so scrolling stays light ----------
const VS=`precision highp float;
attribute vec4 a,b,c;attribute vec3 o,d,s;
uniform vec2 r;uniform vec3 pa,pb;uniform float D,T,m,X,S0,cell,F,W,K;uniform vec4 H,tr[8];uniform vec2 ct[19],rm;
varying vec3 k;varying float z,w;
float sm(float v){v=clamp(v,0.,1.);return v*v*(3.-2.*v);}
vec3 home(vec4 v,vec3 P){
 float g=floor(v.w),q=fract(v.w)/.9;vec2 p=v.xy;float n=v.z;
 if(g<1.){}
 else if(g<3.){vec2 e=vec2(g<2.?-.53:.55,.3),u=p-e;float C=cos(T*2.6),S=-sin(T*2.6);p=e+vec2(u.x*C-u.y*S,u.x*S+u.y*C);}
 else if(g<4.)p.x=mod(p.x+1.+T*.75,2.)-1.;
 else if(g<7.)n*=.45+.75*max(0.,sin(T*3.2-(g-4.)*.9));
 else if(g<30.){vec4 e=tr[int(g-10.)];p=e.xy+vec2(p.x*e.z-p.y*e.w,p.x*e.w+p.y*e.z);}
 else if(g<31.){}
 else if(g<32.)n*=1.+.25*sin(T*4.);
 else if(g<60.){vec2 e=ct[int(g-40.)],h=(e+rm)*.5+vec2(e.y-rm.y,rm.x-e.x)*.18;float i=1.-q;p=i*i*e+2.*i*q*h+q*q*rm;n*=fract(q-T*.45-g*.37)>.86?1.55:.5;}
 else n*=1.+.75*(g<71.?H.x:g<72.?H.y:g<73.?H.z:H.w);
 return vec3(P.xy+p*P.z,n*cell*P.z);}
void main(){
 float R=c.w,x=S0*sm(X*1.5-R*.5),e=sm(m*1.5-R*.5);
 vec4 A=a;if(S0>0.){float v=sin(x*3.14159)*(R-.5)*.5;A.xyz=mix(A.xyz,s,x);A.xy+=vec2(v,v*.6);}
 vec3 p=home(A,pa);if(e>0.){p=mix(p,home(b,pb),e);}
 vec2 g=(p.xy+o.xy*K)*D;float y=max(0.,p.z)*D*sm(W*1.5-R*.5);
 gl_Position=vec4(g.x/r.x*2.-1.,1.-g.y/r.y*2.,0.,1.);gl_PointSize=y+1.;z=y+1.;w=min(y,1.)*F;
 k=mix(mix(mix(c.rgb,d,x),vec3(1.,.894,.855),S0>0.?e:1.),vec3(1.,.322,.196),o.z*K);}`;
const FS='precision mediump float;varying vec3 k;varying float z,w;void main(){float q=length(gl_PointCoord-.5)*z;gl_FragColor=vec4(k,clamp(z*.5-q,0.,1.)*w);}';
// One of these per canvas. It gets only the scenes it shows.
const engine=(canvas,ks)=>{
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
 const U={},s={},p=gl.createProgram();for(const[t,src]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 ['a','b','c','o','d','s'].forEach((n,i)=>{gl.bindAttribLocation(p,i,n);gl.enableVertexAttribArray(i)});gl.linkProgram(p);gl.useProgram(p);
 for(const n of['r','pa','pb','D','T','m','X','S0','cell','F','W','K','H','tr','ct','rm'])U[n]=gl.getUniformLocation(p,n);
 const still=(i,size,data)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);if(i!=null)gl.vertexAttribPointer(i,size,gl.FLOAT,false,0,0);return b};
 still(2,4,tone);still(4,3,colB);still(5,3,spareAt);const o=still(3,3,push);for(const k of ks)s[k]=still(null,4,scenes[k]);
 gl.uniform2fv(U.ct,cities.flat());gl.uniform2fv(U.rm,rome);gl.uniform1f(U.cell,2/G);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(59/255,7/255,24/255,1);
 return{size(W,V){if(canvas.width!==W||canvas.height!==V){canvas.width=W;canvas.height=V;gl.viewport(0,0,W,V);gl.uniform2f(U.r,W,V)}},
  shake(){gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.bufferData(gl.ARRAY_BUFFER,push,gl.DYNAMIC_DRAW)},
  draw(k,k1,W,K){const bt=t/.43;
   gl.bindBuffer(gl.ARRAY_BUFFER,s[k]);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,s[k1]);gl.vertexAttribPointer(1,4,gl.FLOAT,false,0,0);
   gl.uniform3fv(U.pa,place(k));gl.uniform3fv(U.pb,place(k1));gl.uniform1f(U.D,dpr);gl.uniform1f(U.T,t);gl.uniform1f(U.m,phone?0:m);gl.uniform1f(U.X,mix);gl.uniform1f(U.F,k?1:1-smooth((sharp-.6)/.4));gl.uniform1f(U.S0,k?0:1);gl.uniform1f(U.W,W);gl.uniform1f(U.K,K);
   gl.uniform4f(U.H,hit(70,bt),hit(71,bt),hit(72,bt),hit(73,bt));
   gl.uniform4fv(U.tr,Array.from({length:R},(_,j)=>{const r=track(j,t);return[r[0],r[1],Math.cos(r[2]),Math.sin(r[2])]}).flat());
   gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N)}}};
const tone=new Float32Array(N*4),spareAt=new Float32Array(N*3);for(let i=0;i<N;i++){tone.set([col[i*3],col[i*3+1],col[i*3+2],rnd[i]],i*4);spareAt.set([posB[i*2],posB[i*2+1],sizB[i]],i*3)}
let wide=null;

// ---------- layout ----------
let scene=0,m=0;
// Wide screens: one canvas is pinned beside the text, and scrolling blends one picture into the next.
// Phones: each picture has its own canvas that sits in the page like an ordinary image, so it can never drift against the text.
const SPAN=[[-1,.62],[-.76,.56],[-.95,.95],[-.97,.97],[-.8,.9]],PAD=34,HEAD=50,rail=pin.parentNode;
const figs=steps.map((_,k)=>{const c=document.createElement('canvas');c.className='fig';c.setAttribute('aria-hidden','true');c.addEventListener('click',e=>{scene=k;m=0;at(e,rad(),c)});return{c,e:undefined,top:0,h:0,grow:k?0:1,dirty:true}});
let w=0,h=0,sh=0,dpr=1,phone=false,tops=[],lens=[],mids=[],size=[];
const layout=()=>{
 w=story.clientWidth;phone=innerWidth<860;pin.style.display=phone?'none':'';sh=$('#small').clientHeight;
 h=phone?sh:pin.clientHeight;dpr=Math.min(devicePixelRatio||1,phone?2:2.5);
 size=phone?[Math.min(w*.6,sh*.285),w*.485,Math.min(w*.46,sh*.31),Math.min(w*.57,sh*.34),Math.min(w*.48,sh*.36)]:[0,1,1,1,1].map(k=>k?Math.min(w*.265,h*.43):Math.min(w*.3,h*.47));
 const gaps=steps.map((s,k)=>phone?Math.round(k?(SPAN[k][1]-SPAN[k][0])*size[k]+PAD*2:HEAD+(SPAN[0][1]+1)*size[0]):0);
 steps.forEach((s,k)=>{s.firstElementChild.style.paddingTop=phone?gaps[k]+'px':''});
 tops=steps.map(s=>s.offsetTop);lens=steps.map(s=>s.offsetHeight);
 mids=size.map((z,k)=>k?PAD-SPAN[k][0]*z:HEAD+z);
 const W=Math.round(w*dpr);
 if(phone)figs.forEach((f,k)=>{f.top=tops[k];f.h=k?gaps[k]:Math.max(sh,gaps[0]);if(f.c.parentNode!==rail)rail.insertBefore(f.c,real.parentNode===rail?real:null);
   if(f.e===undefined)f.e=engine(f.c,[k]);f.c.style.cssText=`top:${f.top}px;height:${f.h}px`;if(f.e)f.e.size(W,Math.round(f.h*dpr));f.dirty=true});
 else{figs.forEach(f=>f.c.remove());wide=wide||engine(cv,[0,1,2,3,4]);if(wide)wide.size(W,Math.round(h*dpr))}
 // The sharp photo sits exactly over the dots.
 const home=phone?rail:pin;if(real.parentNode!==home)home.append(real);
 const[x,y,z]=place(0);real.style.cssText+=`;left:${x-z}px;top:${y-z}px;width:${2*z}px;height:${2*z}px`};
const place=k=>phone?[w/2,mids[k],size[k]]:[Math.min(w*.72,w/2+430),k?h*.5:h-size[0],size[k]];

// ---------- animation ----------
let backup=0,mix=0,last=0,t=0,seen=true,queued=false,busy=false,sharp=0;
const move=dt=>{ // Only dots that were knocked away need this.
 let live=0;
 for(let i=0;i<N;i++){
  if(down[i]>0){down[i]-=dt;vy[i]+=420*dt;const f=Math.exp(-dt*2.2);vx[i]*=f;vy[i]*=f}
  else if(ox[i]||oy[i]){const K=46,C=12;vx[i]+=(-K*ox[i]-C*vx[i])*dt;vy[i]+=(-K*oy[i]-C*vy[i])*dt;if(Math.abs(ox[i])+Math.abs(oy[i])<.4&&Math.abs(vx[i])+Math.abs(vy[i])<4)ox[i]=oy[i]=vx[i]=vy[i]=0}
  ox[i]+=vx[i]*dt;oy[i]+=vy[i]*dt;const off=Math.abs(ox[i])+Math.abs(oy[i]);
  if(down[i]>0||off)live++;
  push[i*3]=ox[i];push[i*3+1]=oy[i];push[i*3+2]=down[i]>0?1:clamp(off/90)}
 busy=live>0;const e=phone?figs[scene].e:wide;if(e)e.shake()};
const frame=now=>{
 queued=false;const dt=Math.min(.04,(now-last)/1000||.016);last=now;if(!calm)t+=dt;mix=calm?backup:backup?Math.min(1,mix+dt/1.5):Math.max(0,mix-dt/1.5);
 const top=-story.getBoundingClientRect().top;
 if(!phone){scene=0;while(scene<4&&top>=tops[scene+1])scene++;m=scene<4?clamp((clamp((top-tops[scene])/lens[scene])-.42)/.55):0}
 const was=busy;if(busy)move(dt);
 // Once the dots have built the face they dissolve into the sharp photo, and come back before anything moves.
 const want=backup&&mix===1&&(phone?!(busy&&scene===0):!busy&&scene===0&&m===0)&&real.complete&&real.naturalWidth?1:0,old=sharp;
 sharp=calm?want:want?Math.min(1,sharp+dt/.7):Math.max(0,sharp-dt/.22);real.style.opacity=smooth(sharp/.65);
 let alive=busy||mix!==backup||sharp!==want;
 if(phone)figs.forEach((f,k)=>{
  if(!f.e)return;
  const seenNow=f.top+f.h>top-80&&f.top<top+innerHeight+80,hurt=was&&scene===k;
  // Dots swell in place as a picture enters; once grown it stays that way.
  if(k&&f.grow<1){const g=calm?1:clamp((sh*1.05-(f.top+mids[k]-top))/(sh*.5));if(g>f.grow){f.grow=g;f.dirty=true}}
  const turning=!k&&(mix>0||mix!==f.mix||sharp!==old);
  if(f.dirty||(seenNow&&(hurt||turning||(k&&!calm)))){f.e.draw(k,k,.25+.75*f.grow,scene===k?1:0);f.dirty=false;f.mix=mix}
  if(seenNow&&k&&!calm)alive=true});
 else if(wide){wide.draw(scene,Math.min(scene+1,4),1,1);if(!calm&&(scene>0||m>0))alive=true}
 // The portrait stands still, so there is nothing to redraw until something happens.
 if(seen&&alive)ask()};
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};

// ---------- breaking things ----------
// Where a dot is right now; only needed at the moment of a click.
const spotNow=(s,i,P)=>{let x=s[i*4],y=s[i*4+1];const v=s[i*4+3],g=Math.floor(v),q=(v-g)/.9;
 if(g===3)x=((x+1+t*.75)%2+2)%2-1;
 else if(g>=10&&g<30){const r=track(g-10,t),C=Math.cos(r[2]),S=Math.sin(r[2]),X=x;x=r[0]+X*C-y*S;y=r[1]+X*S+y*C}
 else if(g>=40&&g<60){const c=cities[g-40],e=1-q;x=e*e*c[0]+2*e*q*((c[0]+rome[0])/2+(c[1]-rome[1])*.18)+q*q*rome[0];y=e*e*c[1]+2*e*q*((c[1]+rome[1])/2-(c[0]-rome[0])*.18)+q*q*rome[1]}
 return[P[0]+x*P[2],P[1]+y*P[2]]};
const now2=i=>{const p=spotNow(scenes[scene],i,place(scene)),e=smooth(m*1.5-rnd[i]*.5);if(e>0&&scene<4){const q=spotNow(scenes[scene+1],i,place(scene+1));p[0]+=(q[0]-p[0])*e;p[1]+=(q[1]-p[1])*e}return p};
const knock=(i,dx,dy,f)=>{down[i]=.35+Math.random()*1.3;busy=true;if(calm)return;const l=Math.hypot(dx,dy)||1;vx[i]=dx/l*f*(.4+Math.random())+(Math.random()-.5)*160;vy[i]=dy/l*f*(.4+Math.random())+(Math.random()-.5)*160-120};
// On the portrait, dots leave one here and one there, so the face thins out and never gets a hole.
const blast=(x,y,rad)=>{const thin=scene===0;if(thin)rad*=3.4;for(let i=0;i<N;i++){const p=now2(i),dx=p[0]+ox[i]-x,dy=p[1]+oy[i]-y,d=Math.hypot(dx,dy);if(thin?Math.random()<.42*(1-d/rad):d<rad*(.75+rnd[i]*.35))knock(i,dx,dy,620*(1.15-d/rad*.6))}ask()};
const at=(e,r,c=cv)=>{const q=c.getBoundingClientRect();blast(e.clientX-q.left,e.clientY-q.top,r)};
const rad=()=>size[0]*.2;
cv.addEventListener('click',e=>at(e,rad()));
let px=0,py=0;cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons&1&&Math.hypot(e.clientX-px,e.clientY-py)>24){px=e.clientX;py=e.clientY;at(e,rad()*.5)}});
// The button takes the drawing down: the photo steps in, then the drawing comes back on its own.
const kill=$('#kill');let back=0;
const swap=on=>{clearTimeout(back);backup=on;kill.textContent=on?'Back to the drawing':'See the real me';
 if(on){if(phone){scene=0;m=0}const[x,y]=place(0);if(!calm&&scene===0)for(let i=0;i<N;i++)if(Math.random()<1/3){const p=now2(i);knock(i,p[0]-x,p[1]-y,520)}back=setTimeout(()=>swap(0),11000)}ask()};
kill.addEventListener('click',()=>swap(backup?0:1));

// ---------- start: the dots fall into place ----------
layout();
if(!calm){for(let i=0;i<N;i++){const r=Math.random()*TAU,d=120+Math.random()*Math.max(w,h)*.5;ox[i]=Math.cos(r)*d;oy[i]=Math.sin(r)*d;down[i]=.001+rnd[i]*.35}busy=true}
const ro=new ResizeObserver(()=>{layout();ask()});ro.observe(pin);ro.observe(story);
const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)ask()});io.observe(story);
addEventListener('scroll',ask,{passive:true});ask();
// Fetch the photo once the page is up, so it never delays the first view.
real.onload=ask;const get=()=>{real.src='real.webp'};document.readyState==='complete'?get():addEventListener('load',get);
}
