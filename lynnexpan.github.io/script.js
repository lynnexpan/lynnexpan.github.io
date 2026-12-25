const $=i=>document.getElementById(i),cv=$('plot'),btn=$('btn'),cx=cv.getContext('2d'),sky=$('sky'),sx=sky.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=11;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const fit=(c,x)=>{const w=c.clientWidth,h=c.clientHeight,d=devicePixelRatio||1;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);return[w,h]};
// simulated data: three on-off signals plus noise
const N=900,src=[{a:1,p:.007},{a:.62,p:.016},{a:.36,p:.035}],col=['#f5b800','#5b9bf0','#1f4694'];
const sig=src.map(s=>{let on=rnd()<.5;return Array.from({length:N},()=>{if(rnd()<s.p)on=!on;return on?s.a:0})});
const mix=Array.from({length:N},(_,i)=>sig[0][i]+sig[1][i]+sig[2][i]+.11*Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.2832*rnd()));
let t=0,open=false,raf;
function draw(){
  const[w,h]=fit(cv,cx);cx.lineJoin='round';
  const u0=h*.36,u1=h*.17,e=t*t*(3-2*t);
  const my=i=>(h*.9*(1-e)+h*.38*e)-mix[i]*(u0*(1-e)+u1*e);
  const line=(f,c,lw,al)=>{cx.globalAlpha=al;cx.strokeStyle=c;cx.lineWidth=lw;cx.beginPath();for(let i=0;i<N;i++){const x=i/(N-1)*w;i?cx.lineTo(x,f(i)):cx.moveTo(x,f(i))}cx.stroke()};
  line(my,'#1f4694',1.3,1-e);line(my,'#7f97c6',1.1,.8*e);
  if(e>0)sig.forEach((s,k)=>{const base=h*(.62+.17*k);line(i=>my(i)*(1-e)+(base-s[i]*h*.13)*e,col[k],2,e)});
  cx.globalAlpha=1;
}
btn.addEventListener('click',()=>{
  open=!open;btn.dataset.on=open?1:'';btn.textContent=open?'Show the measurement':'Separate the signals';
  const from=t,to=open?1:0,s=performance.now();cancelAnimationFrame(raf);
  if(calm){t=to;return draw()}
  (function f(n){const q=Math.max(0,Math.min(1,(n-s)/900));t=from+(to-from)*q;draw();if(q<1)raf=requestAnimationFrame(f)})(s);
});
// a few stars blink like telegraph signals: on or off, nothing between
const stars=Array.from({length:150},(_,i)=>({x:rnd(),y:rnd(),r:.4+rnd()*rnd()*1.3,a:.25+rnd()*.6,b:i%9===0,on:true}));
function night(){const[w,h]=fit(sky,sx);for(const s of stars){sx.globalAlpha=s.on?s.a:.08;sx.fillStyle='#fff';sx.beginPath();sx.arc(s.x*w,s.y*h*.4,s.b?s.r+.9:s.r,0,7);sx.fill()}}
if(!calm)setInterval(()=>{if(document.hidden)return;let c=0;for(const s of stars)if(s.b&&Math.random()<.12){s.on=!s.on;c=1}if(c)night()},500);
const all=()=>{draw();night()};addEventListener('resize',all);all();
// CV request
const ask=$('ask');
$('cv').onclick=()=>ask.showModal();$('shut').onclick=()=>ask.close();
ask.onclick=e=>{if(e.target===ask)ask.close()};
$('req').onclick=()=>{$('req').textContent='Open email again';$('askh').textContent='Almost done';$('askp').textContent='Send the email that just opened, and you will hear back within 24 hours\nIf nothing opened, write to xpan17@u.rochester.edu'};
// every project has one button that moves its picture between two states
const ease=q=>q*q*(3-2*q),lerp=(a,b,e)=>a+(b-a)*e;
const run=(ms,f,done)=>{if(calm){f(1);return done&&done()}const s=performance.now();let id;(function k(n){const q=Math.max(0,Math.min(1,(n-s)/ms));f(q);if(q<1)id=requestAnimationFrame(k);else done&&done()})(s);return()=>cancelAnimationFrame(id)};
const INK='#1f4694',BL='#6fa8f5',YE='#f5b800',PA='#cfe1fb';
const demo=(id,draw,on,ms=1100)=>{const c=$('c-'+id),x=c.getContext('2d'),b=$('b-'+id),off=b.textContent;let q=0,o=false,stop;
 const paint=()=>{const[w,h]=fit(c,x);x.lineJoin=x.lineCap='round';draw(x,w,h,q)};
 c.onclick=b.onclick=()=>{o=!o;b.dataset.on=o?1:'';b.textContent=o?on:off;stop&&stop();const a=q,z=o?1:0;stop=run(ms,k=>{q=lerp(a,z,k);paint()})};
 addEventListener('resize',paint);paint()};
