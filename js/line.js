// The thin line of light from the iPhone app, where it runs around the island while a page loads. Here it runs around the large buttons:
// slowly by itself, fast when you point, and when you press it closes and lights up once, like a page that is there.
//   line(button)   gives one to a button that came later
const line=(()=>{'use strict';const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,MOUSE=matchMedia('(hover:hover)').matches,OUT=5,ROOM=44,PI=Math.PI,all=new Set;
const mix=(a,b,k)=>a+(b-a)*k,held=(v,a,b)=>Math.min(b,Math.max(a,v)),soft=t=>{t=held(t,0,1);return t*t*(3-2*t)};
/// A place on the edge of a pill: 0 is the top in the middle, and from there it goes around like a clock.
function rim(m,t){const{x,y,w,h}=m,r=h/2,l=w-h,whole=2*l+2*PI*r,X=x+w/2,Y=y+r;let d=(t-Math.floor(t))*whole,a;if(d<l/2)return[X+d,y];d-=l/2;if(d<PI*r){a=d/r-PI/2;return[X+l/2+Math.cos(a)*r,Y+Math.sin(a)*r]}d-=PI*r;if(d<l)return[X+l/2-d,y+h];d-=l;if(d<PI*r){a=d/r+PI/2;return[X-l/2+Math.cos(a)*r,Y+Math.sin(a)*r]}d-=PI*r;return[X-l/2+d,y]}
function trace(c,m,from,to){const n=Math.max(2,Math.ceil((to-from)*96));c.beginPath();for(let i=0;i<=n;i++)c.lineTo(...rim(m,from+(to-from)*i/n))}
function shine(c,[x,y],r,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function draw(o,dt){const{b,e,c}=o,k=o.k,m={x:ROOM-OUT,y:ROOM-OUT,w:o.w+2*OUT,h:o.h+2*OUT},gone=b.style.visibility==='hidden';
o.here+=((gone?0:1)-o.here)*(1-Math.exp(-dt*(gone?14:2.4)));o.quick+=((o.near?1:0)-o.quick)*(1-Math.exp(-dt*6));if(o.over>=0){o.over+=dt;if(o.over>1.15)o.over=-1}
const shut=o.over<0?0:o.over<.26?soft(o.over/.26):1-soft((o.over-.55)/.6);if(o.over>=.24&&!o.lit){o.lit=true;o.flash=1}o.flash*=Math.exp(-dt*4.5);
o.at=(o.at+dt*mix(.12,.62,o.quick)*(1+1.6*shut))%1;const long=mix(mix(.36,.60,o.quick)*soft(o.here),1,shut),full=soft(o.here);
if(e.style.transform!==b.style.transform)e.style.transform=b.style.transform;
c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,o.w+2*ROOM,o.h+2*ROOM);if(full<.01)return;c.globalAlpha=full;c.lineCap='round';c.lineJoin='round';
c.strokeStyle='rgba(255,255,255,.13)';c.lineWidth=1;trace(c,m,0,1);c.stroke();
if(o.flash>.02){c.save();c.shadowColor=`rgba(255,255,255,${o.flash})`;c.shadowBlur=16*k;c.strokeStyle=`rgba(255,255,255,${o.flash})`;c.lineWidth=2.5;trace(c,m,0,1);c.stroke();c.stroke();c.restore()}
// Short pieces that add up where they meet, so the tail goes out without steps.
c.save();c.globalCompositeOperation='lighter';c.lineCap='butt';c.lineWidth=1.8+o.flash;const N=72;for(let i=0;i<N;i++){const q=mix((i+1)/N,1,shut);c.strokeStyle=`rgba(255,255,255,${(.95*q**1.7).toFixed(3)})`;trace(c,m,o.at-long*(1-i/N),o.at-long*(1-(i+1)/N));c.stroke()}c.restore();
const head=rim(m,o.at);shine(c,head,9,.95*(1-shut));shine(c,head,26,.20*(1-shut))}
let raf=0,last=0;function loop(t){raf=0;if(document.documentElement.classList.contains('paused'))return;const dt=Math.min(.04,(t-last)/1000||.016);last=t;let any=false;for(const o of all)if(o.seen&&o.w){any=true;draw(o,dt)}if(any&&!document.hidden)raf=requestAnimationFrame(loop)}
const wake=()=>{if(!raf&&!CALM){last=performance.now();raf=requestAnimationFrame(loop)}};document.addEventListener('visibilitychange',wake);document.addEventListener('motionchange',wake);
function add(b){const e=document.createElement('canvas'),c=e.getContext('2d');if(!c||!b.parentNode)return;e.className='line';e.setAttribute('aria-hidden','true');b.before(e);const o={b,e,c,k:1,w:0,h:0,at:0,here:0,quick:0,over:-1,lit:true,flash:0,near:false,seen:false};all.add(o);
const fit=()=>{if(!b.isConnected){all.delete(o);e.remove();return size.disconnect()}o.w=b.offsetWidth;o.h=b.offsetHeight;e.hidden=!o.w;if(!o.w)return;const k=o.k=Math.min(2,devicePixelRatio||1);e.width=Math.round((o.w+2*ROOM)*k);e.height=Math.round((o.h+2*ROOM)*k);e.style.width=o.w+2*ROOM+'px';e.style.height=o.h+2*ROOM+'px';e.style.left=b.offsetLeft-ROOM+'px';e.style.top=b.offsetTop-ROOM+'px';if(CALM){Object.assign(o,{here:1,at:.92});draw(o,0)}wake()},size=new ResizeObserver(fit);size.observe(b);size.observe(b.parentNode);
new IntersectionObserver(es=>{o.seen=es[es.length-1].isIntersecting;wake()}).observe(b);b.addEventListener('focus',()=>o.near=b.matches(':focus-visible'));b.addEventListener('blur',()=>o.near=false);
b.addEventListener('click',()=>{o.over=0;o.lit=false;dispatchEvent(new CustomEvent('pressed',{detail:b}))});return o}
if(MOUSE&&!CALM)addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;for(const o of all){if(!o.seen||!o.w)continue;const r=o.b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,dx=Math.max(-x,x-r.width,0),dy=Math.max(-y,y-r.height,0),d=Math.hypot(dx,dy);o.near=d<18}},{passive:true});
document.addEventListener('pointerleave',()=>{for(const o of all)o.near=false});
document.querySelectorAll('.btn.big').forEach(add);return add})();
