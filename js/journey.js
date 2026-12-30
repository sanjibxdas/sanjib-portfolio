// A single scroll position controls the lens, the tunnel, the type and the reveal.
const journey=(()=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ramp=(x,a,b)=>clamp((x-a)/(b-a));
  const ease=t=>t*t*t*(t*(6*t-15)+10);
  const step=(x,a,b)=>ease(ramp(x,a,b));
  function pose(t,w,h){
    const m=Math.min(w,h),d=Math.hypot(w,h);
    const dive=step(t,.035,.46),exit=step(t,.72,.96);
    const hole=t<.5?m*.1*step(t,.052,.23)/(1-(1-m*.1/(d*.86))*ramp(t,.08,.43)):d*3;
    const o=ramp(t,.718,.837);
    const radius=m*.012*ramp(t,.718,.743)+d*.54*o**2.65;
    const out=radius?radius+Math.min(3,radius*.15):0;
    const contract=step(t,.841,.947),inner=step(t,.902,.979),outer=step(t,.923,1);
    const star=step(t,.679,.738)*(1-step(t,.738,.81));
    return {hole,out,star,radius,contract,inner,outer,dive,exit,deep:step(t,.32,.46),way:6*t,
      intro:1-step(t,.018,.154),
      line1:step(t,.41,.477)*(1-step(t,.53,.585)),
      line2:step(t,.574,.626)*(1-step(t,.700,.736)),
      spread:step(t,.918,.995),reveal:step(t,.72,.82)};
  }

  // A perspective star tunnel for devices without hardware shaders.
  function tunnel(canvas){
    const c=canvas.getContext('2d');
    const stars=Array.from({length:760},(_,i)=>[i*2.39996,((i*977)%761)/761,1+(i%7)*.13]);
    let w,h;
    function resize(W,H){
      w=W;h=H;
      const dpr=Math.min(1.5,devicePixelRatio||1);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      c?.setTransform(dpr,0,0,dpr,0,0);
    }
    function draw(p){
      if(!c)return;
      c.clearRect(0,0,w,h);
      const {x,y,hole:r,out,deep,way,star}=p;
      if(r<.5)return;
      c.save();c.translate(x,y);
      const circle=(radius,color)=>{
        c.fillStyle=color;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill();
      };
      function ring(radius,cool){
        const b=Math.max(1,radius*.012);
        const grad=c.createRadialGradient(0,0,radius-b,0,0,radius+18*b);
        grad.addColorStop(0,'white');grad.addColorStop(.055,cool?'#d4eaff':'#ffe1be');
        grad.addColorStop(.16,cool?'#709bff77':'#ffb97088');grad.addColorStop(1,'transparent');
        circle(radius+18*b,grad);
      }
      if(r>1&&r<Math.hypot(w,h))ring(r,false);
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);
      if(out>1){c.moveTo(out,0);c.arc(0,0,out,0,Math.PI*2,true)}
      c.fillStyle='#030408';c.fill('evenodd');c.clip('evenodd');
      const size=Math.min(w,h);
      if(deep>0){
        for(const [angle,z,s] of stars){
          const depth=1-(z+way*.29*s)%1;
          const dist=size*.068/(depth+.016);
          if(dist>r+35||dist<out*.95)continue;
          const a=angle+.23*Math.log(depth+.016)+way*.07;
          const tail=dist/(1+.012*s/(depth+.014));
          c.globalAlpha=deep*Math.min(.95,(1-depth)**2*s);
          c.strokeStyle=s>1.6?'#ffd6aa':s<1.3?'#90acff':'#e2eeff';
          c.lineWidth=Math.min(2,.5+dist/size);
          c.beginPath();c.moveTo(Math.cos(a)*dist,Math.sin(a)*dist);
          c.lineTo(Math.cos(a+.006)*tail,Math.sin(a+.006)*tail);c.stroke();
        }
      }
      c.globalAlpha=1;
      if(out>1)ring(out,true);
      if(star>0){
        const g=c.createRadialGradient(0,0,0,0,0,size*.13);
        g.addColorStop(0,'white');g.addColorStop(.12,'#bbdfffec');g.addColorStop(1,'transparent');
        c.globalAlpha=star;circle(size*.13,g);
      }
      c.restore();
    }
    return {resize,draw};
  }
  return {pose,tunnel,step,clamp};
})();
