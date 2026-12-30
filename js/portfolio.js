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

  const sky=$('#sky'),canvas=$('#g'),title=$('h1'),pause=$('#pause');
  const {clamp,step}=journey;
  let G,width,height,raf=0,dust,limitY=1,heroTop=0,ready=false,glReady=false;
  let position=scrollY,previous=0;

  for (const link of all('a[href="#top"]')) {
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
      event.preventDefault();
      history.replaceState(null,'','#top');
      scrollTo({top:0,behavior:'instant'});
      position=0;
      title.tabIndex=-1;
      title.focus({preventScroll:true});
      update();
    });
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
    const size=Math.min(168,width*.34,height*.2);
    const origin=[width*.5,firstSeat.sy];
    dawn(origin,size,()=>{
      if(!opening)return;
      opening=false;
      root.classList.remove('opening');
      ring.remove();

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

    limitY=Math.max(1,document.documentElement.scrollHeight-innerHeight);

    rails.forEach(refresh=>refresh());
    update();
  }
  function paint(now){
    raf=0;
    const y=Math.max(0,Math.min(limitY,scrollY)),H=height,W=width;
    if(!W||!H)return;
    if((opening||formation||sky.classList.contains('forming'))&&(y>4||reduced))cancelOpening();
    const dt=Math.min(.08,(now-previous)/1000)||.016;
    previous=now;
    if(reduced||y===0)position=y;
    else position+=(y-position)*(1-Math.exp(-dt*12));
    if(Math.abs(position-y)<.45)position=y;
    const progress=clamp(position/H);
    const turn=reduced?0:step(progress,0,.94);
    const contact=step(y,limitY-H*1.16,limitY-H*.06);
    bar.style.setProperty('--progress',y/limitY);
    bar.classList.toggle('reading',y>40);
    const active=navItems.filter(([,target])=>target.getBoundingClientRect().top<H*.42).at(-1);
    for(const pair of navItems) {
      if(pair===active)pair[0].setAttribute('aria-current','location');
      else pair[0].removeAttribute('aria-current');
    }
    const mid=step(progress,.1,.94)*(1-contact);
    const path=reduced?0:position/H;
    sky.style.opacity=1-.84*mid-.68*contact;
    const startY=Math.min(.35,heroTop>0?heroTop*.67/H:.34);
    const zoom=Math.max(W*.0047,H*.00395);
    const cx=W*(.5+.36*Math.sin(path*1.47)*mid);
    const sy=H*(startY+.12*turn+.16*Math.sin(path)*mid);
    if(G){
      const seat={...SEAT,above:.5+.15*turn,
        around:.5+.7*turn+path*.36,roll:-.16-.38*turn,
        far:170-45*turn,zoom:zoom*(1+.85*turn),
        sx:cx,sy,gas:.95-.36*mid,stars:1-.22*mid,
        calm:.82,wx:W*.5,wy:H*.84,ww:W*1.1,wh:H*.54};
      G.spin=reduced?0:-.022;
      G.busy=position!==y;
      if(!G.gl)G.cameraTilt=-.48*turn;
      if(opening){
        firstSeat=seat;
        root.style.setProperty('--core',sy+'px');
      }
      if(!formation)G.sit(seat);
    }
    if(position!==y)update();
  }
  function resize(){
    const w=document.documentElement.clientWidth, h=canvas.clientHeight||innerHeight;
    if(w===width && h===height && ready){measure();return}
    width=w; height=h;

    const cap=width<800?1650000:3600000;
    ready=!!G;
    G?.size(width,height,Math.min(devicePixelRatio,2,Math.sqrt(cap/(width*height))));
    if(dust){dust.drop(title);dust=null;title.classList.remove('gather')}
    measure();
  }
  function motion(off){

    if(off&&(opening||formation))cancelOpening();
    reduced=off;
    document.documentElement.classList.toggle('paused',off);
    const action=off?'Resume motion':'Pause motion';
    pause.title=action;pause.setAttribute('aria-label',action);
    pause.querySelector('path').setAttribute('d',off?'M7 4l12 8-12 8z':'M7 5h3v14H7zM14 5h3v14h-3z');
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

    if(scrollY<height||scrollY>limitY-height)G?.lean(event.clientX/width*2-1,1-event.clientY/height*2);
  },{passive:true});
  canvas.onpointerdown=event=>{
    if(reduced)return;

    G?.ring(1.15);
    if(!G?.gl){
      const pulse=document.createElement('i');
      pulse.className='pulse';
      pulse.style.left=event.clientX+'px';
      pulse.style.top=event.clientY+'px';
      sky.append(pulse);
      setTimeout(()=>pulse.remove(),940);
    }
    if(event.button||!G||!event.isPrimary)return;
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
      const lettering=words();if(lettering)dust=lettering;
      const heads=new IntersectionObserver(entries=>{
        for(const entry of entries) {
          if(!entry.isIntersecting)continue;
          const h=entry.target;
          heads.unobserve(h);
          if(reduced||!lettering||document.hidden)continue;
          h.classList.add('assemble');
          lettering.show(h,true);
          setTimeout(()=>{h.classList.remove('assemble');lettering.forget(h)},1900);
        }
      },{threshold:.72});
      all('.wrap h2,#contact h2').forEach(el=>heads.observe(el));
    }
  }});
  if(G){
    ready=false;resize();motion(reduced);
    addEventListener('pressed',()=>{if(!reduced)G.ring(1.6)});
  }
})();