const path=(x,p,c,w,d=[])=>{x.setLineDash(d);x.strokeStyle=c;x.lineWidth=w;x.beginPath();p.forEach((a,i)=>i?x.lineTo(...a):x.moveTo(...a));x.stroke();x.setLineDash([])};
const disc=(x,a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,Math.max(0,r),0,7);x.fill()};
const box=(x,a,b,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
// Black-Scholes call price, solved backwards from expiry with Crank-Nicolson
const cn=(()=>{const M=100,T=60,K=100,r=.05,s=.3,dt=1/T;let v=Array.from({length:M+1},(_,j)=>Math.max(2*j-K,0));const all=[v];
 for(let n=1;n<=T;n++){const A=[],B=[],C=[],D=[];for(let j=1;j<M;j++){const a=.25*dt*(s*s*j*j-r*j),b=-.5*dt*(s*s*j*j+r),c=.25*dt*(s*s*j*j+r*j);A.push(-a);B.push(1-b);C.push(-c);D.push(a*v[j-1]+(1+b)*v[j]+c*v[j+1])}
  const top=200-K*Math.exp(-r*n*dt);D[M-2]-=C[M-2]*top;for(let i=1;i<M-1;i++){const m=A[i]/B[i-1];B[i]-=m*C[i-1];D[i]-=m*D[i-1]}
  const u=Array(M+1).fill(0);u[M]=top;for(let i=M-2;i>=0;i--)u[i+1]=(D[i]-(i<M-2?C[i]*u[i+2]:0))/B[i];v=u;all.push(v)}return all})();
demo('pde',(x,w,h,q)=>{const L=cn[Math.round((1-q)*60)],P=v=>v.slice(25,76).map((y,i)=>[i/50*w,h-26-y/62*(h-34)]);
 path(x,P(cn[0]),YE,1.6,[3,5]);path(x,P(L),INK,2.4);x.fillStyle='#566c9c';x.font='14px Jost';x.fillText('Stock price',0,h-5);x.textAlign='right';x.fillText(q<1?Math.ceil((1-q)*12)+' months left':'Expiry',w,h-5);x.textAlign='left'},'Rewind',2200);
// survey answers become codes in a table, then a growth curve model; made-up answers, the same twenty all the way through
{const c=$('c-noll'),x=c.getContext('2d'),b=$('b-noll'),V=[1,3,2,4,4,5,4,4,2,3,2,2,3,3,5,3,1,2,2,1],say=['Code the answers','Fit a growth curve','Hand out new surveys'];let q=0,st=0,stop;
 // each person's own line, pulled part of the way toward the group line as a mixed model does
 const fit1=v=>{const m=v.reduce((a,u)=>a+u,0)/5;return[m,v.reduce((a,u,i)=>a+(i-2)*(u-m),0)/10]},own=[0,1,2,3].map(p=>fit1(V.slice(p*5,p*5+5))),grp=[0,1].map(k=>own.reduce((a,o)=>a+o[k],0)/4),pull=own.map(o=>o.map((v,k)=>grp[k]+(v-grp[k])*.65)),PC=['#6fa8f5','#8f9df2','#2f6fce','#5cb8e6'];
 const paint=()=>{const[w,h]=fit(c,x),W=Math.min(w,300),L=(w-W)/2,a=Math.min(1,q),z=Math.max(0,q-1),sw=W/4-10;x.lineJoin=x.lineCap='round';x.textAlign='center';x.textBaseline='middle';
  const tilt=[-.05,.03,-.025,.05],sheet=(s,f)=>{x.save();x.translate(L+(s+.5)*W/4,h/2);x.rotate(tilt[s]);f();x.restore()};
  if(a<1){x.globalAlpha=1-ease(a);for(let s=0;s<4;s++)sheet(s,()=>{box(x,-sw/2,-60,sw,120,5,'#fff');x.strokeStyle='#a9c8f6';x.lineWidth=1.2;x.beginPath();x.roundRect(-sw/2,-60,sw,120,5);x.stroke();path(x,[[-sw/2+8,-49],[sw/2-18,-49]],INK,2.2);
   for(let r=0;r<5;r++){const y=-35+r*20;path(x,[[-sw/2+8,y],[sw/2-10-(r*7%12),y]],'#cfe1fb',2);for(let o=0;o<5;o++){x.strokeStyle='#8db4ee';x.lineWidth=1;x.beginPath();x.arc((o-2)*(sw-16)/4.6,y+9,3.1,0,7);x.stroke()}}});x.globalAlpha=1}
  const cw=W/5,ch=26,top=(h-ch*5)/2+ch,tb=Math.max(0,a*2-1)*(1-ease(Math.min(1,z*2)));
  if(tb>0){x.globalAlpha=tb;box(x,L,top-ch,W,ch,0,'#e3eefd');for(let r=0;r<=5;r++)path(x,[[L,top+(r-1)*ch],[L+W,top+(r-1)*ch]],'#a9c8f6',1);for(let k=0;k<=5;k++)path(x,[[L+k*cw,top-ch],[L+k*cw,top+4*ch]],'#a9c8f6',1);x.fillStyle='#566c9c';x.font='13px Jost';for(let k=0;k<5;k++)x.fillText('Year '+(k+1),L+(k+.5)*cw,top-ch/2+1);x.globalAlpha=1}
  const base=h-22,vy=v=>base-6-(v-1)*(base-20)/4,vx=k=>L+(k+.5)*cw,at=(o,k)=>o[0]+o[1]*(k-2);
  if(z>.3){x.globalAlpha=Math.min(1,(z-.3)*3);path(x,[[L,base+3],[L+W,base+3]],INK,1.5);x.fillStyle='#566c9c';x.font='13px Jost';for(let k=0;k<5;k++)x.fillText('Year '+(k+1),vx(k),base+14);x.globalAlpha=1}
  // answers joined up, then bent into each person's fitted line, then the group
  const dr=Math.max(0,Math.min(1,(z-.34)/.22)),bend=ease(Math.max(0,Math.min(1,(z-.58)/.2))),gr=ease(Math.max(0,Math.min(1,(z-.78)/.22)));
  if(gr>0){x.globalAlpha=.5*gr;x.fillStyle='#ffe9a8';x.beginPath();for(let k=0;k<=20;k++)x.lineTo(vx(k/5),vy(at(grp,k/5)+.28+.09*(k/5-2)**2));for(let k=20;k>=0;k--)x.lineTo(vx(k/5),vy(at(grp,k/5)-.28-.09*(k/5-2)**2));x.fill();x.globalAlpha=1}
  if(dr>0)for(let p=0;p<4;p++){const pts=[];for(let k=0;k<=4*dr+1e-6;k+=.125){const f=Math.min(3,Math.floor(k)),u=k-f,raw=V[p*5+f]*(1-u)+V[p*5+f+1]*u;pts.push([vx(k),vy(lerp(raw,at(pull[p],k),bend))])}if(pts.length>1)path(x,pts,PC[p],2)}
  V.forEach((v,i)=>{const s=Math.floor(i/5),r=i%5,d=(i*7%20)/20,ea=ease(Math.max(0,Math.min(1,a*1.7-d*.7))),ez=ease(Math.max(0,Math.min(1,z*3.4-r*.22-s*.05))),t=tilt[s],ox=(v-3)*(sw-16)/4.6,oy=-26+r*20;
   const p0=[L+(s+.5)*W/4+ox*Math.cos(t)-oy*Math.sin(t),h/2+ox*Math.sin(t)+oy*Math.cos(t)],p1=[L+(r+.5)*cw,top+(s+.5)*ch],p2=[vx(r)+(s-1.5)*2.4,vy(v)];
   const X=lerp(lerp(p0[0],p1[0],ea),p2[0],ez),Y=lerp(lerp(p0[1],p1[1],ea),p2[1],ez)-Math.sin(ea*Math.PI)*16*(1-ez),k=ea*(1-ez),ww=lerp(lerp(6.4,20,ea),7.5,ez),hh=lerp(lerp(6.4,18,ea),7.5,ez);
   x.globalAlpha=1-.45*bend;box(x,X-ww/2,Y-hh/2,ww,hh,lerp(3.2,4,Math.min(1,ea)),ez>.5?PC[s]:'#ffd34d');x.globalAlpha=1;
   if(k>.4){x.globalAlpha=(k-.4)/.6;x.fillStyle=INK;x.font='500 14px Jost';x.fillText(v,X,Y+1);x.globalAlpha=1}});
  if(gr>0){const pts=[];for(let k=0;k<=4*gr;k+=.1)pts.push([vx(k),vy(at(grp,k))]);if(pts.length>1)path(x,pts,YE,4)}
  x.textAlign='left';x.textBaseline='alphabetic'};
 c.onclick=b.onclick=()=>{stop&&stop();const from=st===2?2:q;st=(st+1)%3;b.dataset.on=st||'';b.textContent=say[st];stop=run([700,1700,3400][st],k=>{q=lerp(from,st,k);paint()})};
 addEventListener('resize',paint);paint()}
// dose profile with forward and back scattering, then an iterative dose correction
const pec=(()=>{const n=240,on=i=>+((i>30&&i<104)||(i>116&&i<126)||(i>190&&i<200)),g=(d,s)=>Math.exp(-d*d/s/s)/s,E=d=>d.map((_,i)=>{let a=0;for(let j=0;j<n;j++)if(d[j])a+=d[j]*(g(i-j,2.2)+.7*g(i-j,34))/1.7725/1.7;return a});
 const u=Array.from({length:n},(_,i)=>on(i));let d=[...u];for(let k=0;k<40;k++){const e=E(d);d=d.map((v,i)=>v?v*Math.pow(.8/e[i],.7):0)}return{u,a:E(u),b:E(d)}})();
demo('urpec',(x,w,h,q)=>{const e=ease(q),P=f=>pec.u.map((_,i)=>[i/239*w,h-6-f(i)*(h-22)]);const p=P(i=>lerp(pec.a[i],pec.b[i],e));
 x.fillStyle='rgba(111,168,245,.25)';x.beginPath();x.moveTo(0,h-6);p.forEach(a=>x.lineTo(...a));x.lineTo(w,h-6);x.fill();path(x,P(i=>pec.u[i]*.8),YE,1.8,[3,5]);path(x,p,INK,2.2)},'Undo');
const act=Array.from({length:21},()=>.25+rnd()*.75);
demo('credit',(x,w,h,q)=>{const e=ease(q),R=Math.min(h-22,w*.42);act.forEach((a,i)=>{const t=Math.PI*(1-i/20),X=(i+.5)/21*w,l=a*(h-26),k=i<15;
 const x0=lerp(X,w/2+Math.cos(t)*R*.68,e),y0=lerp(h-8,h-10-Math.sin(t)*R*.68,e),x1=lerp(X,w/2+Math.cos(t)*R,e),y1=lerp(h-8-l,h-10-Math.sin(t)*R,e);path(x,[[x0,y0],[x1,y1]],k&&e>.5?YE:e>.5?PA:BL,lerp(6,8,e))});
 if(e>.5){x.globalAlpha=(e-.5)*2;const t=Math.PI*(1-lerp(0,14/20,(e-.5)*2));path(x,[[w/2,h-10],[w/2+Math.cos(t)*R*.55,h-10-Math.sin(t)*R*.55]],INK,3);disc(x,w/2,h-10,6,INK);x.globalAlpha=1}},'Back to activity');
const pins=Array.from({length:14},(_,i)=>[(i%7+.25+rnd()*.5)/7,(Math.floor(i/7)+.35+rnd()*.45)/2,i%3===1]);
demo('recycling',(x,w,h,q)=>{const e=ease(q);[[0,.3,1,.18],[0,.72,1,.86],[.22,0,.3,1],[.58,0,.5,1],[.84,0,.9,1]].forEach(l=>path(x,[[l[0]*w,l[1]*h],[l[2]*w,l[3]*h]],'#dbe8fb',7));
 pins.forEach(([a,b,k])=>{const X=a*w,Y=b*h,r=k?lerp(7,10,e):lerp(7,3,e);x.globalAlpha=k?1:lerp(1,.35,e);x.fillStyle=k&&e>.4?YE:BL;x.beginPath();x.arc(X,Y-r,r,Math.PI*.85,Math.PI*.15);x.lineTo(X,Y+r*.9);x.fill();disc(x,X,Y-r,r*.4,'#fff')});x.globalAlpha=1},'Show every place');
demo('zoom',(x,w,h,q)=>{const e=ease(q),W=w/4,H=h/3;for(let i=11;i>=0;i--){const c=i%4,r=Math.floor(i/4),f=i===5,o=f?1:Math.max(0,e*1.6-((i*7)%12)/20);if(o<=0)continue;x.globalAlpha=Math.min(1,o);
 const bw=f?lerp(w*.62,W-8,e):W-8,bh=f?lerp(h*.86,H-8,e):H-8,X=lerp(f?(w-bw)/2:c*W+4,c*W+4,e),Y=lerp(f?(h-bh)/2:r*H+4,r*H+4,e);box(x,X,Y,bw,bh,8,f?'#ffe08a':i%3?PA:'#b9d3f9');
 const m=X+bw/2,u=bh/10,k=f?INK:'#5b8fdf';disc(x,m,Y+u*4,u*1.9,k);x.save();x.beginPath();x.rect(X,Y,bw,bh);x.clip();disc(x,m,Y+u*10.6,u*4,k);x.restore()}x.globalAlpha=1},'End the class');
// charts that open in place
const flip=(id,box,on)=>{const b=$('b-'+id),off=b.textContent;(id==='nyt'?b:($(box).addEventListener('click',()=>b.click()),b)).onclick=()=>{const o=$(box).classList.toggle('open');b.dataset.on=o?1:'';b.textContent=o?on:off}};
flip('arxiv','w-arxiv','Put them together');flip('nyt','w-nyt','Hide the forecasts');flip('ship','ship','Unload');
// read one month off the politics chart
{const s=$('w-nyt').querySelector('svg'),l=[s.querySelector('polyline:not(.f28):not(.fc)')].map(p=>p.getAttribute('points').split(' ').map(a=>a.split(',').map(Number))),o=$('read'),g=s.querySelector('.guide'),rest=o.textContent;
 const pc=y=>Math.round((380-y)/344*30)+'%',mo=['January','February','March','April','May','June','July','August','September','October','November','December'];
 s.onpointermove=e=>{const r=s.getBoundingClientRect(),i=Math.max(0,Math.min(347,Math.round(((e.clientX-r.left)/r.width*1000-86)/904*347))),X=86+i/347*904,f=[...s.querySelectorAll('.f28')].map(p=>p.getAttribute('points').split(' ').map(a=>+a.split(',')[1])),v=i<l[0].length?l[0][i][1]:(f[0][i-279]+f[1][i-279])/2;g.setAttribute('x1',X);g.setAttribute('x2',X);g.style.opacity=1;o.textContent=mo[i%12]+' '+(2000+Math.floor(i/12))+(i<l[0].length?', ':', forecast ')+pc(v)};
 s.onpointerleave=()=>{g.style.opacity=0;o.textContent=rest}}
$('b-solar').onclick=()=>{const b=$('boat');if(calm||b.getAnimations().some(a=>a.id==='race'))return;const r=b.getBoundingClientRect(),z=innerWidth-r.left+40,a=-r.right-40;
 b.animate([{transform:'none',easing:'cubic-bezier(.6,0,.9,.6)'},{transform:`translateX(${z}px) rotate(-4deg)`,offset:.42},{transform:`translateX(${a}px) rotate(-4deg)`,offset:.421,easing:'cubic-bezier(.1,.4,.3,1)'},{transform:'none'}],{duration:4200,id:'race'})};
// places, linked in the order the work happened
// opens on an embedding space: fields are clusters, projects sit where their fields overlap, arcs are attention
const PLC=[['Santa Barbara','United States, 2022',-119.7,34.4],['Palo Alto','United States, 2023 to 2024',-122.1,37.4],['Rochester','United States, since 2023',-77.6,43.2],['Hong Kong SAR','Since 2024',114.2,22.3],['New Haven','United States, 2024 to 2025, remote',-72.9,41.3],['Singapore','2025',103.8,1.35],['Guangxi and Guangdong','China, since 2026',110.8,23.3]],
 // name, bubble centre x,y, radius, label x,y on a 1016 by 560 plane
 FLD=[['Physics',417,392,132,415,470],['Math',386,168,145,385,82],['Data',183,280,164,196,292],['Software',670,425,182,796,452],['Business',681,213,198,806,112]],
 // name, section, places, fields, x,y, what it involved
 PRJ=[['Signal Recovery','signal',[2],[0,1,2],330,292,'random telegraph signals, binary Markov sources, Gaussian noise, cepstral analysis'],['arXiv and ChatGPT','arxiv',[2],[2],138,186,'text features, K-means, OLS regression, logistic regression'],['New York Times','nyt',[2],[2],88,300,'SARIMAX, Prophet, structural change after June 2015'],['Noll Lab','noll',[2],[2],172,392,'survey coding, SPSS, ASEBA'],['URPEC','urpec',[2],[0,3,4],524,316,'electron-beam lithography, proximity-effect correction'],['Numerical PDEs','pde',[2],[1,4],506,164,'Black-Scholes, Crank-Nicolson, Chebyshev'],['Solar Splash','solar',[2],[3,4],652,362,'telemetry, solar racing boat, team budget'],['Rise of Zoom','zoom',[0],[4],642,220,'platform strategy, online education'],['Recycling map','recycling',[1],[3],672,498,'map search, filters, web prototype'],['CreditPhi','creditphi',[4],[4],684,104,'DeFi, credit scoring, pitch materials'],['Sino Union','trade',[3,6],[3,4],780,334,'building materials, cross-border trade, company website'],['Karl Thomson','',[3,5],[4],794,216,'loan application, private education, due diligence']];
// courses finished so far: name, number and term, fields, x,y, section it led to
const CRS=[['Mechanics','PHYS 121, spring 2025',[0],495,385],['Electricity and Magnetism','PHYS 122, fall 2026',[0],430,418],['Quantum Computing','CSC 272, spring 2026',[0,1],388,290],['Complex Analysis','MATH 282, spring 2026',[1],385,118],['Stochastic Processes','MATH 202, spring 2026',[1],442,176],['Linear Algebra','MATH 235W, fall 2025',[1],478,222],['Differential Equations','MATH 165, spring 2025',[1],335,248],['Probability','MATH 201, summer 2025',[1,2],290,178],['Data Mining','CSC 240, fall 2026',[2],150,190,13],['Time Series and Forecasting','DSCC 275, fall 2026',[2],150,370,14],['Tools for Data Science','DSCC 201, fall 2026',[2],100,246],['Data Structures and Algorithms','CSC 172, fall 2025',[3],690,492],
 // spring 2027, still tentative
 ['Waves and Modern Physics','PHYS 123',[0],372,360,0,1,362,430],['Biomedical Ultrasound','PHYS 252',[0],440,496,0,1,529,400],['Artificial Intelligence','CSC 242',[3],592,440,0,1],['Epidemiology','PHLT 103',[2],204,142,0,1]];
const FC=['#5b9bf0','#8f9df2','#3f7fe0','#6cc0ee','#f5b800'];
{const c=$('world'),x=c.getContext('2d'),row=$('pins'),info=$('where'),go=$('b-world'),nb=$('b-net');let shape,wide,sel=null,route=0,q=1,stop,m=1,mo=true,ms,att=-1,as,seen=true,clock=0,P=[],Q=[],pos=[],ly=0,lv=0,ls;const lb=[$('l-work'),$('l-course')];
 const OFF=[[0,17,.5, 4,15,.4],[-12,-7,1, 2,-14,.55],[-4,-20,.55, 0,-15,.3],[13,2,0, 28,16,1],[13,4,0, 8,5,0],[0,20,.5, -8,4,1],[-12,-6,1, 2,-14,.6]];
 // attention weight: how alike two projects are, from the fields they share
 const W=PRJ.map((a,i)=>PRJ.map((d,k)=>i===k?0:a[3].filter(f=>d[3].includes(f)).length/Math.sqrt(a[3].length*d[3].length)));
 let sd=5;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},gs=()=>Math.sqrt(-2*Math.log(rr()+1e-9))*Math.cos(6.2832*rr());
 const cloud=[];PRJ.forEach((p,i)=>{for(let k=0;k<17;k++)cloud.push([p[4]+gs()*30,p[5]+gs()*27,p[3][k%p[3].length],.9+rr()*1.9,rr()*6.28,i])});FLD.forEach((f,i)=>{for(let k=0;k<30;k++){const a=rr()*6.28,r=Math.sqrt(rr())*f[3]*.93;cloud.push([f[1]+Math.cos(a)*r,f[2]+Math.sin(a)*r,i,.7+rr()*1.5,rr()*6.28,-1])}});
 const mk=(t,cls,key)=>{const b=document.createElement('button');b.type='button';b.className='pin '+cls;b.textContent=t;b.onclick=()=>{stop&&stop();route=0;q=1;pick(sel&&sel[0]===key[0]&&sel[1]===key[1]?null:key)};row.append(b);return b};
 const bp=PLC.map((p,i)=>mk(p[0],'place',['place',i])),bf=FLD.map((f,i)=>mk(f[0],'field',['field',i])),bj=PRJ.map((p,i)=>mk(p[0],'proj',['proj',i])),bc=CRS.map((p,i)=>mk(p[0],p[6]?'course next':'course',['crs',i])),all=[...bp,...bf,...bj,...bc];
 const is=(k,i)=>sel&&sel[0]===k&&sel[1]===i,list=()=>!sel?[]:PRJ.map((p,i)=>i).filter(i=>sel[0]==='place'?PRJ[i][2].includes(sel[1]):sel[0]==='field'?PRJ[i][3].includes(sel[1]):sel[0]==='crs'?PRJ[i][3].some(f=>CRS[sel[1]][2].includes(f)):i===sel[1]),cl=()=>!sel?[]:CRS.map((p,i)=>i).filter(i=>sel[0]==='crs'?i===sel[1]:sel[0]==='field'&&CRS[i][2].includes(sel[1]));
 const show=()=>{all.forEach(b=>b.setAttribute('aria-pressed',false));if(sel)({place:bp,field:bf,proj:bj,crs:bc})[sel[0]][sel[1]].setAttribute('aria-pressed',true);info.replaceChildren();const add=(t,s,k)=>{const e=document.createElement(t);e.textContent=s;if(k)e.className=k;info.append(e);return e};
  if(!sel)return void add('span',!mo?'Choose a place':ly?'Choose a course or a field':'Choose a project or a field');
  if(sel[0]==='proj'){const p=PRJ[sel[1]];add('b',p[0]);add('span',p[2].map(i=>PLC[i][0]).join(', '),'soft');add('span',p[6]);if(p[1])add('a','Read more').href='#'+p[1];return}
  if(sel[0]==='crs'){const p=CRS[sel[1]];add('b',p[0]);add('span',p[1]+(p[6]?', spring 2027, tentative':''),'soft');add('span',p[2].map(f=>FLD[f][0]).join(', '));if(p[5]){const r=PRJ[p[5]-12],a=add('a',r[0]);a.href='#'+r[1]}return}
  if(ly&&sel[0]==='field'){add('b',FLD[sel[1]][0]);return void add('span',cl().map(i=>CRS[i][0]).join(', ')||'No courses here yet')}
  const d=sel[0]==='place'?PLC[sel[1]]:FLD[sel[1]];add('b',d[0]);if(sel[0]==='place')add('span',d[1],'soft');const s=add('span','');
  list().forEach((i,k)=>{if(k)s.append(', ');if(PRJ[i][1]){const a=document.createElement('a');a.href='#'+PRJ[i][1];a.className='quiet';a.textContent=PRJ[i][0];s.append(a)}else s.append(PRJ[i][0])})};
 const paint=()=>{const[w,h]=fit(c,x),n=w<600;x.lineJoin=x.lineCap='round';const X=l=>n?(l+150)/297*w:(l+170)/360*w,Y=l=>n?(76-l)/118*215:(80-l)/137*460,e=ease(m);
  // the plane lies on its side on a phone
  const S=n?w/580:Math.min(w/1016,(h-8)/612),N=(a,b)=>n?[(b+6)*S,a*S*1.24+4]:[(w-903*S)/2+a*S,b*S],RS=n?S*1.1:S;
  if(e<1){x.globalAlpha=1-e;if(wide!==w){wide=w;shape=new Path2D;land.forEach(r=>{for(let i=0;i<r.length;i+=2){const a=X(r[i]/10),b=Y(r[i+1]/10);i?shape.lineTo(a,b):shape.moveTo(a,b)}shape.closePath()})}x.fillStyle='rgba(255,255,255,.72)';x.fill(shape,'evenodd');x.strokeStyle='#a9c8f6';x.lineWidth=n?.6:1;x.stroke(shape);x.globalAlpha=1}
  const geo=PLC.map(p=>[X(p[2]),Y(p[3])]),on=list();pos=geo;
  P=PRJ.map(p=>{const g=geo[p[2][0]],t=N(p[4],p[5]);return[lerp(g[0],t[0],e),lerp(g[1],t[1],e)]});
  Q=CRS.map(p=>n&&p[7]?N(p[7],p[8]):N(p[3],p[4]));const act=f=>!sel||is('field',f)||sel[0]==='proj'&&PRJ[sel[1]][3].includes(f)||sel[0]==='crs'&&CRS[sel[1]][2].includes(f),con=cl();
  if(e>0){
   FLD.forEach((f,i)=>{const[a,b]=N(f[1],f[2]),r=f[3]*RS*(.35+.65*e)*(1+.012*Math.sin(clock*.7+i*1.7)),hot=act(i),g=x.createRadialGradient(a-r*.35,b-r*.4,r*.05,a,b,r);
    g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(.62,i===4?'rgba(255,249,228,.62)':'rgba(255,255,255,.2)');g.addColorStop(1,i===4?'rgba(255,240,192,.78)':'rgba(255,255,255,.36)');x.globalAlpha=e*(hot?1:.4);x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=1.3;x.stroke()});
   cloud.forEach(([a,b,f,r,p,i])=>{const[u,v]=N(a+Math.cos(clock*.5+p)*3,b+Math.sin(clock*.6+p)*3);x.globalAlpha=e*(sel?(on.includes(i)?.95:.18):.62);disc(x,u,v,r*(n?.8:1),FC[f])});
   const arc=(i,k,col,l,t=1)=>{const[a,b]=P[i],[u,v]=P[k],dx=u-a,dy=v-b,mx=(a+u)/2+dy*.2,my=(b+v)/2-dx*.2,r=[];for(let s=0;s<=24;s++){const z=s/24*t;r.push([(1-z)**2*a+2*z*(1-z)*mx+z*z*u,(1-z)**2*b+2*z*(1-z)*my+z*z*v])}path(x,r,col,l);return r[24]};
   const query=att>=0?Math.min(11,Math.floor(att)):-1;
   for(let i=0;i<12;i++)for(let k=i+1;k<12;k++)if(W[i][k]){const hit=sel&&!ly&&(sel[0]==='proj'?i===sel[1]||k===sel[1]:on.includes(i)&&on.includes(k));x.globalAlpha=e*(1-.75*lv)*(hit?.95:sel||query>=0?.1:.12+W[i][k]*.26);arc(i,k,hit?YE:'#2f6fce',hit?.8+W[i][k]*2.6:.6+W[i][k]*1.1)}
   // one query at a time looks at every project it shares something with
   if(query>=0&&!sel){const t=att-Math.floor(att),fade=t>.75?(1-t)*4:1;PRJ.forEach((p,k)=>{const v=W[query][k];if(!v)return;x.globalAlpha=e*fade;const z=ease(Math.min(1,t*2.2)),end=arc(query,k,YE,.8+v*2.8,z);disc(x,...end,2+v*2.6,YE)})}
   PRJ.forEach((p,i)=>{const s=is('proj',i)||query===i&&!sel,near=sel&&sel[0]==='proj'&&W[sel[1]][i],lit=!sel||on.includes(i)||near;x.globalAlpha=e*(lit?1:.35)*(1-.6*lv);const r=((n?4.6:6.6)+(s?3:0))*(1-.35*lv);disc(x,...P[i],r+2,'#fff');disc(x,...P[i],r,s||sel&&on.includes(i)?YE:INK)});
   // courses are open diamonds, joined to the projects in the same field when one is chosen
   if(sel&&sel[0]==='crs')on.forEach(k=>{const[a,b]=Q[sel[1]],[u,v]=P[k];x.globalAlpha=e*.8;path(x,[[a,b],[u,v]],YE,1.5)});
   Q.forEach(([a,b],i)=>{const s=is('crs',i),r=lerp(n?3:4,n?5.5:7.5,lv)+(s?2.5:0),lit=!sel||con.includes(i)||sel[0]==='proj'&&PRJ[sel[1]][3].some(f=>CRS[i][2].includes(f));x.globalAlpha=e*lerp(.55,1,lv)*(lit?1:.35);x.beginPath();x.moveTo(a,b-r);x.lineTo(a+r,b);x.lineTo(a,b+r);x.lineTo(a-r,b);x.closePath();x.fillStyle=s||sel&&con.includes(i)?YE:CRS[i][6]?'rgba(255,255,255,.35)':'#fff';x.fill();x.strokeStyle=INK;x.lineWidth=lerp(1,1.8,lv);if(CRS[i][6])x.setLineDash([2.4,2.6]);x.stroke();x.setLineDash([])});x.globalAlpha=1}
  if(route&&e<1){x.globalAlpha=1-e;const at=q*6;for(let i=0;i<6;i++){const k=Math.max(0,Math.min(1,at-i));if(!k)continue;const[a,b]=geo[i],[u,v]=geo[i+1],d=Math.hypot(u-a,v-b),mx=(a+u)/2,my=(b+v)/2-d*.13-(n?5:12),o=[];for(let t=0;t<=40;t++){const s=t/40*ease(k);o.push([(1-s)*(1-s)*a+2*s*(1-s)*mx+s*s*u,(1-s)*(1-s)*b+2*s*(1-s)*my+s*s*v])}path(x,o,YE,2.2);if(k<1)disc(x,...o[40],n?4:6,YE)}x.globalAlpha=1}
  if(e<1){x.globalAlpha=1-e;geo.forEach(([a,b],i)=>{const s=is('place',i),r=n?2.8:4.2;disc(x,a,b,s?r+5:r+1.8,'#fff');disc(x,a,b,s?r+2.6:r,s?YE:INK)});x.globalAlpha=1}
  const put=(b,l,t,al)=>{b.style.left=Math.max(n?2:-4,Math.min(w-b.offsetWidth-(n?2:-4),l))+'px';b.style.top=t+'px';b.style.opacity=al;b.style.visibility=al>.03?'visible':'hidden'};
  bp.forEach((b,i)=>{const o=OFF[i].slice(n?3:0);put(b,geo[i][0]+o[0]-b.offsetWidth*o[2],geo[i][1]+o[1],1-e)});
  bf.forEach((b,i)=>{const t=n&&i===4?N(852,150):n&&i===1?N(300,92):N(FLD[i][4],FLD[i][5]);put(b,t[0]-b.offsetWidth/2,t[1],e*(act(i)?1:.4))});
  bc.forEach((b,i)=>put(b,Q[i][0]-b.offsetWidth/2,Q[i][1]+(n?15:20),e*lv*(!sel||con.includes(i)?1:.4)));
  bj.forEach((b,i)=>put(b,P[i][0]-b.offsetWidth/2,P[i][1]+(n?15:20),e*(1-lv)*(!sel||on.includes(i)||sel[0]==='proj'&&W[sel[1]][i]?1:.4)))};
 const layer=k=>{ly=k;lb.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));$('l-next').classList.toggle('on',!!k);ls&&ls();const a=lv;ls=run(500,z=>{lv=lerp(a,k,z);paint()})};lb.forEach((b,i)=>b.onclick=()=>{quiet();sel=null;layer(i);show()});
 const attend=()=>{as&&as();if(ly)layer(0);if(calm)return;sel=null;show();as=run(10500,k=>{att=k*12},()=>{att=-1;paint()})},quiet=()=>{as&&as();att=-1};
 const pick=k=>{quiet();sel=k;show();paint()};
 const warp=()=>{mo=!mo;$('layers').style.visibility=mo?'visible':'hidden';nb.textContent=mo?'See where it happened':'Back to the work';go.textContent=mo?'Run attention':'Follow the route';quiet();stop&&stop();route=0;q=1;sel=null;show();if(mo)c.classList.add('tall');ms&&ms();const a=m,z=mo?1:0;ms=run(1400,k=>{m=lerp(a,z,k);paint()},()=>{if(!mo){c.classList.remove('tall');paint()}})};nb.onclick=warp;
 go.onclick=()=>{if(mo)return attend();stop&&stop();route=1;sel=['place',0];show();stop=run(9000,k=>{q=k;const i=Math.min(6,Math.floor(k*6+.02));if(i!==sel[1]){sel=['place',i];show()}paint()})};
 c.onclick=e=>{const r=c.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top;let b=null,d=26;(mo?P:pos).forEach(([a,f],i)=>{const k=Math.hypot(u-a,v-f);if(k<d){d=k;b=[mo?'proj':'place',i]}});if(mo&&ly)b=null,d=26;if(mo)Q.forEach(([a,f],i)=>{const k=Math.hypot(u-a,v-f);if(k<Math.min(d,ly?26:12)){d=k;b=['crs',i]}});if(b&&b[0]==='crs'&&!ly)layer(1);if(b||sel&&!route)pick(b)};
 new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(c);
 if(!calm){let last=0;(function tick(t){if(seen&&mo&&!document.hidden&&t-last>32){clock=t/1000;last=t;paint()}requestAnimationFrame(tick)})(0)}
 addEventListener('resize',paint);show();paint();document.fonts.ready.then(()=>{dispatchEvent(new Event('resize'));setTimeout(()=>mo&&!sel&&att<0&&attend(),900)})}

