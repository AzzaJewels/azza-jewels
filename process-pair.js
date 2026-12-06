
document.querySelectorAll('.process-pair').forEach(pair => {
  const video = pair.querySelector('video');
  const buttons = Array.from(pair.querySelectorAll('[data-start]'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  let visible = false;
  let autoPaused = false;
  function sync() {
    const active = buttons.filter(b => Number(b.dataset.start) <= video.currentTime).pop();
    buttons.forEach(b => { if (b === active) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current'); });
  }
  function onVisibility() {
    if (!visible || document.hidden) {
      if (!video.paused) { autoPaused = true; video.pause(); }
    } else if (!userPaused && !reduced.matches && !video.ended && video.muted) {
      video.play().catch(() => {});
    }
  }
  video.addEventListener('pause', () => { if (!autoPaused && !video.ended) userPaused = true; autoPaused = false; });
  video.addEventListener('play', () => { userPaused = false; });
  video.addEventListener('timeupdate',sync);
  video.addEventListener('seeked',sync);
  buttons.forEach(b => b.addEventListener('click', () => {
    if (matchMedia('(max-width: 760px)').matches) video.scrollIntoView({block:'center',behavior:'auto'});
    const seek = () => { video.currentTime = Number(b.dataset.start); sync(); video.play().catch(() => {}); };
    if (video.readyState) seek(); else { video.addEventListener('loadedmetadata',seek,{once:true}); video.load(); }
  }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .55; onVisibility(); }, {threshold:[0,.55,1]}).observe(video);
    document.addEventListener('visibilitychange',onVisibility);
  }
  sync();
});
