/* ============================================================
   Estate Lookup Interiors — script.js v2
   Mobile nav · GSAP animations · 3D hover · Form · Filters
   ============================================================ */

'use strict';

/* ─── Utilities ─────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const isTouch = () => window.matchMedia('(pointer: coarse)').matches;
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Mobile Navigation ─────────────────────────────────────── */
(function initNav() {
  const toggle = qs('#menuToggle');
  const nav    = qs('#siteNav');
  if (!toggle || !nav) return;

  function closeNav() {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  function openNav() {
    toggle.setAttribute('aria-expanded', 'true');
    nav.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    isOpen ? closeNav() : openNav();
  });

  // Close nav when any link is clicked
  qsa('a', nav).forEach(link => link.addEventListener('click', closeNav));

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeNav();
  });

  // Close on backdrop click (outside nav)
  document.addEventListener('click', e => {
    if (nav.classList.contains('is-open') &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)) {
      closeNav();
    }
  });
})();

/* ─── Sticky Header Scroll Shadow ──────────────────────────── */
(function initHeaderScroll() {
  const header = qs('.site-header');
  if (!header) return;

  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle('scrolled', !entry.isIntersecting),
    { rootMargin: '-80px 0px 0px 0px', threshold: 0 }
  );

  // Observe the topline bar as proxy for "scrolled past top"
  const topline = qs('.topline');
  if (topline) observer.observe(topline);
})();

/* ─── Active Nav Link Highlight ────────────────────────────── */
(function initActiveNav() {
  const path    = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = qsa('.site-nav a, .footer-nav a');
  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    const linkPage = href.split('/').pop().split('#')[0] || 'index.html';
    if (linkPage === path && !href.includes('#')) {
      link.classList.add('active');
    }
  });
})();

/* ─── Slip: a paper note with a studio stamp ────────────────── */
const slip = (() => {
  const el = document.createElement('div');
  el.className = 'slip';
  el.popover = 'manual';
  el.setAttribute('role', 'status');
  el.innerHTML = '<b></b><p></p>';
  document.body.append(el);
  let timer;
  return (stamp, text) => {
    clearTimeout(timer);
    if (el.matches(':popover-open')) el.hidePopover();
    qs('b', el).textContent = stamp;
    qs('p', el).textContent = text;
    el.showPopover();
    timer = setTimeout(() => el.hidePopover(), 4200);
  };
})();

/* ─── Projects ──────────────────────────────────────────────── */
const PHOTO = 'https://images.unsplash.com/photo-';
const PROJECTS = [
  { id: 'jodhpur-park', name: 'Jodhpur Park Residence', space: '3 BHK apartment', place: 'Kolkata', year: '2024', type: 'Home interior', img: 'https://images.homify.com/image/upload/c_crop,h_375,q_auto,w_1280,x_0,y_180/v1519199725/p/photo/image/2444864/IMG-20180106-WA0004.jpg', text: 'A 3 BHK apartment with deep green accents, warm ivory walls and a material palette chosen for longevity and character.' },
  { id: 'kolkata-home', name: 'Contemporary Kolkata Home', space: 'Living and dining', place: 'Kolkata', year: '2024', type: 'Home interior', img: `${PHOTO}1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=86`, text: 'Open-plan living and dining space defined by layered textures: linen, raw wood and brushed brass throughout.' },
  { id: 'warm-kitchen', name: 'Warm Modular Kitchen', space: 'Modular kitchen', place: 'Kolkata', year: '2023', type: 'Modular kitchen', img: `${PHOTO}1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1600&q=86`, text: 'A practical, warm kitchen with custom-built cabinetry, quartz countertops and integrated appliance zones.' },
  { id: 'workspace', name: 'Corporate Workspace', space: 'Office, 4,000 sq ft', place: 'Pan-India', year: '2023', type: 'Commercial interior', img: `${PHOTO}1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=86`, text: 'A workspace designed to balance focus zones, collaboration areas and brand identity across a 4,000 sq ft floor plate.' },
  { id: 'master-suite', name: 'Master Suite Renovation', space: 'Bedroom', place: 'Kolkata', year: '2024', type: 'Renovation', img: `${PHOTO}1616594039964-ae9021a400a0?auto=format&fit=crop&w=1600&q=86`, text: 'A full renovation of a dated master bedroom: new wardrobes, panel walls, lighting and a custom upholstered headboard.' },
  { id: 'duplex-villa', name: 'Duplex Villa Interiors', space: 'Villa', place: 'Kolkata', year: '2023', type: 'Home interior', img: `${PHOTO}1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=86`, text: 'Full interior of a duplex villa, with ground-floor public spaces and upper-level private quarters in a cohesive material language.' },
];