demo('latte',(x,w,h,q)=>{const e=ease(q),m=w/2,T=14,B=h-12,l=y=>m-lerp(34,26,(y-T)/(B-T)),r=y=>2*m-l(y),top=34;
 const g=x.createLinearGradient(0,top,0,B);g.addColorStop(0,'#c79f75');g.addColorStop(lerp(.3,.02,e),'#d3b08a');g.addColorStop(lerp(.42,1,e),e<1?'#fbfaf6':'#e0c5a4');if(e<1)g.addColorStop(1,e<.05?'#fff':'#f4eadc');
 x.fillStyle=g;x.beginPath();x.moveTo(l(top),top);x.lineTo(r(top),top);x.lineTo(r(B),B);x.lineTo(l(B),B);x.fill();
 [[-13,44,.2],[9,40,-.25],[-3,66,.5]].forEach(([a,b,t],i)=>{x.save();x.translate(m+a,b+Math.sin(q*9+i)*3*(1-Math.abs(2*q-1)));x.rotate(t+q*.5);x.globalAlpha=.8;box(x,-9,-9,18,18,4,'#eef5ff');x.globalAlpha=1;x.strokeStyle='#a9c8f6';x.lineWidth=1;x.strokeRect(-7,-7,14,14);x.restore()});
 path(x,[[l(T),T],[l(B),B],[r(B),B],[r(T),T]],INK,1.8);const k=Math.sin(q*Math.PI*4)*7*(1-q);path(x,[[m+4+k*.3,B-12],[m+22+k,2]],YE,3)},'Iced latte with skim milk',1800);
