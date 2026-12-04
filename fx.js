/* JB NOVA · Núcleo holográfico: fondo 3D de la cabecera + intro de entrada */
(function(){
'use strict';
var CH='01{}<>/;=()[]$#%&+*JBNOVA'.split('');
var reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
var mx=0,my=0,tx=0,ty=0;
function pt(e){var p=e.touches?e.touches[0]:e;if(!p)return;tx=p.clientX/innerWidth*2-1;ty=p.clientY/innerHeight*2-1}
addEventListener('mousemove',pt,{passive:true});addEventListener('touchmove',pt,{passive:true});
function clamp(x){return x<0?0:x>1?1:x}

/* puntos de la esfera (fibonacci) y sus uniones, calculados una sola vez por tamaño */
var cache={};
function pts(n){if(cache[n])return cache[n];var P=[],i,j;
 for(i=0;i<n;i++){var y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963;P.push([Math.cos(a)*r,y,Math.sin(a)*r])}
 var lim=.16*190/n,pairs=[];
 for(i=0;i<n;i++)for(j=i+1;j<n;j++){var A=P[i],B=P[j],d=(A[0]-B[0])*(A[0]-B[0])+(A[1]-B[1])*(A[1]-B[1])+(A[2]-B[2])*(A[2]-B[2]);if(d<lim)pairs.push([i,j,1-d/lim])}
 return cache[n]={P:P,pairs:pairs}}
function rot(p,a,b){var x=p[0]*Math.cos(a)+p[2]*Math.sin(a),z=-p[0]*Math.sin(a)+p[2]*Math.cos(a),y=p[1];
 return[x,y*Math.cos(b)-z*Math.sin(b),y*Math.sin(b)+z*Math.cos(b)]}

/* escena genérica: lluvia de código en capas + esfera de red */
function Scene(cv,cfg){
 var ctx=cv.getContext('2d'),W=0,H=0,cols=[],last=0,t=0,raf=0,on=false,S=pts(cfg.n||150);
 function init(){cols=[];var n=Math.round(W/(cfg.dens||11));
  for(var i=0;i<n;i++){var zr=cfg.zr||[.15,1.15],z=zr[0]+Math.random()*(zr[1]-zr[0]),len=8+Math.random()*18|0,ch=[];
   for(var k=0;k<len;k++)ch.push(CH[Math.random()*CH.length|0]);
   cols.push({x:(Math.random()*2-1)*1.15,z:z,y:Math.random()*H*1.4,len:len,sp:(45+Math.random()*120)*(1.25-z),ch:ch})}}
 this.resize=function(){var D=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);
  cv.width=W*D;cv.height=H*D;ctx.setTransform(D,0,0,D,0,0);init()};
 function rain(dt,k){if(k<=0)return;ctx.globalCompositeOperation='lighter';ctx.textAlign='center';
  for(var c=0;c<cols.length;c++){var o=cols[c],s=1/(.4+o.z),size=7.5*s,sx=W/2+o.x*W*.35*s-mx*s*40;
   o.y+=o.sp*dt;if(o.y-o.len*size*1.1>H){o.y=-10;o.x=(Math.random()*2-1)*1.15}
   if(Math.random()<.03)o.ch[Math.random()*o.len|0]=CH[Math.random()*CH.length|0];
   ctx.font=size+'px ui-monospace,Consolas,monospace';var da=clamp(1.15-o.z*.7)*k;
   for(var i=0;i<o.len;i++){var yy=o.y-i*size*1.1;if(yy<-size||yy>H+size)continue;var a=(1-i/o.len)*da;
    ctx.fillStyle=i===0?'rgba(220,245,255,'+Math.min(1,a*1.3)+')':'rgba(60,150,255,'+a*.8+')';ctx.fillText(o.ch[i],sx,yy)}}
  ctx.globalCompositeOperation='source-over'}
 function sphere(k,L){if(k<=0)return;var R=L.R,cx=L.cx,cy=L.cy,a=t*.22+mx*.9,b=.35+my*.5,DD=R*3.2,P=S.P,q=[],i;
  for(i=0;i<P.length;i++){var r=rot(P[i],a,b),f=DD/(DD+r[2]*R);q.push({x:cx+r[0]*R*f,y:cy+r[1]*R*f,z:r[2],f:f})}
  ctx.globalCompositeOperation='lighter';ctx.lineWidth=1;
  for(i=0;i<S.pairs.length;i++){var pr=S.pairs[i],A=q[pr[0]],B=q[pr[1]],al=(.55-(A.z+B.z)/2*.4)*k*pr[2];
   ctx.strokeStyle='rgba(70,170,255,'+al*.6+')';ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke()}
  for(i=0;i<q.length;i++){var o=q[i];ctx.fillStyle='rgba(150,225,255,'+(.65-o.z*.4)*k+')';ctx.beginPath();ctx.arc(o.x,o.y,1.6*o.f+(o.z<0?.8:0),0,7);ctx.fill()}
  for(var rr=0;rr<3;rr++){ctx.strokeStyle='rgba(95,211,255,'+.35*k+')';ctx.lineWidth=1.2;ctx.beginPath();
   for(var s=0;s<=64;s++){var u=s/64*6.2832,p=[Math.cos(u)*1.28,0,Math.sin(u)*1.28],
    p1=rot([p[0],p[1]*Math.cos(rr*1.05)-p[2]*Math.sin(rr*1.05),p[1]*Math.sin(rr*1.05)+p[2]*Math.cos(rr*1.05)],a*(1+rr*.6)+rr,b),f=DD/(DD+p1[2]*R),
    X=cx+p1[0]*R*f,Y=cy+p1[1]*R*f;if(s)ctx.lineTo(X,Y);else ctx.moveTo(X,Y)}ctx.stroke()}
  var g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.2);g.addColorStop(0,'rgba(47,140,255,'+.26*k+')');g.addColorStop(1,'rgba(47,140,255,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
 this.draw=function(dt){mx+=(tx-mx)*.06;my+=(ty-my)*.06;t+=dt;ctx.clearRect(0,0,W,H);
  if(cfg.bg){var bg=ctx.createRadialGradient(W/2,H*.45,0,W/2,H*.45,Math.max(W,H)*.75);bg.addColorStop(0,'#0b1d4a');bg.addColorStop(1,'#030614');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
  var rp=cfg.ramp(t),L=cfg.layout(W,H);rain(dt,rp.rain);sphere(rp.sphere,L);if(cfg.extra)cfg.extra(t,ctx,W,H,L)};
 this.size=function(){return[W,H]};
 function loop(now){if(!on)return;var dt=Math.min(.05,(now-last)/1000);last=now;self.draw(dt);raf=requestAnimationFrame(loop)}
 var self=this;
 this.start=function(){if(on)return;on=true;last=performance.now();raf=requestAnimationFrame(loop)};
 this.stop=function(){on=false;cancelAnimationFrame(raf)};
 this.still=function(){t=6;this.draw(0)};
}

/* estilos */
var css='#jbCore{position:absolute;z-index:0;pointer-events:none;transform:translate(-50%,-50%);filter:drop-shadow(0 0 20px #2f8cffcc) drop-shadow(0 0 50px #2f8cff77);will-change:transform}#jbBg{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}'+
'#jbIntro{position:fixed;inset:0;z-index:99999;background:#030614;color:#fff;font-family:Inter,system-ui,sans-serif;transition:opacity .9s;cursor:pointer;overflow:hidden;perspective:900px}'+
'#jbIntro canvas{position:absolute;inset:0;width:100%;height:100%}'+
'#jbIntro .jt{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:13px/1.9 ui-monospace,Consolas,monospace;color:#6fe3ff;width:min(88vw,380px);text-shadow:0 0 8px #2fb4ff;transition:opacity .5s;white-space:pre}'+
'#jbIntro .jl{position:absolute;left:0;right:0;top:40%;transform:translateY(-50%);display:flex;justify-content:center;opacity:0;will-change:transform,filter,opacity}'+
'#jbIntro .jl img{width:min(36vw,210px);min-width:120px;filter:drop-shadow(0 0 22px #2f8cffcc) drop-shadow(0 0 60px #2f8cff88)}'+
'#jbIntro .jn{position:absolute;left:0;right:0;top:60%;text-align:center;font:700 clamp(26px,6vw,50px)/1.1 "Space Grotesk",Inter,sans-serif;letter-spacing:.12em;opacity:0;transform:translateY(14px);transition:opacity .9s,transform .9s}'+
'#jbIntro .jn b{color:#2f8cff;text-shadow:0 0 24px #2f8cffaa}'+
'#jbIntro .jn small{display:block;margin-top:6px;font:500 clamp(10px,1.7vw,14px) Inter,sans-serif;letter-spacing:.5em;color:#a9c9ee}'+
'#jbIntro .jn em{display:block;margin-top:18px;font:500 clamp(14px,2.4vw,20px) Inter,sans-serif;letter-spacing:0;font-style:normal;color:#e5f1ff}'+
'#jbIntro .jf{position:absolute;inset:0;background:#cfe8ff;opacity:0;pointer-events:none}'+
'#jbIntro{touch-action:none;overscroll-behavior:none}#jbIntro .js{position:absolute;bottom:9%;left:50%;transform:translateX(-50%);padding:13px 28px;border:1px solid rgba(160,200,255,.6);border-radius:999px;background:rgba(10,30,80,.55);backdrop-filter:blur(8px);font:600 13px Inter,sans-serif;color:#dbe9ff;letter-spacing:.22em;white-space:nowrap;opacity:0;transition:opacity .8s}#jbIntro .js.on{opacity:1;animation:jbPulse 2.2s ease-in-out infinite}@keyframes jbPulse{0%,100%{box-shadow:0 0 0 0 rgba(80,150,255,.55)}60%{box-shadow:0 0 0 16px rgba(80,150,255,0)}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function layoutHero(W,H){if(W<760)return{cx:W/2,cy:H*.19,R:Math.min(W*.46,H*.15)};return{cx:W/2,cy:H*.27,R:Math.min(W*.4,H*.21)}}

/* fondo de la cabecera */
function initHero(){
 var hd=document.querySelector('header');if(!hd)return;
 var cv=document.createElement('canvas');cv.id='jbBg';cv.setAttribute('aria-hidden','true');hd.insertBefore(cv,hd.firstChild);
 var narrow=innerWidth<760;
 var sc=new Scene(cv,{n:narrow?110:150,dens:narrow?15:11,layout:layoutHero,
  ramp:function(t){var e=clamp(t/2.2);return{rain:.4*e,sphere:(narrow?.75:.9)*e}},
  extra:function(){core.style.transform='translate(-50%,-50%) perspective(700px) rotateY('+mx*20+'deg) rotateX('+(-my*14)+'deg)'}});
 var core=document.createElement('img');core.id='jbCore';core.src='logo/icono_JB.png';core.alt='';core.setAttribute('aria-hidden','true');hd.insertBefore(core,hd.firstChild);
 function place(){var r=cv.getBoundingClientRect(),L=layoutHero(r.width,r.height);core.style.display='block';core.style.left=L.cx+'px';core.style.top=L.cy+'px';core.style.width=L.R*.8+'px'}
 sc.resize();place();
 var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){sc.resize();place();if(reduce)sc.still()},150)});
 if(reduce){sc.still();return}
 var vis=true;
 if('IntersectionObserver' in window){new IntersectionObserver(function(en){vis=en[0].isIntersecting;vis&&!document.hidden?sc.start():sc.stop()}).observe(hd)}else sc.start();
 document.addEventListener('visibilitychange',function(){document.hidden||!vis?sc.stop():sc.start()});
}