/* ─── Project sheet: laid out like a drawing with a title block ─ */
(function initSheet() {
  const cards = qsa('[data-project]');
  if (!cards.length) return;

  const sheet = document.createElement('dialog');
  sheet.className = 'sheet';
  sheet.setAttribute('aria-labelledby', 'sheetName');
  sheet.innerHTML = `
    <div class="sheet-image"><img id="sheetImg" alt=""></div>
    <div class="sheet-block">
      <form method="dialog"><span id="sheetNo"></span><button aria-label="Close project">✕</button></form>
      <h2 id="sheetName" tabindex="-1"></h2>
      <p id="sheetText"></p>
      <dl>
        <div><dt>Space</dt><dd id="sheetSpace"></dd></div>
        <div><dt>Location</dt><dd id="sheetPlace"></dd></div>
        <div><dt>Year</dt><dd id="sheetYear"></dd></div>
      </dl>
      <a class="button button-dark" id="sheetTalk">Discuss a space like this <span>↗</span></a>
      <div class="sheet-turn">
        <button type="button" id="sheetPrev">← Previous</button>
        <button type="button" id="sheetNext">Next →</button>
      </div>
    </div>`;
  document.body.append(sheet);

  let at = 0;
  const show = (i, dir = 0) => {
    at = (i + PROJECTS.length) % PROJECTS.length;
    const p = PROJECTS[at];
    qs('#sheetImg').src = p.img;
    qs('#sheetImg').alt = `${p.name}, ${p.space}`;
    qs('#sheetNo').textContent = `Sheet ${String(at + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}`;
    qs('#sheetName').textContent = p.name;
    qs('#sheetText').textContent = p.text;
    qs('#sheetSpace').textContent = p.space;
    qs('#sheetPlace').textContent = p.place;
    qs('#sheetYear').textContent = p.year;
    qs('#sheetTalk').href = `contact.html?service=${encodeURIComponent(p.type)}&project=${p.id}#contactPageForm`;
    if (!prefersReducedMotion()) {
      const from = dir < 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
      qs('#sheetImg').animate([{ clipPath: from, scale: 1.12 }, { clipPath: 'inset(0)', scale: 1 }], { duration: 900, delay: dir ? 0 : 250, fill: 'backwards', easing: 'cubic-bezier(.77,0,.18,1)' });
      qsa('.sheet-block > h2, .sheet-block > p, .sheet-block dl > div', sheet).forEach((el, n) =>
        el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: (dir ? 60 : 350) + n * 60, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' }));
    }
  };
  const open = id => {
    show(PROJECTS.findIndex(p => p.id === id));
    sheet.showModal();
    qs('#sheetName').focus({ preventScroll: true });
  };

  cards.forEach(card => {
    const { id, name } = PROJECTS.find(p => p.id === card.dataset.project);
    const view = document.createElement('button');
    view.type = 'button';
    view.className = 'card-open';
    view.setAttribute('aria-label', `Open ${name}`);
    view.addEventListener('click', () => open(id));
    card.append(view);
  });

  qs('#sheetPrev').addEventListener('click', () => show(at - 1, -1));
  qs('#sheetNext').addEventListener('click', () => show(at + 1, 1));
  sheet.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1, -1);
    if (e.key === 'ArrowRight') show(at + 1, 1);
  });
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
})();

