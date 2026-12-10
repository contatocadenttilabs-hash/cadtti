'use strict';

document.querySelectorAll('[data-service-carousel]').forEach(carousel => {
  const slides = [...carousel.querySelectorAll('[data-example]')];
  const dots = [...carousel.querySelectorAll('.service-example-dots span')];
  const caption = carousel.querySelector('[data-example-caption]');
  const position = carousel.querySelector('[data-example-position]');
  const controls = carousel.querySelector('.service-example-controls');
  let current = 0;
  let touchStart;

  function showSlide(step) {
    slides[current].hidden = true;
    dots[current].removeAttribute('data-current');
    current = (current + step + slides.length) % slides.length;
    slides[current].hidden = false;
    dots[current].setAttribute('data-current', '');
    caption.textContent = slides[current].dataset.example;
    position.textContent = `Exemplo ${current + 1} de ${slides.length}`;
    carousel.setAttribute('data-carousel-ready', '');
  }

  controls.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => showSlide(Number(button.dataset.step)));
  });

  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showSlide(event.key === 'ArrowRight' ? 1 : -1);
  });

  carousel.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('button')) return;
    touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  carousel.addEventListener('pointerup', event => {
    if (touchStart?.id !== event.pointerId) return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      showSlide(deltaX < 0 ? 1 : -1);
    }
  });

  carousel.addEventListener('pointercancel', event => {
    if (touchStart?.id === event.pointerId) touchStart = undefined;
  });

  controls.hidden = false;
});