/* intro de entrada (una vez por sesión) */
function intro(){
 var de=document.documentElement,first=de.classList.contains('jbi');
 if(document.getElementById('jbIntro')||reduce){de.classList.remove('jbi');return}
 var ov=document.createElement('div');ov.id='jbIntro';
 ov.innerHTML='<canvas></canvas><div class="jl"><img src="logo/icono_JB.png" alt="JB NOVA"></div><div class="jn">JB <b>NOVA</b><small>DIGITAL SOLUTIONS</small><em>Ordena, conecta y brilla.</em></div><div class="js">'+(matchMedia('(hover:hover)').matches?'HAZ CLIC PARA ENTRAR':'TOCA PARA ENTRAR')+'</div>';
 de.appendChild(ov);clearTimeout(window.__jbT);de.style.overflow='hidden';
 var cv=ov.querySelector('canvas'),jl=ov.querySelector('.jl'),jn=ov.querySelector('.jn'),js=ov.querySelector('.js');
 var LS=.4,END=3.9;
 var sc=new Scene(cv,{n:innerWidth<760?110:170,bg:true,dens:innerWidth<760?15:11,
  layout:function(W,H){return{cx:W/2,cy:H*.4,R:Math.min(W,H)*.34}},
  ramp:function(t){return{rain:.3*clamp(t/2),sphere:clamp((t-.2)/2)}}});
 sc.resize();
 var t0=performance.now(),pn=t0,done=false;
 function tick(now){if(done)return;var t=(now-t0)/1000;
  var p=clamp((t-LS)/1.5),e=1-Math.pow(1-p,3);
  jl.style.opacity=e;jl.style.filter='blur('+(1-e)*18+'px)';jl.style.transform='translateY(-50%) scale('+(1.9-.9*e)+') rotateY('+mx*18+'deg) rotateX('+(-my*12)+'deg)';
  if(t>LS+1.1)jn.style.cssText='opacity:1;transform:none';
  sc.draw(Math.min(.05,(now-pn)/1000));pn=now;
  if(t>LS+1.6)js.classList.add('on');
  requestAnimationFrame(tick)}
 function finish(){if(done)return;done=true;de.classList.remove('jbi');de.style.overflow='';if(first)window.scrollTo(0,0);ov.style.opacity=0;ov.style.pointerEvents='none';setTimeout(function(){ov.remove()},1000)}
 ov.addEventListener('click',finish);addEventListener('keydown',function(e){if(e.key==='Escape'||e.key==='Enter')finish()});
 requestAnimationFrame(tick);
}

