import gsap from 'gsap';

// Карточку вытягивают со стола, потом меняется страница, и камера летит дальше по нити.
export function leave(go) {
  const card = document.querySelector('.card');
  if (!card || matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
  gsap.to(card, { y: -window.innerHeight * 1.1, rotation: -5, duration: 0.55, ease: 'power2.in', onComplete: go });
}
