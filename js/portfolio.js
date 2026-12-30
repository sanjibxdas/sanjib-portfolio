(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=preference.matches;
  const bar = $('#bar');
  const viewer = $('#viewer'), media = $('#media'), inquiry = $('#inquiry');
  const navItems = all('#bar nav a').map(a=>[a,$(a.hash)]);
  let visible = [], index = 0;

  function clearMedia() {
    const old = media.querySelector('video');
    if (old) {
      old.onerror=null;
      old.pause();
      old.removeAttribute('src');
      old.load();
    }
    media.replaceChildren();
  }
  function preview(n) {
    clearMedia();
    index = (n+visible.length)%visible.length;
    const item = visible[index];
    const strip=$('#filmstrip');
    strip.hidden=visible.length<2;
    strip.querySelectorAll('button').forEach((b,i)=>{
      if(i!==index)return b.removeAttribute('aria-current');
      b.setAttribute('aria-current','true');
      strip.scrollTo({left:strip.scrollLeft+b.getBoundingClientRect().left-strip.getBoundingClientRect().left+b.clientWidth/2-strip.clientWidth/2,behavior:reduced?'instant':'smooth'});
    });
    const original = item.querySelector('img');
    const url = item.dataset.url;
    $('#caption').textContent = item.querySelector('.caption').textContent;
    $('#type').textContent = item.dataset.kind + ' · Demo concept';
    $('#position').textContent = (index+1)+' of '+visible.length;
    $('#controls').hidden = visible.length<2;
    {
      const video=document.createElement('video');
      video.poster=original.src;
      video.playsInline=true;
      video.controls=true;
      video.addEventListener('loadedmetadata',()=>{
        if(!video.isConnected || !Number.isFinite(video.duration))return;
        const seconds=Math.round(video.duration);
        const duration=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
        $('#type').textContent=item.dataset.kind+' · '+duration;
      },{once:true});
      video.setAttribute('aria-label',$('#caption').textContent);
      video.onerror=()=>{
        const link=document.createElement('a');
        link.textContent='Open the original video';
        link.href=url;
        link.target='_blank';
        link.rel='noopener';
        media.replaceChildren(link);
      };
      media.append(video);
      if(!reduced){
        video.animate([
          {transform:'translateY(12px) scale(.97)',opacity:.35},
          {transform:'none',opacity:1}
        ],{duration:260,easing:'ease-out'});
      }
      video.src=url;
      video.play().catch(()=>{});
    }
  }
  for (const item of all('.piece')) item.addEventListener('click',()=>{
    visible = all('.piece');
    openViewer(item);
  });
  function openViewer(item){
    $('#filmstrip').replaceChildren(...(visible.length<2?[]:visible.map((project,i)=>{
      const b=document.createElement('button'), img=new Image();
      b.setAttribute('aria-label',project.querySelector('.caption').textContent);
      img.src=project.querySelector('img').src;img.alt='';
      b.append(img);
      b.onclick=()=>preview(i);
      return b;
    })));
    viewer.showModal();
    preview(visible.indexOf(item));
  }
  $('#prev').onclick=()=>preview(index-1);
  $('#next').onclick=()=>preview(index+1);
  viewer.onclose=clearMedia;
  let firstTouch;
  media.addEventListener('touchstart',e=>{
    firstTouch=e.touches.length===1 && visible.length>1 ? e.touches[0] : null;
    // Leave the transport and seeking controls to the video player.
    if(e.target.tagName==='VIDEO'&&firstTouch?.clientY>e.target.getBoundingClientRect().bottom-65)firstTouch=null;
  },{passive:true});
  media.addEventListener('touchcancel',()=>firstTouch=null);
  media.addEventListener('touchend',e=>{
    if(!firstTouch||e.touches.length||window.visualViewport?.scale>1)return;
    const dx=e.changedTouches[0].clientX-firstTouch.clientX,dy=e.changedTouches[0].clientY-firstTouch.clientY;
    firstTouch=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)preview(index+(dx<0?1:-1));
  },{passive:true});
  viewer.onkeydown=ev=>{
    if(ev.target.tagName==='VIDEO'||visible.length<2)return;
    if(ev.key==='ArrowRight')preview(index+1);
    if(ev.key==='ArrowLeft')preview(index-1);
  };
  // The transparent viewer padding is part of the backdrop on small screens.
  media.addEventListener('click',event=>{
    if(event.target===media)viewer.close();
  });
  for(const d of [viewer,inquiry]) {
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('cancel',()=>d.close());
    d.onclick=ev=>{
      if(ev.target!==d)return;
      if(d===viewer)return viewer.close();
      const r=d.getBoundingClientRect();
      if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close();
    };
  }
  const form=$('#message');
  function updateBrief(){
    const free=form.elements.service.selectedIndex===0;
    form.elements.brand.required=free;
    form.elements.details.required=!free;
    form.elements.details.placeholder=free?'Optional goals or questions':'Your product, goals and timeline';
    $('#brand-label').textContent=free?'Product or Instagram link':'Brand or product link (optional)';
    $('#details-label').textContent=free?'Project details (optional)':'Project details';
  }
  form.elements.service.onchange=updateBrief;
  $('#brief').onclick=()=>{updateBrief();inquiry.showModal()};
  $('#message').onsubmit=event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.target));
    const request=data.service==='Two free ad ideas'?'I’d like two free ad ideas for an AI UGC video featuring this product.':'I’m interested in '+data.service+'.';
    const body=encodeURIComponent(['Hi Sanjib,','','I’m '+data.client+'. '+request,data.brand,'',data.details].join('\n').trim());
    if(event.submitter?.value==='wa')window.open('https://wa.me/918100146879?text='+body,'_blank','noopener');
    else location.href='mailto:sanjibz.ai@gmail.com?subject='+encodeURIComponent('Project inquiry — '+data.service)+'&body='+body;
  };
  const menu=$('#menu'), navigation=$('#navigation'), mobile=matchMedia('(max-width:800px)');
  function toggleMenu(open){
    bar.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Close menu':'Open menu');
    if(open)navigation.querySelector('a').focus({preventScroll:true});
  }
  menu.onclick=()=>toggleMenu(!bar.classList.contains('open'));
  document.addEventListener('click',e=>{
    if(bar.classList.contains('open')&&!menu.contains(e.target))toggleMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(bar.classList.contains('open')&&e.key==='Escape'){toggleMenu(false);menu.focus()}
  });
  document.addEventListener('focusin',e=>{if(bar.classList.contains('open')&&!bar.contains(e.target))toggleMenu(false)});
  mobile.addEventListener('change',()=>toggleMenu(false));

  // Each collection can scroll natively and still has an alternative to dragging.
  const rails=all('.pieces').map(track=>{
    const box=document.createElement('div');
    box.className='railnav';
    const label=track.previousElementSibling.textContent;
    function control(dir) {
      const b=document.createElement('button');
      b.setAttribute('aria-label',(dir>0?'Next ':'Previous ')+label);
      b.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(dir>0?'M7 4l6 6-6 6':'M13 4l-6 6 6 6')+'"/></svg>';
      b.onclick=()=>{
        const step=track.children[1].offsetLeft-track.children[0].offsetLeft;
        track.scrollBy({left:step*dir,behavior:reduced?'instant':'smooth'});
      };
      box.append(b);
      return b;
    }
    const back=control(-1),next=control(1);
    function refresh() {
      back.disabled=track.scrollLeft<2;
      next.disabled=track.scrollLeft+track.clientWidth>track.scrollWidth-2;
    }
    track.parentElement.append(box);
    track.addEventListener('scroll',refresh,{passive:true});
    return refresh;
  });
  all('.piece').forEach(b=>{
    const photo=b.querySelector('.photo');
    b.addEventListener('pointermove',e=>{
      if(reduced||mobile.matches||e.pointerType!=='mouse')return;
      const r=b.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
      photo.style.setProperty('--rx',(0.5-v)*10+'deg');
      photo.style.setProperty('--ry',(u-0.5)*12+'deg');
      photo.style.setProperty('--px',u*100+'%');
      photo.style.setProperty('--py',v*100+'%');
    });
    b.onpointerleave=()=>photo.removeAttribute('style');
  });

  const sky=$('#sky'),canvas=$('#g'),title=$('h1'),intro=$('.intro'),pause=$('#pause');
  const tunnel=$('#tunnel'),stars=journey.tunnel(tunnel),stage=$('#showcase'),fan=$('#fan');
  const cue=$('.cue'),veil=$('.interlude'),lines=all('.interlude p'),cards=all('#fan button');
  const {clamp,step}=journey;
  const punch=$('.punch');
  // Take the full trip from the hero. The header remains a direct shortcut.
  let cruiseId=0;
  function stopCruise(){cancelAnimationFrame(cruiseId);cruiseId=0}
  function goHome(event){
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    stopCruise();
    toggleMenu(false);
    history.replaceState(null,'','#top');
    // The hero is sticky during the flight. Its top is not the document origin.
    scrollTo({top:0,behavior:'instant'});
    position=0;
    cancelAnimationFrame(raf);
    paint(performance.now());
    title.tabIndex=-1;
    title.focus({preventScroll:true});
  }
  all('a[href="#top"]').forEach(link=>link.addEventListener('click',goHome));

  function flyToWork(event){
    if(reduced||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    stopCruise();
    const start=performance.now(),from=scrollY;
    const beats=[[0,0],[.10,.08],[.32,.44],[.49,.56],[.55,.61],[.68,.69],[.80,.84],[.94,.967],[1,1.022]];
    function advance(time){
      const t=Math.min(1,(time-start)/6400);
      // Give each line a full beat before the next acceleration.
      let i=1;
      while(i<beats.length-1&&beats[i][0]<t)i++;
      const [a,x]=beats[i-1],[b,y]=beats[i];
      const k=x+(y-x)*(t-a)/(b-a);
      scrollTo({top:from+(span-from/1.022)*k,behavior:'instant'});
      if(t<1)cruiseId=requestAnimationFrame(advance);
      else cruiseId=0;
    }
    cruiseId=requestAnimationFrame(advance);
  }
  for(const el of [cue,$('.intro a[href="#work"]')])el.addEventListener('click',flyToWork);
  for(const e of ['wheel','touchstart','pointerdown','keydown'])addEventListener(e,stopCruise,{passive:true});
  let G,shader,width,height,raf=0,dust,limitY=1,heroTop=0,exitTop=0,span=1,ready=false,activeFall=false,glReady=false;
  let position=scrollY,previous=0,way=0,headerLost=false;
  for(const b of cards){
    const work=all('.piece').find(item=>item.querySelector('img').getAttribute('src')==='art/'+b.dataset.shot);
    const img=new Image();
    img.alt='';
    img.decoding='async';
    img.fetchPriority='low';
    img.src=work.querySelector('img').src;
    b.prepend(img);
    b.onclick=()=>{
      visible=all('.piece');
      openViewer(work);
    };
  }
  // The lens opens onto the actual project. The same image contracts to its
  // final position as the surrounding panels unfold from behind it.
  const screen=cards[1];
  screen.classList.add('screen');
  stage.append(screen);
  const letters=[];
  const text=lines[1].textContent;
  lines[1].replaceChildren();
  for(const word of text.split(' ')){
    const group=document.createElement('span');
    group.className='word';
    if(letters.length)lines[1].append(' ');
    for(const ch of word){
      const glyph=document.createElement('span');
      glyph.textContent=ch;glyph.className='letter';
      group.append(glyph);
      letters.push(glyph);
    }
    lines[1].append(group);
  }
  let points=[],tile=0,viewH=0,fanY=0,measured=true,lastDisplay=-1;
  function fitReveal(){
    measured=true;
    const top=$('#top');
    viewH=top.offsetHeight||height;
    fanY=viewH*(width<=650?.39:.41);
    tile=Math.min(width*(width<=650?.40:.195),viewH*.284);
    fan.style.setProperty('--card',tile+'px');
    // Measure the glyphs without their previous scroll transforms.
    const saved=lines[1].style.transform;
    lines[1].style.transform='none';
    letters.forEach(el=>el.style.transform='none');
    const parent=top.getBoundingClientRect();
    points=letters.map(el=>{
      const b=el.getBoundingClientRect();
      return [parent.left+width/2-b.left-b.width/2,parent.top+viewH/2-b.top-b.height/2];
    });
    lines[1].style.transform=saved;
  }
  function revealWork(t,p){
    if(t>.57 && t<.76)letters.forEach((el,i)=>{
      const q=step(t,.66+.025*Math.abs(i/letters.length-.5),.713+.011*Math.sin(i*.74));
      const [x,y]=points[i]||[0,0];
      const twist=Math.sin(Math.PI*q);
      el.style.transform='translate('+x*q+'px,'+(y*q+twist*x*.18)+'px) rotate('+(q*70)+'deg) scale('+(1-q)+')';
    });
    const visible=t>.718;
    stage.style.visibility=visible?'visible':'hidden';
    stage.inert=t<.981;
    if(stage.inert)fan.style.transform='';
    if(!visible)return;
    const {radius,contract:k,spread}=p;
    const w=width*(1-k)+tile*k;
    const h=viewH*(1-k)+tile*16/9*k;
    const cy=viewH*.5+(fanY-viewH*.5)*k;
    const radiusPx=Math.min(22,tile*.09)*k;
    Object.assign(screen.style,{
      width:w+'px',height:h+'px',left:(width-w)/2+'px',top:(cy-h/2)+'px',
      clipPath:k>0?'none':'circle('+radius+'px at 50% 50%)',
      borderRadius:radiusPx+'px',
      transform:'rotate('+(-3.5*Math.sin(k*Math.PI))+'deg)',
      boxShadow:k>0?'0 18px 60px rgba(0,0,0,'+(.64*k)+')':'none'
    });
    screen.style.setProperty('--glint',(154-210*spread)+'%');
    screen.querySelector('img').style.transform='scale('+(1+.25*(1-k))+')';
    screen.querySelector('.play').style.transform='scale('+spread+')';
    const mobileView=width<=650;
    cards.forEach((b,i)=>{
      if(b===screen)return;
      const n=i-1,d=Math.abs(n);
      const q=d===1?p.inner:p.outer;
      const swing=Math.sin(q*Math.PI);
      // Folded panels sit edge-on and behind the center video until the frame clears.
      b.style.visibility=q>0?'inherit':'hidden';
      b.style.zIndex=3-d;
      const dx=n*q*(mobileView?.67:.98);
      const dy=d*q*.06+.16*swing;
      b.style.transform='translate3d('+dx*100+'%,'+dy*100+'%,'+(-175*(1-q))+'px) rotateY('+(-Math.sign(n)*87*(1-q))+'deg) rotate('+n*q*(mobileView?10:6)+'deg) scale('+(1-d*.095)+')';
    });
    punch.style.clipPath='inset(0 0 '+(100-100*spread)+'% 0)';
    punch.style.transform='translateY('+((1-spread)*68)+'px)';
  }
  const root=document.documentElement,ring=$('#dawn');
  let opening=root.classList.contains('opening'),openingTimer,firstSeat=null,formation=false;
  function cancelOpening(){
    opening=false;
    formation=false;
    clearTimeout(openingTimer);
    root.classList.remove('opening');
    ring?.remove();
    sky.classList.remove('forming');
    document.querySelector('.burst')?.remove();
    if(G?.gl)G.finishPour?.();
  }
  function begin(){
    if(!opening)return;
    if(reduced||scrollY>4||document.hidden||!firstSeat||!root.classList.contains('opening'))return cancelOpening();
    ring.classList.add('gone');
    const size=Math.min(168,width*.34,viewH*.2);
    const origin=[width*.5,firstSeat.sy];
    dawn(origin,size,()=>{
      if(!opening)return;
      opening=false;
      root.classList.remove('opening');
      ring.remove();
      intro.classList.add('arrive');
      if(glReady){
        sky.classList.add('launch');
        formation=true;
        G.pour(firstSeat,true,size);
        setTimeout(()=>{formation=false;update()},2260);
        setTimeout(()=>G?.ring(1.45),620);
      }else{
        sky.classList.add('forming');
        const swirl=document.createElement('canvas');
        swirl.className='burst';
        swirl.setAttribute('aria-hidden','true');
        const scale=Math.min(devicePixelRatio||1,1.5);
        swirl.width=width*scale;swirl.height=height*scale;
        document.body.append(swirl);
        formSpiral(origin,size,swirl);
        setTimeout(()=>sky.classList.remove('forming'),1450);
      }
      if(dust){
        dust.show(title,false,()=>origin);
        title.classList.add('gather');
        setTimeout(()=>title.classList.remove('gather'),1650);
      }
    });
  }
  function scheduleOpening(){
    if(!opening)return;
    clearTimeout(openingTimer);
    const age=ring.getAnimations?.({subtree:true})?.find(a=>a.animationName==='dawn')?.currentTime;
    openingTimer=setTimeout(begin,Math.max(0,775-(Number(age)||0)));
  }
  if(opening){
    openingTimer=setTimeout(begin,1800);
    addEventListener('keydown',e=>{if(opening)cancelOpening()},{once:true});
  }
  function update(){if(!raf)raf=requestAnimationFrame(paint)}
  function measure(){
    const H=height;
    heroTop=title.offsetTop;
    exitTop=$('#contact h2').offsetTop;
    span=($('#voyage').offsetHeight/5.65||H)*4;
    limitY=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    fitReveal();
    rails.forEach(refresh=>refresh());
    update();
  }
  function display(t,p){
    const a=p.intro;
    intro.style.opacity=a;
    intro.inert=a<.45;
    intro.style.transform='translateY('+(-13*(1-a))+'vh) scale('+(1+.33*(1-a))+')';
    intro.style.filter=a>0&&a<1?'blur('+(1-a)*9+'px)':'none';
    cue.style.opacity=a;
    cue.inert=a<.6;
    veil.style.visibility=p.line1+p.line2>0?'visible':'hidden';
    lines.forEach((el,i)=>{
      const alpha=i?p.line2:p.line1;
      el.style.opacity=alpha;
      el.style.transform='scale('+(1+(t-(i?.65:.5))*.64)+')';
      el.style.filter=alpha?'blur('+(1-alpha)*8+'px)':'none';
    });
    revealWork(t,p);
  }
  function paint(now){
    raf=0;
    const y=Math.max(0,Math.min(limitY,scrollY)),H=height,W=width;
    if(!W||!H)return;
    if((opening||formation||sky.classList.contains('forming'))&&(y>4||reduced))cancelOpening();
    const dt=Math.min(.08,(now-previous)/1000)||.016;
    previous=now;
    if(reduced||y>span*1.03)position=y;
    else position+=(y-position)*(1-Math.exp(-dt*10));
    if(Math.abs(position-y)<.45)position=y;
    const t=reduced?0:clamp(position/span),p=journey.pose(t,W,H);
    const inside=t>.054&&t<.839;
    const fallAway=step(position,span*1.03,span*1.36);
    const contact=step(y,limitY-H*1.16,limitY-H*.06);
    bar.style.setProperty('--progress',y/limitY);
    bar.classList.toggle('reading',y>(reduced?H*.48:span*1.1));
    bar.classList.toggle('falling',t>.055&&t<.947);
    const active=navItems.filter(([,target])=>target.getBoundingClientRect().top<H*.42).at(-1);
    for(const pair of navItems) {
      if(pair===active)pair[0].setAttribute('aria-current','location');
      else pair[0].removeAttribute('aria-current');
    }
    if(dust&&!reduced){
      if(!headerLost&&t>.05){
        headerLost=true;
        dust.hide(title,false,t<.18?()=>G.spot([0,0]):null);
      }else if(headerLost&&t<.03){
        headerLost=false;
        dust.show(title,false,()=>G.spot([0,0]));
        title.classList.add('gather');
        setTimeout(()=>title.classList.remove('gather'),1600);
      }
    }
    if(t!==lastDisplay||measured){display(t,p);lastDisplay=t;measured=false}
    const cruise=reduced?clamp(y/H):fallAway;
    const mid=cruise*(1-contact),path=Math.max(0,(position-span)/H);
    const onset=step(t,.86,1);
    sky.style.opacity=1-.82*mid-.48*onset*(1-fallAway);
    const startY=Math.min(.35,heroTop>0?heroTop*.67/H:.34);
    const zoom=Math.max(W*.0047,H*.00395);
    const after=t>=.49,turn=p.dive;
    const shift=after?1-p.exit:0;
    const cx=W*(.5+(reduced?0:.47*Math.sin(path*1.47)*mid));
    const cy=H*(after?.5-.22*step(t,.839,.988):startY+(.5-startY)*turn);
    const sy=cy+H*(mid*(.23+.23*Math.cos(path*1.2))+(Math.min(.34,exitTop*.63/H)-.28)*contact);
    if(G){
      const seat={...SEAT,above:after?.48+.68*shift+.23*mid:.50+.1*turn,
        around:after?-1.32+1.76*p.exit+path*.74:.5+.65*turn,
        roll:after?.48-.66*p.exit+.53*Math.sin(path*1.17):-.16-.24*turn,
        far:after?180+150*shift-45*mid:170-78*turn,
        zoom:zoom*(after?1-.44*shift+.28*mid:1+1.19*turn),
        sx:cx,sy,gas:.95-.36*mid,stars:1-.22*mid,
        calm:.82-.75*step(t,.025,.19)*(1-step(t,.805,.92)),wx:W*.5,wy:H*(.84-.31*mid),ww:W*1.1,wh:H*(.54+.15*mid)};
      G.spin=reduced?0:-.022-(after?0:.5*turn);
      G.busy=inside||position!==y;
      if(!G.gl)G.cameraTilt=reduced?0:(after?.82*(1-p.exit)+.38*Math.sin(path*1.4):-.78*turn);
      if(inside&&glReady){
        shader||=fall(G.gl);
        G.sink=!after?[cx,sy,p.hole*1.5,p.hole]:null;
        G.over=()=>shader.draw(W,H,{...p,x:cx,y:sy,time:performance.now()/1000,way:way+p.way});
      }else{G.sink=null;G.over=null}
      if(opening){
        firstSeat=seat;
        root.style.setProperty('--core',sy+'px');
      }
      if(!formation)G.sit(seat);
    }
    if(inside){
      way+=dt*.56;
      tunnel.style.display=glReady?'none':'block';
      if(!glReady)stars.draw({...p,x:cx,y:sy,way:p.way+way});
    }else if(activeFall)tunnel.style.display='none';
    activeFall=inside;
    if(position!==y||inside)update();
  }
  function resize(){
    const w=document.documentElement.clientWidth, h=canvas.clientHeight||innerHeight;
    if(w===width && h===height && ready){measure();return}
    width=w; height=h;
    stars.resize(width,height);
    const cap=width<800?1650000:3600000;
    ready=!!G;
    G?.size(width,height,Math.min(devicePixelRatio,2,Math.sqrt(cap/(width*height))));
    if(dust){dust.drop(title);dust=null;title.classList.remove('gather')}
    measure();
  }
  function motion(off){
    if(cruiseId)stopCruise();
    if(off&&(opening||formation))cancelOpening();
    reduced=off;
    document.documentElement.classList.toggle('paused',off);
    const action=off?'Resume motion':'Pause motion';
    pause.title=action;pause.setAttribute('aria-label',action);
    pause.querySelector('path').setAttribute('d',off?'M7 4l12 8-12 8z':'M7 5h3v14H7zM14 5h3v14h-3z');
    const wasFlying=document.documentElement.classList.contains('flying');
    const offset=$('#work').getBoundingClientRect().top;
    document.documentElement.classList.toggle('flying',!off);
    if(wasFlying===off && scrollY>0){
      const jump=offset<innerHeight?scrollY+$('#work').getBoundingClientRect().top-offset:0;
      scrollTo({top:Math.max(0,jump),behavior:'instant'});
    }
    position=scrollY;measure();
    document.dispatchEvent(new Event('motionchange'));
    if(G?.gl){G.still=off;G.spin=off?0:-.022;G.wake()}
    if(off&&dust){dust.drop(title);dust=null;title.classList.remove('gather')}
    if(off)document.querySelectorAll('.photo').forEach(el=>el.removeAttribute('style'));

    update();
  }
  pause.onclick=()=>motion(!reduced);
  preference.addEventListener('change',e=>motion(e.matches));
  resize();
  motion(reduced);
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',()=>{if(!inquiry.open&&window.visualViewport.scale===1)update()});
  const observer=new ResizeObserver(measure);
  all('body,.area,.collection').forEach(el=>observer.observe(el));
  new ResizeObserver(resize).observe($('#top'));
  document.fonts.ready.then(measure);
  if('IntersectionObserver' in window){
    const appear=new IntersectionObserver(entries=>{
      for(const {isIntersecting,target} of entries) if(isIntersecting){
        appear.unobserve(target);
        if(reduced)continue;
        const items=target.matches('.collection')?[...target.querySelectorAll('.piece')]:
          target.matches('.split,.heading')?[...target.children].filter(e=>!e.matches('h2')&&!e.querySelector('h2')):
          target.matches('h2')?[]:[target];
        items.forEach((el,i)=>el.animate(
          target.matches('.collection')?
          [{transform:'perspective(1100px) translate3d(0,15%, -180px) rotateX(16deg)',clipPath:'inset(0 0 100% 0 round 14px)'},
           {transform:'perspective(1100px) translate3d(0,0,0) rotateX(0)',clipPath:'inset(0 0 0 0 round 0px)'}]:
          [{opacity:.08,transform:'translateY(40px)'},{opacity:1,transform:'none'}],
          {duration:810,delay:i*70,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}));
      }
    },{rootMargin:'0px 0px -3% 0px'});
    all('.collection,.area .heading,.split,#contact h2').forEach(section=>appear.observe(section));
  }
  addEventListener('pointermove',event=>{
    if(reduced||event.pointerType!=='mouse')return;

    if(!stage.inert){
      const u=event.clientX/width-.5,v=event.clientY/height-.5;
      fan.style.transform='translate3d('+u*20+'px,'+v*10+'px,0)';
    }
    if(scrollY<height||scrollY>limitY-height)G?.lean(event.clientX/width*2-1,1-event.clientY/height*2);
  },{passive:true});
  canvas.onpointerdown=event=>{
    if(reduced)return;

    G?.ring(1.15);
    if(!G?.gl&&!activeFall){
      const pulse=document.createElement('i');
      pulse.className='pulse';
      pulse.style.left=event.clientX+'px';
      pulse.style.top=event.clientY+'px';
      sky.append(pulse);
      setTimeout(()=>pulse.remove(),940);
    }
    if(event.button||!G||!event.isPrimary||activeFall)return;
    canvas.setPointerCapture(event.pointerId);
    G.touch(event.clientX,event.clientY);
    canvas.onpointermove=e=>G.touch(e.clientX,e.clientY);
  };
  canvas.onlostpointercapture=()=>{canvas.onpointermove=null;G?.release()};
  if(typeof galaxy!=='function')return;
  canvas.addEventListener('webglcontextlost',()=>{glReady=false;sky.classList.remove('live','drawn');update()});
  G=galaxy(canvas,{part:width<700?.039:.068,ready(){
    glReady=!!G?.gl;update();scheduleOpening();sky.classList.add('live');
    setTimeout(()=>{if(sky.classList.contains('live'))sky.classList.add('drawn')},800);
    if(G?.gl && typeof words==='function' && 'IntersectionObserver' in window){
      const lettering=words();if(!lettering)return;
      dust=lettering;
      const heads=new IntersectionObserver(entries=>{
        for(const entry of entries) {
          if(!entry.isIntersecting)continue;
          const h=entry.target;
          heads.unobserve(h);
          if(reduced||document.hidden){h.classList.remove('assemble');continue;}
          lettering.show(h,true);
          setTimeout(()=>{h.classList.remove('assemble');lettering.forget(h)},1900);
        }
      },{threshold:0});
      // Prepare offscreen text before its first visible frame. Leave already readable headings alone.
      all('.wrap h2,#contact h2').forEach(el=>{
        const rect=el.getBoundingClientRect();
        if(rect.top<innerHeight && rect.bottom>0)return;
        el.classList.add('assemble');
        heads.observe(el);
      });
    }
  }});
  if(G){
    ready=false;resize();motion(reduced);
    addEventListener('pressed',()=>{if(!reduced)G.ring(1.6)});
  }
})();
