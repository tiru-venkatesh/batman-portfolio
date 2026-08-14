/* =========================================================
   NAVIGATION
   - adds a solid background to the navbar after scrolling
   - closes the mobile menu whenever a link is clicked
========================================================= */
(function initNavigation(){
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  function updateNavbarOnScroll(){
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateNavbarOnScroll, { passive: true });
  updateNavbarOnScroll();

  function toggleMenu(open){
    const shouldOpen = open ?? !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', shouldOpen);
    menuToggle.classList.toggle('open', shouldOpen);
    menuToggle.setAttribute('aria-expanded', String(shouldOpen));
  }

  menuToggle.addEventListener('click', () => toggleMenu());

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });
})();

/* =========================================================
   HERO IMAGE REVEAL
   - batman is visible by default
   - moving the cursor over the hero art opens a circular
     spotlight that reveals the portrait underneath
   - falls back to touch dragging on mobile
========================================================= */
(function initHeroReveal(){
  const heroArt = document.getElementById('heroArt');
  if (!heroArt) return;

  function setSpot(x, y){
    heroArt.style.setProperty('--mx', x + 'px');
    heroArt.style.setProperty('--my', y + 'px');
  }
  function clearSpot(){
    setSpot(-500, -500);
    heroArt.classList.remove('active');
  }

  heroArt.addEventListener('mousemove', (e) => {
    const rect = heroArt.getBoundingClientRect();
    setSpot(e.clientX - rect.left, e.clientY - rect.top);
    heroArt.classList.add('active');
  });
  heroArt.addEventListener('mouseleave', clearSpot);

  heroArt.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    const rect = heroArt.getBoundingClientRect();
    setSpot(t.clientX - rect.left, t.clientY - rect.top);
    heroArt.classList.add('active');
  }, { passive: true });
  heroArt.addEventListener('touchend', clearSpot);

  clearSpot();
})();

/* =========================================================
   BANG TRIGGER
   - clicking the crosshair button on the hero art fires a
     comic-book "BANG!" pop (stylized muzzle flash) + a
     short screen shake — pure visual, no audio
========================================================= */
(function initBangTrigger(){
  const heroArt = document.getElementById('heroArt');
  const bangBtn = document.getElementById('bangBtn');
  const bangFlash = document.getElementById('bangFlash');
  if (!heroArt || !bangBtn || !bangFlash) return;

  let firing = false;

  function clear(){
    bangFlash.classList.remove('firing');
    heroArt.classList.remove('shake');
    firing = false;
  }

  bangBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (firing) return;
    firing = true;

    bangFlash.classList.add('firing');
    heroArt.classList.add('shake');

    bangFlash.addEventListener('animationend', clear, { once: true });
    // fallback in case animationend never fires (e.g. tab loses focus)
    setTimeout(clear, 700);
  });
})();

/* =========================================================
   ARSENAL SCROLL PARALLAX
   - each weapon prop drifts vertically at its own speed as its
     parent section scrolls through the viewport — works for any
     section that contains .equip-item props, not just one
   - idle rotate/wobble comes from CSS keyframes (see style.css);
     this only ever touches translateY via `transform`, so the two
     motions layer instead of fighting each other
========================================================= */
(function initEquipmentParallax(){
  const items = document.querySelectorAll('.equip-item');
  if (!items.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // depth per prop — bigger number drifts further (feels closer to camera)
  const AMPLITUDE = {
    'equip-rifle': 75,
    'equip-smoke': 120,
    'equip-grenade': 150,
    'equip-pistol': 105
  };

  const layers = Array.from(items).map(img => ({
    el: img,
    section: img.closest('.section') || img.parentElement,
    amp: AMPLITUDE[[...img.classList].find(c => AMPLITUDE[c])] || 50
  }));

  let ticking = false;

  function update(){
    const vh = window.innerHeight || document.documentElement.clientHeight;

    layers.forEach(({ el, section, amp }) => {
      const rect = section.getBoundingClientRect();
      // -1 while the section is below the viewport, 0 when centered, 1 once it has passed above
      const progress = Math.max(-1, Math.min(1, (vh / 2 - (rect.top + rect.height / 2)) / (vh / 2 + rect.height / 2)));
      el.style.transform = `translateY(${(progress * amp).toFixed(1)}px)`;
    });
    ticking = false;
  }

  function onScroll(){
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

/* =========================================================
   SCROLL REVEAL
   - fades/slides elements with the .reveal class into view
     the first time they cross into the viewport
========================================================= */
(function initScrollReveal(){
  const targets = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || targets.length === 0) {
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
})();