/* ─── Project brief (both enquiry forms) ────────────────────── */
(function initBrief() {
  const form = qs('#contactForm, #contactPageForm');
  if (!form) return;

  // Pre-fill from the service or project that led here
  const params = new URLSearchParams(window.location.search);
  const wanted = { residential: 'Home interior', commercial: 'Commercial interior', renovation: 'Renovation', turnkey: 'Turnkey execution' };
  const service = params.get('service');
  const option = service && [...form.elements.type.options].find(o => o.value === (wanted[service] || service));
  if (option) form.elements.type.value = option.value;
  const from = PROJECTS.find(p => p.id === params.get('project'));
  if (from) form.elements.message.value = `I'd like something in the direction of ${from.name}.`;

  const digits = v => v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  const rules = {
    name:  v => (v.trim().length > 1 ? '' : 'Your name, please'),
    phone: v => (/^[6-9]\d{9}$/.test(digits(v)) ? '' : 'A 10-digit mobile number'),
    email: v => (!v.trim() || /^\S+@\S+\.\S{2,}$/.test(v.trim()) ? '' : 'Check this address'),
  };
  const check = name => {
    const input = form.elements[name];
    if (!input) return true;
    const msg = rules[name](input.value);
    const label = input.closest('label');
    label.classList.toggle('has-note', Boolean(msg));
    if (msg) label.dataset.note = msg; else delete label.dataset.note;
    input.setAttribute('aria-invalid', Boolean(msg));
    return !msg;
  };
  Object.keys(rules).forEach(name => {
    form.elements[name]?.addEventListener('blur', () => { if (form.elements[name].value) check(name); });
    form.elements[name]?.addEventListener('input', () => { if (form.elements[name].closest('.has-note')) check(name); });
  });

  const brief = document.createElement('div');
  brief.className = 'brief';
  brief.hidden = true;
  brief.tabIndex = -1;
  form.after(brief);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const wrong = Object.keys(rules).filter(name => !check(name));
    if (wrong.length) {
      form.elements[wrong[0]].focus();
      slip('CHECK', wrong.length > 1 ? 'Two details are missing from your brief' : 'One detail is missing from your brief');
      return;
    }

    const button = qs('[type="submit"]', form);
    const was = button.innerHTML;
    button.classList.add('is-drafting');
    button.textContent = 'Drafting your brief';
    await new Promise(done => setTimeout(done, 1500));
    button.classList.remove('is-drafting');
    button.innerHTML = was;

    const d = Object.fromEntries(new FormData(form));
    const rows = [
      ['Name', d.name.trim()], ['Phone', digits(d.phone)], ['Email', d.email?.trim()], ['Project', d.type],
      ['Location', d.city?.trim()], ['Budget', d.budget], ['Notes', d.message.trim()],
    ].filter(([, v]) => v);
    const text = `Hello Estate Lookup Interiors,\n\nI'd like to discuss a project.\n${rows.map(r => r.join(': ')).join('\n')}`;

    brief.innerHTML = `
      <div class="brief-head"><p>Project brief</p><span>${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div>
      <h3></h3><dl></dl>
      <b class="brief-stamp" aria-hidden="true">Ready<br>to send</b>
      <p class="brief-next">Send it to the studio and the team will take it from there.</p>
      <div class="brief-actions">
        <a class="button button-dark" target="_blank" rel="noopener" href="https://wa.me/918697458440?text=${encodeURIComponent(text)}">Send on WhatsApp <span>↗</span></a>
        <a class="button button-outline" href="mailto:estatelookupinteriors@gmail.com?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(text)}">Send by email</a>
      </div>
      <button type="button" class="brief-edit">Edit the brief</button>`;
    qs('h3', brief).textContent = `Thank you, ${d.name.trim().split(/\s+/)[0]}.`;
    rows.slice(1).forEach(([k, v]) => {
      const div = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = k;
      dd.textContent = v;
      div.append(dt, dd);
      qs('dl', brief).append(div);
    });
    qs('.brief-edit', brief).addEventListener('click', () => { brief.hidden = true; form.hidden = false; form.elements.name.focus(); });
    form.hidden = true;
    brief.hidden = false;
    brief.focus({ preventScroll: true });
    if (brief.getBoundingClientRect().top < 90) window.scrollBy({ top: brief.getBoundingClientRect().top - 120, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    slip('READY', 'Your project brief is ready to send');
  });
})();

