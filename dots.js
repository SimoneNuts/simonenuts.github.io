// Every dot has one home per scene. Scrolling blends between homes; a click pushes dots off, and a spring brings them back.
{
const $=s=>document.querySelector(s),cv=$('#c'),hud=$('#hud'),story=$('#story'),pin=$('#pin'),steps=[...document.querySelectorAll('.step')];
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
const N=pairs.length,fmt=n=>n.toLocaleString('en'),P0=pairs.map(p=>[...spot(p[0]),edge(spot(p[0])),0]),col=pairs.flatMap(p=>rgb(first.get(p[0])));
const colB=Float32Array.from(pairs.flatMap(p=>rgb(spare.get(p[1])))),posB=Float32Array.from(pairs.flatMap(p=>spot(p[1]))),sizB=Float32Array.from(pairs.map(p=>edge(spot(p[1]))));
$('#n').textContent=fmt(N);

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
 ...part(.29,50,x=>{a(x,.35);ell(x,.0,.42,.4);x.fill();a(x,1);x.lineWidth=.045;x.stroke();x.lineWidth=.012;ell(x,0,.42,.33);x.stroke();for(let i=0;i<8;i++){const t=i*TAU/8+.39;x.beginPath();x.moveTo(Math.cos(t)*.37,.42+Math.sin(t)*.37);x.lineTo(Math.cos(t)*.44,.42+Math.sin(t)*.44);x.stroke()}}),
 ...part(.13,51,x=>drum(x,-.52,.2,.21,.06,.15)),...part(.13,0,x=>drum(x,-.03,-.28,.2,.07,.2)),...part(.17,0,x=>drum(x,.6,.16,.25,.075,.36)),
 ...part(.08,52,x=>cym(x,.62,-.46,.33,.16)),...part(.05,53,x=>{cym(x,-.8,-.14,.19,0);cym(x,-.8,-.085,.19,0)}),...part(.06,0,x=>cym(x,-.4,-.6,.27,-.14))];
const beats={50:[[0,.5],[1,.35],[2,.5],[3,.35]],51:[[2.667,1]],52:[[0,1],[1,1],[1.667,.7],[2,1],[3,1],[3.667,.7]],53:[[1,1],[3,1]]};
const hit=(g,b)=>{let v=0;for(const[h,f]of beats[g]){const d=((b-h)%4+4)%4;v=Math.max(v,f*Math.exp(-d*5))}return v};

// ---------- pack ----------
// Same top-to-bottom order in every scene, so a dot travels a short way between homes.
const scenes=[P0,car,robots,italy,kit].map((s,k)=>{while(s.length<N)s.push([...s[Math.floor(Math.random()*s.length)]]);s.length=N;if(k)s.sort((p,q)=>(p[1]-q[1])+(Math.random()-.5)*.25);
 const f=new Float32Array(N*5);s.forEach((p,i)=>f.set([p[0],p[1],p[2],p[3],p[4]||0],i*5));return f});
const rnd=Float32Array.from({length:N},Math.random),ox=new Float32Array(N),oy=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),down=new Float32Array(N),bx=new Float32Array(N),by=new Float32Array(N);
const out=new Float32Array(N*8);

for(let i=0;i<N;i++)out.set([col[i*3],col[i*3+1],col[i*3+2]],i*8+4);

// ---------- drawing ----------
const gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
let w=0,h=0,dpr=1,u={},c2=null;
if(gl){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec4 d;attribute vec4 c;varying vec4 k;varying float o;uniform vec2 r;varying float s;varying float z;void main(){gl_Position=vec4(d.x/r.x*2.-1.,1.-d.y/r.y*2.,0,1);gl_PointSize=d.z+1.;z=d.z+1.;o=min(d.z,1.);s=d.w;k=c;}'));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec4 k;varying float o;varying float s;varying float z;void main(){float q=length(gl_PointCoord-.5)*z;float a=clamp(z*.5-q,0.,1.)*o;gl_FragColor=vec4(mix(mix(k.rgb,vec3(1.,.894,.855),k.a),vec3(1.,.322,.196),s),a);}'));
 gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.bindAttribLocation(p,0,'d');gl.bindAttribLocation(p,1,'c');gl.linkProgram(p);gl.useProgram(p);
 gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);u.r=gl.getUniformLocation(p,'r');gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
}else c2=cv.getContext('2d');
const resize=()=>{w=pin.clientWidth;h=pin.clientHeight;dpr=Math.min(devicePixelRatio||1,2.5);cv.width=w*dpr;cv.height=h*dpr;if(gl){gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(u.r,cv.width,cv.height)}};
const place=k=>{if(w>=860){const S=k?Math.min(w*.265,h*.43):Math.min(w*.3,h*.47);return[Math.min(w*.72,w/2+430),k?h*.5:h-S,S]}
 const S=k?Math.min(w*.46,h*.25):Math.min(w*.5,h*.27);return[w/2,k?h*.09+S+18:h*.1+S,S]};

