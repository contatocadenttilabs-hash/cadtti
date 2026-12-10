'use strict';

const serviceExampleDelay = 8000;
const serviceExampleMotion = matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('[data-service-carousel]').forEach(carousel => {
  const track = carousel.querySelector('.service-example-track');
  const slides = [...track.querySelectorAll('[data-example]')];
  const dots = [...carousel.querySelectorAll('.service-example-dots span')];
  const caption = carousel.querySelector('[data-example-caption]');
  const status = carousel.querySelector('[data-example-status]');
  const controls = carousel.querySelector('.service-example-controls');
  const playback = controls.querySelector('button');
  let current = 0;
  let playing = !serviceExampleMotion.matches;
  let inView = !('IntersectionObserver' in window);
  let hovered = false;
  let timer;
  let drag;
  let finishAnimation;

  function slideIndex(step) {
    return (current + step + slides.length) % slides.length;
  }

  function renderSlides() {
    const positions = [];
    positions[slideIndex(-1)] = 'previous';
    positions[current] = 'current';
    positions[slideIndex(1)] = 'next';
    slides.forEach((slide, index) => {
      const position = positions[index];
      slide.hidden = !position;
      if (position) slide.dataset.position = position;
      else slide.removeAttribute('data-position');
      slide.setAttribute('aria-hidden', String(index !== current));
      dots[index].toggleAttribute('data-current', index === current);
    });
    caption.textContent = slides[current].dataset.example;
  }

  function schedule() {
    clearTimeout(timer);
    const keyboardFocus = carousel.matches(':focus-visible') || playback.matches(':focus-visible');
    if (playing && inView && !document.hidden && !hovered && !drag && !finishAnimation && !keyboardFocus) {
      timer = setTimeout(() => move(1), serviceExampleDelay);
    }
  }

  function move(step, offset = 0, announce = false) {
    finishAnimation?.();
    clearTimeout(timer);
    const end = -step * track.clientWidth;
    let animation;
    function finish() {
      track.style.removeProperty('transform');
      animation?.cancel();
      finishAnimation = undefined;
      if (step) {
        current = slideIndex(step);
        renderSlides();
        if (announce) status.textContent = `${caption.textContent}. Exemplo ${current + 1} de ${slides.length}.`;
      }
      schedule();
    }

    if (serviceExampleMotion.matches || end === offset || typeof track.animate !== 'function') {
      finish();
      return;
    }
    animation = track.animate(
      [{ transform: `translateX(${offset}px)` }, { transform: `translateX(${end}px)` }],
      { duration: 320, easing: 'cubic-bezier(.22,.72,.25,1)', fill: 'forwards' }
    );
    finishAnimation = finish;
    animation.onfinish = finish;
  }

  function setPlayback(enabled) {
    playing = enabled;
    playback.toggleAttribute('data-playing', playing);
    const label = playing ? 'Pausar rolagem automática' : 'Iniciar rolagem automática';
    playback.setAttribute('aria-label', label);
    playback.title = label;
    schedule();
  }

  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    finishAnimation?.();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: 0, active: false };
    track.setPointerCapture(event.pointerId);
    schedule();
  });

  track.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active && (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy))) return;
    drag.active = true;
    const width = track.clientWidth;
    drag.offset = Math.max(-width, Math.min(width, dx));
    track.style.transform = `translateX(${drag.offset}px)`;
    carousel.setAttribute('data-dragging', '');
  });

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { active, offset } = drag;
    drag = undefined;
    carousel.removeAttribute('data-dragging');
    if (!active) {
      schedule();
      return;
    }
    const threshold = Math.min(76, Math.max(34, track.clientWidth * .17));
    const step = event.type === 'pointerup' && Math.abs(offset) >= threshold ? -Math.sign(offset) : 0;
    move(step, offset, step !== 0);
  }

  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('lostpointercapture', endDrag);
  track.addEventListener('dragstart', event => event.preventDefault());

  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  carousel.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    schedule();
  });

  carousel.addEventListener('keydown', event => {
    if (drag || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1, 0, true);
  });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .5;
      schedule();
    }, { threshold: .5 });
    observer.observe(carousel);
  }

  playback.addEventListener('click', () => setPlayback(!playing));
  serviceExampleMotion.addEventListener('change', () => setPlayback(!serviceExampleMotion.matches));
  carousel.tabIndex = 0;
  renderSlides();
  controls.hidden = false;
  setPlayback(playing);
});

document.querySelector('#service-examples-instructions').hidden = false;