demo('golf',(x,w,h,q)=>{const g=h-16,H=w*.84;path(x,[[0,g],[w,g]],INK,1.8);path(x,[[H,g],[H,22]],INK,1.8);x.fillStyle=YE;x.beginPath();x.moveTo(H,22);x.lineTo(H-28,31);x.lineTo(H,40);x.fill();path(x,[[H-7,g+1],[H+7,g+1]],'#fff',4);
 const a=w*.08,land=w*.6;let X,Y;if(q<.62){const t=q/.62;X=lerp(a,land,t);Y=g-5-4*t*(1-t)*(h-42)}else if(q<.78){const t=(q-.62)/.16;X=lerp(land,w*.7,t);Y=g-5-4*t*(1-t)*16}else{const t=ease((q-.78)/.22);X=lerp(w*.7,H,t);Y=g-5+(t>.97?7:0)}
 const p=[];for(let t=0;t<=Math.min(1,q/.62);t+=.04)p.push([lerp(a,land,t),g-5-4*t*(1-t)*(h-42)]);if(p.length>1)path(x,p,'#a9c8f6',1.4,[2,6]);if(q<1){disc(x,X,Y,5.5,'#fff');x.strokeStyle=INK;x.lineWidth=1.6;x.beginPath();x.arc(X,Y,5.5,0,7);x.stroke()}},'Golf',2400);