// ---------- animation ----------
let tint=false,backup=0,mix=0,scene=0,last=0,t=0,bad=0,since=0,msg='',seen=true,queued=false;
const say=(s,b)=>{if(s!==msg){hud.textContent=msg=s;hud.classList.toggle('bad',b)}};
const frame=now=>{
 queued=false;const dt=Math.min(.04,(now-last)/1000||.016);last=now;if(!calm)t+=dt;mix=calm?backup:backup?Math.min(1,mix+dt/1.5):Math.max(0,mix-dt/1.5);
 const top=-story.getBoundingClientRect().top;let k=0;while(k<steps.length-1&&top>=steps[k+1].offsetTop)k++;scene=k;
 const f=k<steps.length-1?clamp((top-steps[k].offsetTop)/steps[k].offsetHeight):0,m=clamp((f-.42)/.55);
 const k1=Math.min(k+1,4),A=scenes[k],B=scenes[k1],pa=place(k),pb=place(k1),cell=2/G;
 const tr=Array.from({length:R},(_,j)=>track(j,t)),b=t/.43,hs={50:hit(50,b),51:hit(51,b),52:hit(52,b),53:hit(53,b)};
 const home=(s,i,pl,o)=>{let x=s[i*5],y=s[i*5+1],z=s[i*5+2];if(s===scenes[0]&&mix>0){const e=smooth(mix*1.5-rnd[i]*.5),w=Math.sin(e*Math.PI)*(rnd[i]-.5)*.5;x+=(posB[i*2]-x)*e+w;y+=(posB[i*2+1]-y)*e+w*.6;z+=(sizB[i]-z)*e}const g=s[i*5+3];
  if(g){if(g<3){const c=W[g-1],q=-t*2.6,X=x-c[0],Y=y-c[1];x=c[0]+X*Math.cos(q)-Y*Math.sin(q);y=c[1]+X*Math.sin(q)+Y*Math.cos(q)}
   else if(g===3)x=((x+1+t*.75)%2+2)%2-1;
   else if(g<7)z*=.45+.75*Math.max(0,Math.sin(t*3.2-(g-4)*.9));
   else if(g<30){const r=tr[g-10],C=Math.cos(r[2]),S=Math.sin(r[2]),X=x;x=r[0]+X*C-y*S;y=r[1]+X*S+y*C}
   else if(g===31)z*=1+.25*Math.sin(t*4);
   else if(g>=40&&g<50+9){if(g>=50&&s===scenes[4]){const v=hs[g];if(g>=52){const cx=g===52?.62:-.8;y+=(g===52?(x-cx)*Math.sin(b*9)*.22:-.035)*v}else{const cx=g===50?0:-.52,cy=g===50?.42:.27;x=cx+(x-cx)*(1+.07*v);y=cy+(y-cy)*(1+.07*v)}}
    else{const c=cities[g-40],q=s[i*5+4],mx=(c[0]+rome[0])/2+(c[1]-rome[1])*.18,my=(c[1]+rome[1])/2-(c[0]-rome[0])*.18,e=1-q;
     x=e*e*c[0]+2*e*q*mx+q*q*rome[0];y=e*e*c[1]+2*e*q*my+q*q*rome[1];const d=((q-t*.45-(g*.37))%1+1)%1;z*=d>.86?1.55:.5}}}
  o[0]=pl[0]+x*pl[2];o[1]=pl[1]+y*pl[2];o[2]=z*cell*pl[2]};
 const p=[0,0,0],q=[0,0,0];let nb=0,pale=0;
 for(let i=0;i<N;i++){
  home(A,i,pa,p);pale=k?1:0;
  if(m>0){const e=smooth((m*1.5-rnd[i]*.5));if(e>0){if(!k)pale=e;home(B,i,pb,q);const arc=Math.sin(e*Math.PI)*(rnd[i]-.5)*pa[2]*.35;p[0]+=(q[0]-p[0])*e+arc;p[1]+=(q[1]-p[1])*e+arc*.6;p[2]+=(q[2]-p[2])*e}}
  bx[i]=p[0];by[i]=p[1];
  if(down[i]>0){down[i]-=dt;vy[i]+=420*dt;const fr=Math.exp(-dt*2.2);vx[i]*=fr;vy[i]*=fr}
  else if(ox[i]||oy[i]){const K=46,D=12;vx[i]+=(-K*ox[i]-D*vx[i])*dt;vy[i]+=(-K*oy[i]-D*vy[i])*dt;if(Math.abs(ox[i])+Math.abs(oy[i])<.4&&Math.abs(vx[i])+Math.abs(vy[i])<4)ox[i]=oy[i]=vx[i]=vy[i]=0}
  ox[i]+=vx[i]*dt;oy[i]+=vy[i]*dt;
  const off=Math.abs(ox[i])+Math.abs(oy[i]),is=down[i]>0||off>6;if(is)nb++;
  out[i*8]=(p[0]+ox[i])*dpr;out[i*8+1]=(p[1]+oy[i])*dpr;out[i*8+2]=Math.max(0,p[2])*dpr;out[i*8+3]=down[i]>0?1:clamp(off/90);out[i*8+7]=pale;if(pale<1&&(mix>0||tint)){const e=smooth(mix*1.5-rnd[i]*.5);for(let j=0;j<3;j++)out[i*8+4+j]=col[i*3+j]+(colB[i*3+j]-col[i*3+j])*e}
 }
 tint=mix>0;if(nb&&!bad)since=now;
 const main=scene===0&&!boot;
 if(main&&backup)say(mix<1||nb?'Drawing down, switching to the real me':'Running on the real me',mix<1||nb>0);
 else if(main&&mix>0)say('Restoring the drawing',false);
 else if(nb)say(`${fmt(N-nb)} of ${fmt(N)} dots up`,true);
 else say(bad&&!boot?`All back in ${((now-since)/1000).toFixed(1)} s`:msg&&!bad&&!/drawing|real me/i.test(msg)?msg:`All ${fmt(N)} dots up`,false);
 if(bad&&!nb)boot=false;bad=nb;
 if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,N)}
 else{c2.clearRect(0,0,cv.width,cv.height);for(let i=0;i<N;i++){const j=i*8,z=out[j+2];c2.fillStyle=out[j+3]>.5?'#ff5232':out[j+7]>.5?'#ffe4da':`rgb(${out[j+4]*255|0},${out[j+5]*255|0},${out[j+6]*255|0})`;c2.fillRect(out[j]-z/2,out[j+1]-z/2,z,z)}}
 if(seen&&(!calm||nb||mix!==backup))ask()};
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};

