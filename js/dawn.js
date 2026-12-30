// The first moment. In the dark, the line of light draws Aphelion's logo while the galaxy is being made: that part is only CSS, so it begins with
// the first picture of the page and nothing can hold it up. Then this lights the logo up, and it bursts open.
//   dawn([x,y],size,burst)   burst() is called at the moment it opens
const dawn=(()=>{'use strict';
const OUT='M 844.34 179.66 C 975.58 310.9 933.17 566.08 749.62 749.62 C 566.08 933.17 310.9 975.58 179.66 844.34 C 48.42 713.1 90.83 457.92 274.38 274.38 C 457.92 90.83 713.1 48.42 844.34 179.66 Z',IN='M 691.61 332.39 C 604.11 244.9 425.86 281.29 293.47 413.68 C 161.08 546.06 124.69 724.32 212.19 811.81 C 299.68 899.31 477.94 862.92 610.32 730.53 C 742.71 598.14 779.1 419.89 691.61 332.39 Z',N=220;
const walk=d=>{const v=d.match(/-?[\d.]+/g).map(Number),out=[];let[x,y]=v;for(let i=2;i<v.length;i+=6){const[a,b,c,e,X,Y]=v.slice(i,i+6);for(let j=0;j<N/4;j++){const t=j/(N/4),q=1-t,f=q*q*q,g=3*q*q*t,h=3*q*t*t,k=t*t*t;out.push([(f*x+g*a+h*c+k*X-512)/817,(f*y+g*b+h*e+k*Y-512)/817])}x=X;y=Y}return out},soft=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
return([x,y],size,burst)=>{const e=document.createElement('canvas'),c=e.getContext('2d'),W=innerWidth,H=innerHeight,k=Math.min(1.5,devicePixelRatio||1),rims=[walk(OUT),walk(IN)],all=Math.hypot(W,H);if(!c)return burst();e.className='burst';e.setAttribute('aria-hidden','true');e.width=W*k;e.height=H*k;document.body.append(e);
let over=0,last=performance.now();const at=p=>[x+p[0]*size,y+p[1]*size];
const glow=([gx,gy],r,a,tone='255,255,255')=>{const g=c.createRadialGradient(gx,gy,0,gx,gy,r);g.addColorStop(0,`rgba(${tone},${a})`);g.addColorStop(1,`rgba(${tone},0)`);c.fillStyle=g;c.fillRect(gx-r,gy-r,2*r,2*r)};
const shape=()=>{c.beginPath();for(const r of rims){r.forEach((p,i)=>i?c.lineTo(...at(p)):c.moveTo(...at(p)));c.closePath()}};
function draw(now){over+=Math.min(.1,(now-last)/1000);last=now;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,H);
const lit=over<.13?soft(over/.13):1-soft((over-.13)/.30),q=1-(1-Math.min(1,Math.max(0,over-.10)/.95))**3;
if(lit>.004){c.save();c.globalAlpha=lit;c.shadowColor='rgba(255,255,255,.9)';c.shadowBlur=34*k;c.fillStyle='#fff';shape();c.fill('evenodd');c.fill('evenodd');c.restore()}
// The burst: one ring of light that runs out over the whole screen.
if(over>.10){const a=(1-q)**1.7,r=size*.42+all*.72*q;c.lineWidth=1.2+3*(1-q);c.strokeStyle=`rgba(236,242,255,${(.75*a).toFixed(3)})`;c.beginPath();c.arc(x,y,r,0,7);c.stroke();const g=c.createRadialGradient(x,y,r*.72,x,y,r);g.addColorStop(0,'rgba(150,180,255,0)');g.addColorStop(1,`rgba(170,195,255,${(.20*a).toFixed(3)})`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();glow([x,y],size*(1.2+3.2*q),.55*(1-soft(over/.75)),'255,232,200')}
if(burst&&over>=.11){const b=burst;burst=null;b()}if(over>1.1)return e.remove();requestAnimationFrame(draw)}requestAnimationFrame(draw)}})();

// Software rendering path. Scatter points along the same tilted ellipse, then
// unwind them along spiral arms while the full-resolution galaxy opens.
function formSpiral([x,y],size,canvas){
  const c=canvas.getContext('2d');
  if(!c)return;
  const w=canvas.width,h=canvas.height,k=w/document.documentElement.clientWidth;
  const reach=Math.max(w*.45,h*.51);
  const seed=n=>{const f=Math.sin(n*63.71)*4563.21;return f-Math.floor(f)};
  const points=Array.from({length:1100},(_,i)=>{
    const phase=i*2.39996;
    const u=Math.cos(phase)*size*k*.5753,v=Math.sin(phase)*size*k*.412;
    const r=.03+.97*seed(i+85)**1.7;
    return [(u+v)*.707,(v-u)*.707,r*reach,Math.log(r)*1.85+(i%4)*Math.PI*.5+seed(i+3)*.46,seed(i+5)];
  });
  let then;
  function draw(now){
    then??=now;
    const t=(now-then)/1420;
    if(t>=1||scrollY>4||document.documentElement.classList.contains('paused')||canvas.width!==w){
      canvas.remove();return;
    }
    c.clearRect(0,0,w,h);
    c.fillStyle='#e5eeff';
    for(const [u,v,r,a,f] of points){
      const q=Math.max(0,Math.min(1,(t-f*.17)*1.23));
      const p=1-(1-q)**3,angle=a+(1-p)*3.5;
      const X=r*Math.cos(angle),Y=r*Math.sin(angle)*.45;
      const dot=k*(.6+f);
      c.globalAlpha=(1-q*q)*(.24+.76*f);
      c.fillRect(x*k+u*(1-p)+(X+.16*Y)*p,y*k+v*(1-p)+(Y-.16*X)*p,dot,dot);
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