demo('bad',(x,w,h,q)=>{const g=h-16,m=w/2;path(x,[[0,g],[w,g]],INK,1.8);path(x,[[m,g],[m,g-54]],INK,1.8);for(let i=0;i<4;i++)path(x,[[m-5,g-52+i*7],[m+5,g-52+i*7]],'#8db4ee',1.2);
 const at=t=>[lerp(w*.1,w*.9,t),g-30-4*t*(1-t)*(h-58)],p=[];for(let t=0;t<=q;t+=.03)p.push(at(t));if(p.length>1)path(x,p,'#a9c8f6',1.4,[2,6]);
 const[a,b]=at(q),[c,d]=at(Math.min(1.02,q+.02)),v=q>.99?1:Math.atan2(d-b,c-a);x.save();x.translate(a,b);x.rotate(v);x.fillStyle='#fff';x.beginPath();x.moveTo(0,-3);x.lineTo(-17,-9);x.lineTo(-17,9);x.lineTo(0,3);x.fill();path(x,[[0,-3],[-17,-9],[-17,9],[0,3]],INK,1.5);path(x,[[-1,0],[-17,0]],INK,1);disc(x,2,0,4.5,YE);x.restore()},'Badminton',1900);
demo('ballet',(x,w,h,q)=>{const g=h-12,o=ease(Math.min(1,q/.3)),t=Math.min(1,Math.max(0,(q-.22)/.78)),T=ease(t),s=Math.cos(T*Math.PI*6),lift=Math.sin(t*Math.PI)*5,D=w/2-36,B=w/2+36;
 path(x,[[0,g],[w,g]],INK,1.8);
 // dancer on one pointe, turning three times
 x.save();x.translate(D,g-lift);const P=(a,c,l)=>path(x,a.map(([u,v])=>[u*s,v]),c,l),arc=(p,c,l,f=1)=>{const r=[];for(let k=0;k<=14;k++){const e=k/14;r.push([((1-e)**2*p[0]+2*e*(1-e)*p[2]+e*e*p[4])*f,(1-e)**2*p[1]+2*e*(1-e)*p[3]+e*e*p[5]])}path(x,r,c,l)};
 P([[0,0],[0,-20],[0,-46]],INK,2.4);arc([0,-46,24,-38,2,-22],INK,2.4,s);
 x.fillStyle='#ffe08a';x.strokeStyle=YE;x.lineWidth=1.4;x.beginPath();x.ellipse(0,-49,25,6.2,0,0,7);x.fill();x.stroke();
 P([[0,-49],[0,-76]],INK,4);arc([0,-75,-24,-88,-4,-111],INK,2,s);arc([0,-75,24,-88,4,-111],INK,2,s);disc(x,0,-86,6,INK);disc(x,-3*s,-93,2.8,INK);x.restore();
 // the bear dances too: small steps, one full turn, then a curtsy
 const beat=Math.sin(t*Math.PI*10)*(t<1?1:0),bow=ease(Math.max(0,(t-.86)/.14)),tr=ease(Math.min(1,Math.max(0,(t-.36)/.34)))*Math.PI*2,cs=Math.cos(tr),sx=Math.sign(cs||1)*Math.max(.12,Math.abs(cs)),front=cs>0,fur='#d9b78f';
 const el=(a,b,c,d,f,r=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,c,d,r,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=1.6;x.stroke()},limb=(p,l)=>{const r=[];for(let k=0;k<=12;k++){const e=k/12;r.push([(1-e)**2*p[0]+2*e*(1-e)*p[2]+e*e*p[4],(1-e)**2*p[1]+2*e*(1-e)*p[3]+e*e*p[5]])}path(x,r,INK,l+3.2);path(x,r,fur,l)};
 x.save();x.translate(B,g-Math.abs(beat)*4-Math.sin(tr/2)*7);x.rotate(beat*.06);x.scale(sx,1);
 [-1,1].forEach(k=>{const up=Math.max(0,beat*k)*9,X=k*lerp(7,10,bow);limb([k*7,-22,X,-14-up/2,X,-7-up],7);el(X,-3-up,4.6,4.4,'#ffd45c');path(x,[[X-4,-9-up],[X+4,-12-up]],YE,1.6)});
 [-1,1].forEach(k=>limb([k*13,-57,k*lerp(38,27,bow),lerp(-72,-58,bow),k*lerp(17,38,bow),lerp(-101,-49,bow)],8));
 el(0,-43,17,20,fur);if(front){x.fillStyle='#f3e4d0';x.beginPath();x.ellipse(0,-47,9,11,0,0,7);x.fill()}
 // tutu
 const tu=[];for(let k=0;k<=36;k++){const f=k/36*Math.PI*2;tu.push([Math.cos(f)*(31+Math.cos(k*Math.PI)*1.6),-31+Math.sin(f)*(8+Math.cos(k*Math.PI)*1.2)])}x.fillStyle='#dceafd';x.beginPath();tu.forEach((p,k)=>k?x.lineTo(...p):x.moveTo(...p));x.fill();path(x,tu,BL,1.6);path(x,[[-15,-37],[0,-34.5],[15,-37]],YE,3);
 x.translate(0,-60);x.rotate(bow*.24);x.translate(0,bow*4);el(-11,-23,5,5,fur);el(11,-23,5,5,fur);el(0,-13,16,14,fur);
 if(front){x.fillStyle='#f3e4d0';x.beginPath();x.ellipse(0,-7.5,7,5.2,0,0,7);x.fill();disc(x,0,-10.4,2.2,INK);disc(x,-6,-15.5,1.6,INK);disc(x,6,-15.5,1.6,INK);path(x,[[-2.8,-6.4],[0,-5],[2.8,-6.4]],INK,1.3)}
 // small bow by one ear
 x.fillStyle=YE;x.beginPath();x.moveTo(8,-27);x.lineTo(1,-31);x.lineTo(1,-23.5);x.closePath();x.moveTo(8,-27);x.lineTo(15,-31);x.lineTo(15,-23.5);x.closePath();x.fill();disc(x,8,-27,1.9,INK);x.restore();
 const c=lerp(w*.17,w*.05,o);[0,1].forEach(k=>{for(let i=0;i<4;i++){const f=c/4;x.fillStyle=i%2?'#a9c8f6':'#cfe1fb';x.fillRect(k?w-(i+1)*f:i*f,6,f+.6,g-7)}});path(x,[[0,6],[w,6]],INK,1.8)},'Ballet',4200);
