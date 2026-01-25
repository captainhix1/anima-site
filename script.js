const slides = Array.from(document.querySelectorAll('.slide'));
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const dotsRoot = document.getElementById('dots');

const navToggle = document.getElementById('navToggle');
const mobileNav = document.getElementById('mobileNav');

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

let activeIndex = 0;
let timerId = null;
const AUTO_MS = 6000;

let lastFocusedEl = null;
let lastLightboxFocusedEl = null;
let galleryItems = [];
let lightboxIndex = 0;

function setMobileNav(open){
  if(!mobileNav || !navToggle) return;

  if(open){
    lastFocusedEl = document.activeElement;
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    navToggle.setAttribute('aria-expanded', 'true');
    const firstLink = mobileNav.querySelector('a, button');
    firstLink?.focus();
    document.body.style.overflow = 'hidden';
  }else{
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if(lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }
}

function isLightboxOpen(){
  return !!lightbox && lightbox.classList.contains('is-open');
}

function setLightbox(open){
  if(!lightbox) return;
  if(open){
    lastLightboxFocusedEl = document.activeElement;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('button')?.focus();
  }else{
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if(lastLightboxFocusedEl && typeof lastLightboxFocusedEl.focus === 'function') lastLightboxFocusedEl.focus();
  }
}

function showLightbox(index){
  if(!galleryItems.length || !lightboxImg) return;
  lightboxIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[lightboxIndex];
  lightboxImg.src = item.href;
  lightboxImg.alt = item.caption || '';
  if(lightboxCaption) lightboxCaption.textContent = item.caption || '';
}

function setActive(index){
  slides[activeIndex]?.classList.remove('is-active');
  activeIndex = (index + slides.length) % slides.length;
  slides[activeIndex].classList.add('is-active');
  updateDots();
}

function next(){ setActive(activeIndex + 1); restartTimer(); }
function prev(){ setActive(activeIndex - 1); restartTimer(); }

function restartTimer(){
  clearInterval(timerId);
  timerId = setInterval(next, AUTO_MS);
}

function buildDots(){
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Слайд ${i+1}`);
    b.addEventListener('click', () => { setActive(i); restartTimer(); });
    dotsRoot.appendChild(b);
  });
}

function updateDots(){
  [...dotsRoot.children].forEach((el, i) => {
    if(i === activeIndex) el.setAttribute('aria-current','true');
    else el.removeAttribute('aria-current');
  });
}

prevBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', next);

if(navToggle && mobileNav){
  navToggle.addEventListener('click', ()=>{
    const isOpen = mobileNav.classList.contains('is-open');
    setMobileNav(!isOpen);
  });

  mobileNav.addEventListener('click', (e)=>{
    const target = e.target;
    if(!target) return;
    if(target.matches('[data-close="true"]')){
      setMobileNav(false);
      return;
    }
    if(target.matches('a[href^="#"]')){
      setMobileNav(false);
    }
  });

  document.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape' && mobileNav.classList.contains('is-open')){
      setMobileNav(false);
    }
  });
}

// Gallery Lightbox
if(lightbox && lightboxImg){
  galleryItems = Array.from(document.querySelectorAll('[data-lightbox="gallery"]'))
    .map((a)=>{
      const caption = a.querySelector('span')?.textContent?.trim() || a.getAttribute('aria-label') || '';
      return { el: a, href: a.getAttribute('href'), caption };
    })
    .filter((x)=>!!x.href);

  galleryItems.forEach((item, i)=>{
    item.el.addEventListener('click', (ev)=>{
      ev.preventDefault();
      showLightbox(i);
      setLightbox(true);
    });
  });

  lightbox.addEventListener('click', (e)=>{
    const target = e.target;
    if(!target) return;
    if(target.matches('[data-close="true"]')){
      setLightbox(false);
    }
  });

  lightboxPrev?.addEventListener('click', ()=>showLightbox(lightboxIndex - 1));
  lightboxNext?.addEventListener('click', ()=>showLightbox(lightboxIndex + 1));

  document.addEventListener('keydown', (e)=>{
    if(!isLightboxOpen()) return;

    if(e.key === 'Escape'){
      setLightbox(false);
      return;
    }
    if(e.key === 'ArrowLeft'){
      showLightbox(lightboxIndex - 1);
    }
    if(e.key === 'ArrowRight'){
      showLightbox(lightboxIndex + 1);
    }
  });
}

buildDots();
setActive(0);
restartTimer();

// Reveal on scroll
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    }
  });
},{ threshold: .15 });

document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Smooth scroll for footer links
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', (ev)=>{
    const id = a.getAttribute('href');
    if(id && id.length > 1){
      const target = document.querySelector(id);
      if(target){
        ev.preventDefault();
        target.scrollIntoView({ behavior:'smooth', block:'start' });
      }
    }
  });
});


