// Shared behavior for the home page and both barber profiles.
const heroVideo = document.getElementById('hero-video');
const slides = [...document.querySelectorAll('.slide')];
let slideCur = 0, slideTimer = null;
function startSlideshow() {
  clearInterval(slideTimer);
  heroVideo.classList.add('hidden');
  slideCur = 0;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === 0));
  slideTimer = setInterval(() => {
    slideCur += 1;
    if (slideCur >= slides.length) {
      clearInterval(slideTimer);
      heroVideo.classList.remove('hidden');
      slides.forEach(slide => slide.classList.remove('active'));
      heroVideo.currentTime = 0;
      heroVideo.play().catch(startSlideshow);
    } else {
      slides.forEach((slide, i) => slide.classList.toggle('active', i === slideCur));
    }
  }, 5000);
}
if (heroVideo && slides.length) {
  heroVideo.addEventListener('ended', startSlideshow);
  heroVideo.addEventListener('error', startSlideshow);
  heroVideo.play().catch(startSlideshow);
}
const hdr = document.getElementById('hdr');
function updateHeader() { hdr.classList.toggle('scrolled', !heroVideo || window.scrollY > 80); }
window.addEventListener('scroll', updateHeader, { passive:true });
updateHeader();
const burger = document.getElementById('burger');
const mNav = document.getElementById('mobile-nav');
function closeNav() {
  burger.classList.remove('open'); mNav.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}
burger.addEventListener('click', () => {
  const open = !mNav.classList.contains('open');
  burger.classList.toggle('open', open); mNav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', e => { if (!burger.contains(e.target) && !mNav.contains(e.target)) closeNav(); });
window.addEventListener('resize', () => { if (window.innerWidth > 960) closeNav(); });
const galleryButtons = [...document.querySelectorAll('[data-lightbox]')];
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
let lbGroup = [], lbCur = 0, lbTrigger = null, savedOverflow = '';
function showLb() {
  const img = lbGroup[lbCur].querySelector('img');
  lbImg.src = img.getAttribute('src'); lbImg.alt = img.alt;
}
function openLb(button) {
  lbTrigger = button;
  lbGroup = galleryButtons.filter(item => item.dataset.lightbox === button.dataset.lightbox && getComputedStyle(item).display !== "none");
  lbCur = lbGroup.indexOf(button); showLb();
  savedOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
  lb.querySelector('.lb-close').focus();
}
function closeLb() {
  lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = savedOverflow;
  lbTrigger?.focus();
}
function lbNav(dir) { lbCur = (lbCur + dir + lbGroup.length) % lbGroup.length; showLb(); }
galleryButtons.forEach(button => button.addEventListener('click', () => openLb(button)));
lb.querySelector('.lb-close').addEventListener('click', closeLb);
lb.querySelector('.lb-prev').addEventListener('click', () => lbNav(-1));
lb.querySelector('.lb-next').addEventListener('click', () => lbNav(1));
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (lb.classList.contains('open')) closeLb(); else closeNav(); }
  if (!lb.classList.contains('open')) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); lbNav(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); lbNav(1); }
  if (e.key === 'Tab') {
    const controls = [...lb.querySelectorAll('button')], first = controls[0], last = controls[controls.length-1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
const rvEls = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold:0.08 });
  rvEls.forEach(el => io.observe(el));
} else { rvEls.forEach(el => el.classList.add('on')); }

// Touch-friendly home-page photo strips; the profile-page galleries stay unchanged.
document.querySelectorAll('.rail-controls').forEach(controls => {
  const rail = document.getElementById(controls.dataset.rail);
  const items = [...rail.querySelectorAll('[data-lightbox]')];
  const previous = controls.querySelector('[data-direction="-1"]');
  const next = controls.querySelector('[data-direction="1"]');
  const count = controls.querySelector('.rail-count');
  const offsets = () => items.map(item => item.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft);
  function update() {
    const max = rail.scrollWidth - rail.clientWidth;
    previous.disabled = rail.scrollLeft < 2;
    next.disabled = rail.scrollLeft >= max - 2;
    const index = next.disabled && max > 2 ? items.length - 1 : offsets().reduce((best, x, i, list) => Math.abs(x - rail.scrollLeft) < Math.abs(list[best] - rail.scrollLeft) ? i : best, 0);
    count.textContent = `${index + 1} / ${items.length}`;
  }
  controls.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    const positions = offsets();
    const target = Number(button.dataset.direction) > 0 ? positions.find(x => x > rail.scrollLeft + 2) : [...positions].reverse().find(x => x < rail.scrollLeft - 2);
    rail.scrollTo({ left:target ?? 0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }));
  rail.addEventListener('scroll', update, { passive:true });
  window.addEventListener('resize', update);
  update();
});

const holidayHours = document.querySelector('[data-holiday-hours-until]');
if (holidayHours && Date.now() >= Date.parse(holidayHours.dataset.holidayHoursUntil)) {
  holidayHours.remove();
  document.querySelectorAll('[data-holiday-hours-link]').forEach(link => link.remove());
}