/* ─── Work Page Filter ──────────────────────────────────────── */
(function initWorkFilter() {
  const filterBtns = qsa('.filter-btn');
  const projects   = qsa('.project-full');
  if (!filterBtns.length || !projects.length) return;

  const count = document.createElement('p');
  count.className = 'filter-count';
  count.setAttribute('role', 'status');
  qs('.filter-bar').append(count);
  const tally = n => { count.textContent = `${n} ${n === 1 ? 'project' : 'projects'}`; };
  tally(projects.length);

  filterBtns.forEach(btn => btn.addEventListener('click', async () => {
    filterBtns.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
    const filter = btn.dataset.filter;
    const apply = () => {
      projects.forEach(p => { p.style.display = filter === 'all' || p.dataset.category === filter ? '' : 'none'; });
      tally(projects.filter(p => p.style.display !== 'none').length);
      window.ScrollTrigger?.refresh();
    };
    if (prefersReducedMotion() || !window.gsap) { apply(); return; }
    gsap.killTweensOf(projects);
    gsap.to(projects, { opacity: 0, y: -10, duration: .22, ease: 'power2.in', onComplete: () => {
      apply();
      gsap.fromTo(projects.filter(p => p.style.display !== 'none'), { opacity: 0, y: 24, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .5, stagger: .07, ease: 'power2.out' });
    } });
  }));
})();