// pictures play by themselves when they come into view, and get ready again once out of sight
{const watch=(el,ids,need,wait=0)=>{let tm,seen=0;new IntersectionObserver(([e])=>{
  if(e.intersectionRatio>=need&&!seen){seen=1;ids.forEach((id,i)=>{tm=setTimeout(()=>seen&&!$(id).dataset.on&&$(id).click(),calm?0:wait+i*2600)})}
  else if(!e.isIntersecting&&seen){seen=0;clearTimeout(tm);ids.forEach(id=>{for(let k=0;k<2&&$(id).dataset.on;k++)$(id).click()})}},{threshold:[0,need]}).observe(el)};
 watch($('plot'),['btn'],.75,500);watch($('w-arxiv'),['b-arxiv'],.5,350);watch($('w-nyt'),['b-nyt'],.5,350);
 watch($('c-noll'),['b-noll'],.9,250);
 ['pde','urpec','credit','recycling','zoom'].forEach((k,i)=>watch($('c-'+k),['b-'+k],.9,250+i%3*200));
 ['latte','ballet','golf','bad'].forEach((k,i)=>watch($('c-'+k),['b-'+k],.9,250+i*250));
 watch(document.querySelector('.sea'),['b-ship','b-solar'],.6,300);
 // the survey goes on to its statistics after a pause
 const n=$('b-noll');new MutationObserver(()=>{if(n.dataset.on==='1')setTimeout(()=>n.dataset.on==='1'&&n.click(),calm?0:3000)}).observe(n,{attributes:true,attributeFilter:['data-on']})}
