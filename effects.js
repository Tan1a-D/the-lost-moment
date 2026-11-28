'use strict';
(() => {
  let currentAudio = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stopAudio = () => { if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; currentAudio = null; } };
  async function play(file) {
    stopAudio();
    currentAudio = new Audio(file);
    currentAudio.volume = .55;
    await currentAudio.play();
  }
  const canvas = document.querySelector('#snow-canvas');
  const ctx = canvas.getContext('2d');
  let flakes = [], width = 0, height = 0, frame = null, last = 0;
  function resize() {
    width = innerWidth; height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio; canvas.height = height * ratio;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = reduced.matches ? 25 : Math.min(105, Math.round(width * height / 11500) + 35);
    flakes = Array.from({length: count}, (_, i) => {
      const layer = i % 3;
      return { x: Math.random() * width, y: Math.random() * height, r: [1, 1.8, 3.2][layer] * (.75 + Math.random() * .5), speed: [.32, .65, 1.2][layer], phase: Math.random() * Math.PI * 2, alpha: [.2, .32, .38][layer] };
    });
    if (reduced.matches) draw(0);
  }
  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    const step = Math.min((time - last) / 16.67 || 1, 3); last = time;
    for (const f of flakes) {
      if (!reduced.matches) {
        f.y += f.speed * step; f.x += (Math.sin(time / 2500 + f.phase) * .32 + .12) * step;
        if (f.y > height + 6) { f.y = -6; f.x = Math.random() * width; }
        if (f.x > width + 6) f.x = -6;
      }
      ctx.fillStyle = `rgba(226,237,232,${f.alpha})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    frame = !document.hidden && !reduced.matches ? requestAnimationFrame(draw) : null;
  }
  function resume() { if (frame) cancelAnimationFrame(frame); frame = null; last = 0; if (!document.hidden) draw(0); }
  resize(); resume();
  addEventListener('resize', resize, {passive: true});
  document.addEventListener('visibilitychange', resume);
  reduced.addEventListener('change', () => { resize(); resume(); });
  window.GameEffects = {play, stopAudio, reduced};
})();