/* ─── GSAP Animations ───────────────────────────────────────── */
(function initGSAP() {
  if (typeof gsap === 'undefined' || prefersReducedMotion()) return;

  gsap.registerPlugin(ScrollTrigger);

  /* — Hero entrance — */
  const heroCopy = qsa('.hero-copy > *');
  if (heroCopy.length) {
    gsap.set(heroCopy, { y: 48, opacity: 0 });
    gsap.set('.hero-image-main', { y: 80, opacity: 0, scale: .96 });
    gsap.set('.hero-image-small', { y: 60, opacity: 0, scale: .96 });
    gsap.set('.hero-note', { x: -28, opacity: 0 });
    gsap.set('.hero-stamp', { scale: 0, opacity: 0, rotation: -30 });

    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1.1 } });
    heroTl
      .to(heroCopy, { y: 0, opacity: 1, stagger: .09, duration: 1.1 })
      .to('.hero-image-main',  { y: 0, opacity: 1, scale: 1 },                '-=1')
      .to('.hero-image-small', { y: 0, opacity: 1, scale: 1 },                '-=.9')
      .to('.hero-note',  { x: 0, opacity: 1 },                                '-=.7')
      .to('.hero-stamp', { scale: 1, opacity: 1, rotation: 0, ease: 'back.out(1.6)' }, '-=.6');
  }

  /* — Hero parallax — */
  if (qs('.hero-image-main')) {
    gsap.to('.hero-image-main', {
      yPercent: 14, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
    gsap.to('.hero-image-small', {
      yPercent: -18, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  }

  /* — Scroll-reveal: [data-anim] elements — */
  qsa('[data-anim]').forEach((el, i) => {
    // Don't re-animate hero elements
    if (el.closest('.hero')) return;

    gsap.fromTo(el,
      { y: 36, opacity: 0 },
      {
        y: 0, opacity: 1,
        duration: .85,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  /* — Staggered grid children — */
  const grids = [
    '.statement-grid',
    '.work-grid',
    '.work-masonry',
    '.services-list',
    '.process-list',
    '.quote-grid',
    '.stats-strip',
    '.service-detail-grid',
    '.contact-info-grid',
    '.form-grid',
  ];

  grids.forEach(sel => {
    const parent = qs(sel);
    if (!parent) return;
    const children = qsa(':scope > *', parent);
    if (!children.length) return;

    gsap.fromTo(children,
      { y: 32, opacity: 0, scale: .98 },
      {
        y: 0, opacity: 1, scale: 1,
        duration: .7,
        stagger: .08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: parent,
          start: 'top 86%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  /* — Process step hover — */
  qsa('.process-step').forEach(step => {
    step.addEventListener('mouseenter', () => {
      if (isTouch()) return;
      gsap.to(step, { paddingLeft: 12, duration: .3, ease: 'power2.out' });
    });
    step.addEventListener('mouseleave', () => {
      gsap.to(step, { paddingLeft: 0, duration: .35, ease: 'power2.out' });
    });
  });

  /* — Page hero entrance — */
  const pageHero = qs('.page-hero');
  if (pageHero) {
    const els = qsa('[data-anim]', pageHero);
    gsap.set(els, { y: 32, opacity: 0 });
    gsap.to(els, { y: 0, opacity: 1, stagger: .1, duration: .9, ease: 'power3.out', delay: .1 });
  }
})();

/* ─── 3D Tilt Hover Effect ──────────────────────────────────── */
(function init3DTilt() {
  if (isTouch() || prefersReducedMotion()) return;

  const tiltEls = qsa('.project, .service-card, .statement-grid > div, .quote-card, .project-full');

  tiltEls.forEach(el => {
    el.style.transformStyle = 'preserve-3d';
    let rafId = null;

    el.addEventListener('mouseenter', () => {
      el.style.transition = 'box-shadow .3s ease';
      el.style.zIndex = '10';

      const isFeatured = el.classList.contains('featured');
      el.style.boxShadow = isFeatured
        ? '0 28px 60px rgba(23,32,28,.32), 0 8px 20px rgba(23,32,28,.2)'
        : '0 24px 56px rgba(23,32,28,.11), 0 8px 20px rgba(23,32,28,.07)';
    });

    el.addEventListener('mousemove', e => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect   = el.getBoundingClientRect();
        const cx     = rect.left + rect.width  / 2;
        const cy     = rect.top  + rect.height / 2;
        const dx     = e.clientX - cx;
        const dy     = e.clientY - cy;
        const rx     = -(dy / rect.height) * 10;
        const ry     =  (dx / rect.width)  * 10;

        el.style.transition = 'transform .08s linear';
        el.style.transform  =
          `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02, 1.02, 1.02)`;
      });
    });

    el.addEventListener('mouseleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.style.transition = 'transform .55s cubic-bezier(0.22, 1, 0.36, 1), box-shadow .45s ease';
      el.style.transform  = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      el.style.zIndex     = '';
      el.style.boxShadow  = '';
    });
  });
})();

/* ─── Button Ripple Effect ──────────────────────────────────── */
(function initRipple() {
  qsa('.button').forEach(btn => {
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';

    btn.addEventListener('click', e => {
      if (prefersReducedMotion()) return;

      const rect  = btn.getBoundingClientRect();
      const size  = Math.max(rect.width, rect.height) * 1.8;
      const x     = e.clientX - rect.left - size / 2;
      const y     = e.clientY - rect.top  - size / 2;

      const ripple = document.createElement('span');
      Object.assign(ripple.style, {
        position:     'absolute',
        borderRadius: '50%',
        width:        `${size}px`,
        height:       `${size}px`,
        left:         `${x}px`,
        top:          `${y}px`,
        background:   'rgba(255,255,255,.18)',
        transform:    'scale(0)',
        pointerEvents:'none',
        transition:   'transform .6s ease, opacity .5s ease',
        opacity:      '1',
      });

      btn.appendChild(ripple);
      requestAnimationFrame(() => {
        ripple.style.transform = 'scale(1)';
        ripple.style.opacity   = '0';
      });
      setTimeout(() => ripple.remove(), 700);
    });
  });
})();

/* ─── Smooth scroll offset for sticky header ─────────────────── */
(function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const header = qs('.site-header');
      const offset = header ? header.offsetHeight + 16 : 80;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ─── Input focus floating label micro-animation ─────────────── */
(function initFormMicro() {
  qsa('.form-input, .form-textarea, .contact-form input, .contact-form textarea').forEach(el => {
    el.addEventListener('focus', () => {
      el.closest('label')?.classList.add('label-active');
    });
    el.addEventListener('blur', () => {
      if (!el.value) el.closest('label')?.classList.remove('label-active');
    });
  });
})();
