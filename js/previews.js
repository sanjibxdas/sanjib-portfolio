// One silent preview at a time. Full reels load only in the viewer.
(() => {
  const rail = document.querySelector('.pieces');
  const items = [...rail.querySelectorAll('.piece')];
  const touch = matchMedia('(max-width:800px), (hover:none)');
  const ratios = new Map();
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.className = 'sample';
  video.setAttribute('aria-hidden', 'true');
  let current, hovered, timer;

  function stop() {
    clearTimeout(timer);
    if (!current) return;
    current.classList.remove('playing');
    current = null;
    video.pause();
    video.remove();
    video.removeAttribute('src');
    video.load();
  }

  function nearest() {
    let best = null;
    let distance = Infinity;
    for (const item of items) {
      if (!(ratios.get(item) >= .55)) continue;
      const rect = item.getBoundingClientRect();
      const offset = Math.abs(rect.left + rect.width / 2 - innerWidth / 2);
      if (offset < distance) {
        best = item;
        distance = offset;
      }
    }
    return best;
  }

  function update() {
    clearTimeout(timer);
    if (document.hidden || document.documentElement.classList.contains('paused') ||
        navigator.connection?.saveData || document.querySelector('dialog[open]')) {
      stop();
      return;
    }
    const target = touch.matches ? nearest() : hovered;
    if (target === current) return;
    stop();
    if (!target || !ratios.get(target)) return;
    timer = setTimeout(() => {
      current = target;
      const filename = target.dataset.url.split('/').pop();
      target.querySelector('.photo').append(video);
      video.src = 'previews/' + filename;
      video.play().catch(() => {
        if (current === target && video.paused) stop();
      });
    }, touch.matches ? 140 : 75);
  }

  video.onplaying = () => current?.classList.add('playing');
  video.ontimeupdate = () => {
    if (current && video.duration) current.style.setProperty('--played', video.currentTime / video.duration);
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) ratios.set(entry.target, entry.intersectionRatio);
    update();
  }, {threshold:[0,.55,.85]});
  for (const item of items) {
    observer.observe(item);
    item.onpointerenter = () => {hovered = item; update()};
    item.onpointerleave = () => {hovered = null; update()};
  }
  rail.addEventListener('scroll', update, {passive:true});
  touch.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  document.addEventListener('motionchange', update);
  const dialogs = new MutationObserver(update);
  document.querySelectorAll('dialog').forEach(el => dialogs.observe(el, {attributeFilter:['open']}));
})();
