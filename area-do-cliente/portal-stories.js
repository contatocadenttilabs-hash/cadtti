(() => {
  'use strict';

  const card = document.querySelector('.story-card');
  if (!card) return;

  const slides = [...card.querySelectorAll('.story-slide')];
  if (slides.length < 2) return;

  const controls = card.querySelector('.story-controls');
  const count = card.querySelector('.story-count');
  const previous = card.querySelector('.story-prev');
  const next = card.querySelector('.story-next');
  const toggle = card.querySelector('.story-toggle');
  const announcement = card.querySelector('.story-announcement');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 6200;

  let index = 0;
  let timer;
  let playing = !motionPreference.matches;
  let hovered = false;
  let keyboardFocus = false;
  let visible = !('IntersectionObserver' in window);

  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !hovered && !keyboardFocus && !document.hidden) {
      timer = setTimeout(() => show(index + 1), interval);
    }
  }

  function show(target, manual = false) {
    slides[index].setAttribute('aria-hidden', 'true');
    index = (target + slides.length) % slides.length;
    slides[index].removeAttribute('aria-hidden');
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${slides.length}`;
    if (manual) announcement.textContent = `Frase ${index + 1} de ${slides.length}. ${slides[index].textContent}`;
    schedule();
  }

  function updatePlayback() {
    const label = playing ? 'Pausar frases' : 'Retomar frases';
    card.dataset.playing = String(playing);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    schedule();
  }

  previous.addEventListener('click', () => show(index - 1, true));
  next.addEventListener('click', () => show(index + 1, true));
  toggle.addEventListener('click', () => {
    playing = !playing;
    if (playing) keyboardFocus = false;
    updatePlayback();
  });

  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  card.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || motionPreference.matches) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--story-x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--story-y', `${event.clientY - bounds.top}px`);
    card.dataset.pointer = 'true';
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    delete card.dataset.pointer;
    schedule();
  });
  card.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return;
    keyboardFocus = true;
    schedule();
  });
  card.addEventListener('focusout', event => {
    if (card.contains(event.relatedTarget)) return;
    keyboardFocus = false;
    schedule();
  });

  motionPreference.addEventListener('change', event => {
    if (event.matches) playing = false;
    updatePlayback();
  });
  document.addEventListener('visibilitychange', schedule);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
      schedule();
    }, {threshold: 0.45}).observe(card);
  }

  controls.hidden = false;
  updatePlayback();
})();
