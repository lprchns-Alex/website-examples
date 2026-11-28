const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
function closeMenu() { menuButton.setAttribute('aria-expanded', 'false'); mobileMenu.hidden = true; }
menuButton.addEventListener('click', () => { const isOpen = menuButton.getAttribute('aria-expanded') === 'true'; menuButton.setAttribute('aria-expanded', String(!isOpen)); mobileMenu.hidden = isOpen; });
mobileMenu.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileMenu.hidden) { closeMenu(); menuButton.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
window.matchMedia('(min-width:801px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

const treatmentItems = [...document.querySelectorAll('.treatment')];
const treatmentImage = document.querySelector('#treatment-image');
treatmentItems.forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    treatmentItems.forEach(other => { if (other !== item) other.open = false; });
    const name = item.querySelector('h3').textContent;
    treatmentImage.src = item.dataset.image;
    treatmentImage.alt = `${name} treatment illustration`;
    document.querySelector('#treatment-caption').textContent = name;
    document.querySelector('#treatment-counter').textContent = `${item.dataset.number} / 07`;
  });
});

const faqItems = [...document.querySelectorAll('.faq-item')];
faqItems.forEach(item => item.addEventListener('toggle', () => {
  if (item.open) faqItems.forEach(other => { if (other !== item) other.open = false; });
}));

const gallery = document.querySelector('.gallery');
const previous = document.querySelector('.gallery-prev');
const next = document.querySelector('.gallery-next');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
// Repeated slides let the visible strip loop without a jump back to the start.
const slides = [...gallery.querySelectorAll('.gallery-slide')];
const controls = document.querySelector('.clinic-controls');
const pauseButton = document.createElement('button');
pauseButton.className = 'round-button gallery-pause';
pauseButton.type = 'button';
previous.before(pauseButton);
for (let repeat = 0; repeat < 2; repeat++) {
  slides.forEach(slide => {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    gallery.append(copy);
  });
}
gallery.classList.add('gallery-loop');
let cycle = 0;
let position = 0;
let lastFrame = 0;
let visible = false;
let hovered = false;
let touching = false;
let userPaused = false;
let resumeAt = 0;
let tween = null;
function measureGallery() {
  const oldCycle = cycle;
  cycle = gallery.children[slides.length].offsetLeft - gallery.children[0].offsetLeft;
  position = cycle + (oldCycle ? ((position % oldCycle) / oldCycle) * cycle : 0);
  tween = null;
  gallery.scrollLeft = position;
}
function updatePauseButton() {
  const paused = userPaused || reduceMotion.matches;
  pauseButton.textContent = paused ? '▷' : 'Ⅱ';
  pauseButton.setAttribute('aria-label', paused ? 'Resume automatic photo scrolling' : 'Pause automatic photo scrolling');
  pauseButton.setAttribute('aria-pressed', String(paused));
  pauseButton.disabled = reduceMotion.matches;
  pauseButton.title = reduceMotion.matches ? 'Automatic scrolling disabled by reduced motion preference' : pauseButton.getAttribute('aria-label');
}
pauseButton.addEventListener('click', () => { userPaused = !userPaused; updatePauseButton(); });
reduceMotion.addEventListener('change', () => { tween = null; updatePauseButton(); });
function scrollGallery(direction) {
  const step = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
  resumeAt = performance.now() + 5000;
  position = gallery.scrollLeft;
  if (reduceMotion.matches) {
    position += direction * step;
    gallery.scrollLeft = position;
  } else {
    tween = { from: position, to: position + direction * step, start: performance.now() };
  }
}
previous.disabled = false;
next.disabled = false;
previous.addEventListener('click', () => scrollGallery(-1));
next.addEventListener('click', () => scrollGallery(1));
function manualInteraction() { tween = null; resumeAt = performance.now() + 5000; }
gallery.addEventListener('wheel', manualInteraction, { passive: true });
gallery.addEventListener('pointerdown', () => { touching = true; manualInteraction(); }, { passive: true });
window.addEventListener('pointerup', () => { if (touching) { touching = false; manualInteraction(); } }, { passive: true });
window.addEventListener('pointercancel', () => { touching = false; manualInteraction(); }, { passive: true });
gallery.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hovered = true; });
gallery.addEventListener('pointerleave', () => { hovered = false; });
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    scrollGallery(event.key === 'ArrowRight' ? 1 : -1);
  }
});
new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0.05 }).observe(gallery);
function animateGallery(now) {
  const elapsed = lastFrame ? Math.min(now - lastFrame, 40) : 0;
  lastFrame = now;
  if (cycle) {
    const focused = gallery.matches(':focus-within') || controls.matches(':focus-within');
    if (tween) {
      const progress = Math.min((now - tween.start) / 700, 1);
      const eased = (1 - Math.cos(Math.PI * progress)) / 2;
      position = tween.from + (tween.to - tween.from) * eased;
      if (progress === 1) tween = null;
    } else if (visible && !document.hidden && !userPaused && !reduceMotion.matches && !hovered && !touching && !focused && now >= resumeAt) {
      position += 32 * elapsed / 1000;
    } else {
      position = gallery.scrollLeft;
    }
    const normalized = cycle + ((position % cycle) + cycle) % cycle;
    const shift = normalized - position;
    if (tween && Math.abs(shift) > 1) { tween.from += shift; tween.to += shift; }
    position = normalized;
    gallery.scrollLeft = position;
  }
  requestAnimationFrame(animateGallery);
}
new ResizeObserver(measureGallery).observe(gallery);
measureGallery();
updatePauseButton();
requestAnimationFrame(animateGallery);
document.querySelector('#year').textContent = new Date().getFullYear();
