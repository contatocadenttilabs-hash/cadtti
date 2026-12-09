(() => {
  'use strict';

  const card = document.querySelector('.story-card');
  if (!card) return;

  const slides = [...card.querySelectorAll('.story-slide')];
  if (slides.length < 2) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 6200;
  const canObserve = 'IntersectionObserver' in window;
  let index = 0;
  let timer;
  let visible = !canObserve;

  function schedule() {
    clearTimeout(timer);
    if (motion.matches || document.hidden || !visible) return;

    timer = setTimeout(() => {
      slides[index].setAttribute('aria-hidden', 'true');
      index = (index + 1) % slides.length;
      slides[index].removeAttribute('aria-hidden');
      schedule();
    }, interval);
  }

  if (canObserve) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
      schedule();
    }, {threshold: 0.45}).observe(card);
  }

  motion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  schedule();
})();
