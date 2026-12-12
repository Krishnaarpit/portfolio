(() => {
  // On an actual refresh, return to the landing view instead of restoring a section hash.
  history.scrollRestoration = 'manual';
  const navigationEntry = performance.getEntriesByType('navigation')[0];
  if (navigationEntry?.type === 'reload' && location.hash) {
    history.replaceState(null, '', `${location.pathname}${location.search}`);
    scrollTo(0, 0);
  }
  if (navigationEntry?.type === 'reload') {
    addEventListener('pageshow', () => scrollTo({ top: 0, behavior: 'auto' }), { once: true });
  }
  const loader = document.querySelector('.loader'), bar = document.querySelector('.loader i');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now(), duration = reduced ? 0 : 1150;
  function load(now) {
    const p = Math.min(1, (now - start) / duration);
    bar.style.width = `${(1 - (1 - p) ** 3) * 100}%`;
    if (p < 1 && !reduced) requestAnimationFrame(load);
    else setTimeout(() => { loader.classList.add('done'); document.body.classList.add('ready'); }, reduced ? 0 : 160);
  }
  requestAnimationFrame(load);

  document.querySelectorAll('.section-label').forEach(label => label.classList.add('reveal'));
  const items = document.querySelectorAll('.reveal');
  if (!reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); }
    }), { threshold: .14, rootMargin: '0px 0px -40px' });
    items.forEach(item => observer.observe(item));
  } else items.forEach(item => item.classList.add('visible'));

  const nav = document.querySelector('.nav'), menu = document.querySelector('.menu');
  menu.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  const shell = document.querySelector('.nav-shell'), sections = [...document.querySelectorAll('main section[id]')];
  const links = [...nav.querySelectorAll('a')]; let queued = false;
  function syncNav() {
    shell.classList.toggle('scrolled', scrollY > 10);
    let current = sections[0]; const marker = scrollY + innerHeight * .4;
    sections.forEach(section => { if (section.offsetTop <= marker) current = section; });
    links.forEach(a => a.classList.toggle('active', a.hash === `#${current.id}`)); queued = false;
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(syncNav); } }, { passive: true });
  addEventListener('resize', syncNav); syncNav();
  // Load the small motion layer without coupling cursor effects to touch screens.
  const motionStyles = document.createElement('link');
  motionStyles.rel = 'stylesheet'; motionStyles.href = 'motion.css'; document.head.append(motionStyles);
  const progress = document.createElement('div');
  progress.className = 'scroll-progress'; progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<i></i>'; document.body.append(progress);
  const progressBar = progress.firstElementChild;
  let progressQueued = false;
  function syncProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    progressQueued = false;
  }
  addEventListener('scroll', () => { if (!progressQueued) { progressQueued = true; requestAnimationFrame(syncProgress); } }, { passive: true });
  addEventListener('resize', syncProgress); syncProgress();

  if (!reduced && matchMedia('(pointer:fine)').matches) {
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, frame = 0;
    const dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cursor-dot'; ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
    dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    document.body.append(dot, ring);
    document.body.classList.add('cursor-active');
    const moveCursor = e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; if (!frame) frame = requestAnimationFrame(follow); };
    function follow() {
      rx += (x - rx) * .16; ry += (y - ry) * .16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      if (Math.abs(x-rx) + Math.abs(y-ry) > .2) frame = requestAnimationFrame(follow); else frame = 0;
    }
    addEventListener('pointermove', moveCursor, { passive: true });
    addEventListener('pointerleave', () => document.body.classList.remove('cursor-active'));
    addEventListener('pointerenter', () => document.body.classList.add('cursor-active'));
    document.querySelectorAll('a,button').forEach(el => {
      el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // Cascade project and timeline reveals as they enter the viewport.
  document.querySelectorAll('.projects .project, .skill-list article, .timeline article').forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${(index % 5) * 90}ms`);
  });
  if (!reduced) {
    const heroArt = document.querySelector('.hero-art'); let parallaxQueued = false;
    const parallax = () => {
      const amount = Math.min(scrollY, innerHeight) * -.12;
      heroArt.style.translate = `0 ${amount}px`;
      parallaxQueued = false;
    };
    addEventListener('scroll', () => { if (!parallaxQueued) { parallaxQueued = true; requestAnimationFrame(parallax); } }, { passive: true });
  }
})();