/* fondo profundo de toda la página + reveal + inclinación 3D de tarjetas */
function initDeep(){
 var box=document.createElement('div');box.id='jbDeep';box.setAttribute('aria-hidden','true');
 box.innerHTML='<canvas class="far"></canvas><div class="beam a"></div><div class="beam b"></div><canvas class="near"></canvas>';
 document.body.insertBefore(box,document.body.firstChild);
 var narrow=innerWidth<760,far=new Scene(box.querySelector('.far'),{n:20,dens:narrow?30:20,zr:[.7,1.15],layout:function(){return{cx:0,cy:0,R:1}},ramp:function(t){return{rain:.55*clamp(t/2),sphere:0}}}),
 near=new Scene(box.querySelector('.near'),{n:20,dens:narrow?55:34,zr:[.2,.7],layout:function(){return{cx:0,cy:0,R:1}},ramp:function(t){return{rain:.32*clamp(t/2),sphere:0}}});
 function rs(){far.resize();near.resize()}rs();var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){rs();if(reduce){far.still();near.still()}},150)});
 if(reduce){far.still();near.still();return}
 far.start();near.start();document.addEventListener('visibilitychange',function(){if(document.hidden){far.stop();near.stop()}else{far.start();near.start()}});
}
function initCards(){
 var els=[].slice.call(document.querySelectorAll('main .card,main .superBox,main .noviBand,main .box,main .head,main .cta'));
 if('IntersectionObserver' in window&&!reduce){
  els.forEach(function(e){e.classList.add('jr')});
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){var e=x.target,sib=[].indexOf.call(e.parentNode.children,e);setTimeout(function(){e.classList.add('in')},Math.min(sib,3)*110);io.unobserve(e)}})},{threshold:.12});
  els.forEach(function(e){io.observe(e)});
 }
 if(!matchMedia('(hover:hover)').matches||reduce)return;
 [].forEach.call(document.querySelectorAll('main .card'),function(c){
  c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   c.style.setProperty('--ry',(x-.5)*8+'deg');c.style.setProperty('--rx',(.5-y)*6+'deg');c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')});
  c.addEventListener('pointerleave',function(){c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')})});
}

function go(){try{initHero()}catch(e){}
 try{initDeep()}catch(e){}
 try{initCards()}catch(e){}
 try{intro()}catch(e){document.documentElement.classList.remove('jbi')}
 var hiddenAt=0;
 document.addEventListener('visibilitychange',function(){
  if(document.hidden){hiddenAt=Date.now()}
  else{var away=hiddenAt&&Date.now()-hiddenAt>4000;hiddenAt=0;if(away){try{intro()}catch(e){}}}});
 addEventListener('pageshow',function(e){if(e.persisted){try{intro()}catch(x){}}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