// ---------- breaking things ----------
const knock=(i,dx,dy,f)=>{down[i]=.35+Math.random()*1.3;if(calm)return;const l=Math.hypot(dx,dy)||1;vx[i]=dx/l*f*(.4+Math.random())+(Math.random()-.5)*160;vy[i]=dy/l*f*(.4+Math.random())+(Math.random()-.5)*160-120};
// On the portrait, dots leave one here and one there, so the face thins out and never gets a hole.
const blast=(x,y,rad)=>{const thin=scene===0;if(thin)rad*=3.4;for(let i=0;i<N;i++){const dx=bx[i]+ox[i]-x,dy=by[i]+oy[i]-y,d=Math.hypot(dx,dy);if(thin?Math.random()<.42*(1-d/rad):d<rad*(.75+rnd[i]*.35))knock(i,dx,dy,620*(1.15-d/rad*.6))}ask()};
const at=(e,r)=>{const q=cv.getBoundingClientRect();blast(e.clientX-q.left,e.clientY-q.top,r)};
const rad=()=>place(0)[2]*.2;
cv.addEventListener('click',e=>at(e,rad()));
let px=0,py=0;cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons&1&&Math.hypot(e.clientX-px,e.clientY-py)>24){px=e.clientX;py=e.clientY;at(e,rad()*.5)}});
// The button takes the drawing down: the photo steps in, then the drawing comes back on its own.
const kill=$('#kill');let back=0;
const swap=on=>{clearTimeout(back);backup=on;kill.textContent=on?'Bring it back':'Take it down';
 if(on){const[x,y]=place(0);if(!calm&&scene===0)for(let i=0;i<N;i++)if(Math.random()<1/3)knock(i,bx[i]-x,by[i]-y,520);back=setTimeout(()=>swap(0),8000)}ask()};
kill.addEventListener('click',()=>swap(backup?0:1));

// ---------- start: the dots fall into place ----------
let boot=!calm;resize();
if(!calm)for(let i=0;i<N;i++){const r=Math.random()*TAU,d=120+Math.random()*Math.max(w,h)*.5;ox[i]=Math.cos(r)*d;oy[i]=Math.sin(r)*d;down[i]=.001+rnd[i]*.35}
const ro=new ResizeObserver(()=>{resize();ask()});ro.observe(pin);
const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)ask()});io.observe(story);
addEventListener('scroll',ask,{passive:true});ask();
}
