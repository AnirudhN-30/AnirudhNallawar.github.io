function initializeNavigation() {
  const header = document.querySelector('.site-header');
  const button = document.querySelector('.menu-button');
  const links = document.querySelector('.nav-links');
  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 20);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  button.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';
  });
  links.addEventListener('click', () => {
    links.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
    button.textContent = 'Menu';
  });
}

function initializePageOrder() {
  const main = document.querySelector('#main');
  if (!main) return;
  const sections = [
    document.querySelector('#top'),
    document.querySelector('#work'),
    document.querySelector('#projects'),
    document.querySelector('#archive'),
    document.querySelector('#publications'),
    document.querySelector('#skills'),
    document.querySelector('#main > .education'),
    document.querySelector('#recognition'),
    document.querySelector('#about'),
    document.querySelector('#contact'),
  ];
  sections.filter(Boolean).forEach((section) => main.appendChild(section));

  if (window.location.hash) {
    const scrollToInitialSection = () => {
      document.querySelector(window.location.hash === '#all-projects' ? '#archive' : window.location.hash)?.scrollIntoView();
    };
    window.requestAnimationFrame(scrollToInitialSection);
    window.addEventListener('load', scrollToInitialSection, { once: true });
  }
}

function initializeReveals() {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const items = [...document.querySelectorAll(
    '#work .work-item, .featured-grid .project-tile, #publications .publication-entry, ' +
    '#skills .skill-cluster, .education-row, #recognition .work-item, #about .section-heading, #contact'
  )];
  if (motion.matches || !('IntersectionObserver' in window)) return;
  document.querySelectorAll('#work .work-item').forEach((item, index) => {
    item.style.setProperty('--reveal-x', index % 2 === 0 ? '-42px' : '42px');
    item.style.setProperty('--reveal-y', '0px');
  });
  document.querySelectorAll('.featured-grid .project-tile').forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${index * 110}ms`);
  });
  const show = (item) => {
    item.classList.add('scroll-shown');
    observer.unobserve(item);
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) show(entry.target);
    });
  }, { threshold: 0, rootMargin: '60px 0px 60px 0px' });
  items.forEach((item) => {
    // Content already on screen, including direct anchor destinations, stays visible.
    if (item.getBoundingClientRect().top < window.innerHeight) return;
    item.classList.add('scroll-reveal');
    item.addEventListener('focusin', () => show(item));
    observer.observe(item);
  });
  motion.addEventListener('change', (event) => {
    if (event.matches) {
      items.forEach((item) => item.classList.add('scroll-shown'));
      observer.disconnect();
    }
  });
}

function initializeSkillsSlider() {
  const track = document.querySelector('#skills-track');
  const tabs = [...document.querySelectorAll('[data-skill-slide]')];
  const position = document.querySelector('#skills-position');
  const section = track?.closest('.skills-section');
  if (!track || !tabs.length) return;
  let active = 0;
  let autoTimer = null;
  let sectionVisible = !('IntersectionObserver' in window);
  let pointerInside = false;
  let focusInside = false;
  let touching = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const stopAutoScroll = () => {
    window.clearTimeout(autoTimer);
    autoTimer = null;
  };

  const scheduleAutoScroll = () => {
    stopAutoScroll();
    if (reducedMotion.matches || !sectionVisible || pointerInside || focusInside || touching || document.hidden) return;
    autoTimer = window.setTimeout(() => {
      show(active + 1);
      scheduleAutoScroll();
    }, 5000);
  };

  const show = (index) => {
    active = (index + tabs.length) % tabs.length;
    track.style.transform = `translate3d(-${active * 100}%, 0, 0)`;
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === active;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });
    position.textContent = `${String(active + 1).padStart(2, '0')} — ${String(tabs.length).padStart(2, '0')}`;
    const tabsContainer = tabs[active].parentElement;
    const centeredLeft = tabs[active].offsetLeft - (tabsContainer.clientWidth - tabs[active].offsetWidth) / 2;
    tabsContainer.scrollTo({ left: Math.max(0, centeredLeft), behavior: 'smooth' });
  };

  tabs.forEach((tab) => tab.addEventListener('click', () => {
    show(Number(tab.dataset.skillSlide));
    scheduleAutoScroll();
  }));
  document.querySelector('#skills-prev')?.addEventListener('click', () => {
    show(active - 1);
    scheduleAutoScroll();
  });
  document.querySelector('#skills-next')?.addEventListener('click', () => {
    show(active + 1);
    scheduleAutoScroll();
  });

  let touchStart = 0;
  track.addEventListener('touchstart', (event) => {
    touching = true;
    touchStart = event.touches[0].clientX;
    stopAutoScroll();
  }, { passive: true });
  track.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 45) show(active + (distance < 0 ? 1 : -1));
    touching = false;
    scheduleAutoScroll();
  }, { passive: true });

  section?.addEventListener('pointerenter', () => {
    pointerInside = true;
    stopAutoScroll();
  });
  section?.addEventListener('pointerleave', () => {
    pointerInside = false;
    scheduleAutoScroll();
  });
  section?.addEventListener('focusin', () => {
    focusInside = true;
    stopAutoScroll();
  });
  section?.addEventListener('focusout', () => {
    window.setTimeout(() => {
      focusInside = section.contains(document.activeElement);
      scheduleAutoScroll();
    }, 0);
  });
  document.addEventListener('visibilitychange', scheduleAutoScroll);

  if ('IntersectionObserver' in window && section) {
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      sectionVisible = entry.isIntersecting;
      scheduleAutoScroll();
    }, { threshold: 0.2 });
    visibilityObserver.observe(section);
  }

  show(0);
  scheduleAutoScroll();
}

function initializeCustomCursor() {
  const finePointer = window.matchMedia('(pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reducedMotion.matches) return;

  const cursor = document.createElement('div');
  cursor.className = 'cursor-orbit';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor-ring"></span><span class="cursor-dot"></span>';
  document.body.appendChild(cursor);
  document.documentElement.classList.add('has-custom-cursor');

  const ring = cursor.querySelector('.cursor-ring');
  const dot = cursor.querySelector('.cursor-dot');
  let pointerX = -100;
  let pointerY = -100;
  let ringX = -100;
  let ringY = -100;

  const animate = () => {
    ringX += (pointerX - ringX) * 0.16;
    ringY += (pointerY - ringY) * 0.16;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  };

  window.addEventListener('pointermove', (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
    cursor.classList.add('is-visible');
  }, { passive: true });

  document.addEventListener('pointerover', (event) => {
    cursor.classList.toggle('is-interactive', Boolean(event.target.closest('a, button, summary, [role="button"], [role="tab"]')));
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('pointerenter', () => cursor.classList.add('is-visible'));
  window.addEventListener('blur', () => cursor.classList.remove('is-visible'));

  animate();
}

function initializeProjectRoles() {
  const tabs = [...document.querySelectorAll('[data-project-role]')];
  const panels = [...document.querySelectorAll('[data-role-panel]')];
  const container = document.querySelector('.role-project-groups');
  if (!tabs.length || !panels.length || !container) return;

  const panelFor = (role) => panels.find((panel) => panel.dataset.rolePanel === role);
  tabs.forEach((tab) => {
    const panel = panelFor(tab.dataset.projectRole);
    if (!panel) return;
    panel.id = `role-panel-${tab.dataset.projectRole}`;
    tab.setAttribute('aria-controls', panel.id);
    container.appendChild(panel);
  });

  const showRole = (role) => {
    tabs.forEach((tab) => {
      const selected = tab.dataset.projectRole === role;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel) => {
      const selected = panel.dataset.rolePanel === role;
      panel.hidden = !selected;
      if (selected) panel.classList.add('visible');
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showRole(tab.dataset.projectRole));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      showRole(next.dataset.projectRole);
    });
  });

  showRole(tabs.find((tab) => tab.classList.contains('active'))?.dataset.projectRole || tabs[0].dataset.projectRole);
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#all-projects') {
      showRole('all');
      document.querySelector('#archive').scrollIntoView();
    }
  });
  document.querySelectorAll('a[href="#all-projects"]').forEach(link => link.addEventListener('click', () => {
    showRole('all');
    document.querySelector('#archive').scrollIntoView();
  }));
}

window.addEventListener('DOMContentLoaded', () => {
  initializePageOrder();
  initializeNavigation();
  initializeReveals();
  initializeProjectRoles();
  initializeCustomCursor();
});

// Slow, bounded flight paths keep decorative drones away from text and controls.
function initializeDroneScene() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wide = window.matchMedia('(min-width: 761px)');
  const drones = [...document.querySelectorAll('.tiny-drone')];
  const animations = new Map();
  function fly(drone, from = {x: 0, y: 0}) {
    if (reduced.matches || !wide.matches || document.hidden) return;
    const to = {x: Math.random() * 22, y: Math.random() * 85};
    const animation = drone.animate([
      {transform: `translate(${from.x}px, ${from.y}px) rotate(-3deg)`},
      {transform: `translate(${to.x}px, ${to.y}px) rotate(3deg)`}
    ], {duration: 4500 + Math.random() * 3500, easing: 'ease-in-out', fill: 'forwards'});
    animations.set(drone, animation);
    animation.onfinish = () => fly(drone, to);
  }
  function restart() {
    animations.forEach(animation => animation.cancel());
    animations.clear();
    drones.forEach(drone => fly(drone));
  }
  reduced.addEventListener('change', restart);
  wide.addEventListener('change', restart);
  document.addEventListener('visibilitychange', restart);
  restart();
}
window.addEventListener('DOMContentLoaded', initializeDroneScene);

function initializePageSky() {
  if (!document.body.classList.contains('minimal-home')) return;
  const cloud = document.querySelector('.sky-cloud');
  const drone = document.querySelector('.tiny-drone');
  if (!cloud || !drone) return;
  const layer = document.createElement('div');
  layer.className = 'page-sky';
  layer.setAttribute('aria-hidden', 'true');
  const positions = [[7,12],[84,8],[31,32],[94,45],[5,68],[70,76],[40,92],[54,10],[18,52],[83,93],[58,57],[96,24]];
  positions.forEach(([x,y], index) => {
    const icon = (index % 2 === 0 ? cloud : drone).cloneNode(true);
    icon.setAttribute('class', index % 2 === 0 ? 'page-sky-cloud' : 'page-sky-drone');
    icon.style.left = `${x}%`;
    icon.style.top = `${y}%`;
    icon.style.setProperty('--sky-duration', `${22 + Math.random() * 20}s`);
    icon.style.setProperty('--sky-delay', `${-Math.random() * 30}s`);
    icon.style.setProperty('--sky-drift', `${12 + Math.random() * 24}px`);
    layer.appendChild(icon);
  });
  document.body.prepend(layer);
}
window.addEventListener('DOMContentLoaded', initializePageSky);

// Section companions share the portrait robot's simple outline style.
function initializeSectionRobots() {
  if (!document.body.classList.contains('minimal-home')) return;
  const props = {
    toolbox: '<rect x="39" y="39" width="23" height="17" rx="3"/><path d="M46 39v-5h9v5M39 46h23M49 44v5"/>',
    assembly: '<rect x="43" y="33" width="17" height="14" rx="4"/><path d="M51 33v-4M47 48v8m9-8v8M43 40h-5m22 0h5"/><circle cx="48" cy="39" r="1"/><circle cx="55" cy="39" r="1"/>',
    paper: '<path d="M38 31l13 3 13-3v23l-13 3-13-3ZM51 34v23M42 38l5 1m8 0 5-1m-18 7 5 1m8 0 5-1"/>',
    laptop: '<path d="M37 35h26l-3 18H40ZM35 56h30M46 42l-3 3 3 3m8-6 3 3-3 3"/>',
    books: '<path d="M39 43h23v7H39zM42 36h20v7H42zM37 50h25v7H37zM44 39h13M42 53h15"/>',
    trophy: '<path d="M44 30h16v10a8 8 0 0 1-16 0ZM44 33h-6v5q0 7 8 7m14-12h6v5q0 7-8 7M52 48v8m-7 0h14"/>',
    camera: '<rect x="38" y="35" width="26" height="19" rx="3"/><path d="M43 35l3-5h10l3 5"/><circle cx="51" cy="44" r="6"/><path d="M59 39h1"/>',
    wave: '<g class="robot-wave"><path d="M34 35l12-9V15m0 5 5-6m-5 6-5-6"/></g>',
    controls: '<rect x="38" y="33" width="26" height="21" rx="4"/><path d="M44 43h8m-4-4v8"/><circle cx="58" cy="41" r="2"/><path d="M56 48h4"/>',
    learning: '<path d="M38 42h25M43 36l6 6m10-6-6 6M39 34h9m8 0h9M46 46h12"/><rect x="47" y="39" width="10" height="8" rx="2"/>',
    circuit: '<rect x="39" y="32" width="24" height="24" rx="3"/><rect x="46" y="39" width="10" height="10" rx="1"/><path d="M49 35v4m5-4v4m-5 10v4m5-4v4m-12-11h4m10 0h4m-18 5h4m10 0h4"/>'
  };
  function add(selector, prop, tab = false) {
    const target = document.querySelector(selector);
    if (!target || target.querySelector('.section-robot')) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 72 68');
    svg.setAttribute('class', `section-robot${tab ? ' tab-robot' : ''}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = '<g class="companion-body"><path d="M24 11V7"/><circle cx="24" cy="5" r="2"/><rect x="12" y="13" width="24" height="19" rx="6"/><circle cx="19" cy="21" r="1.5"/><circle cx="29" cy="21" r="1.5"/><path d="M21 27h6M24 32v4"/><rect x="15" y="36" width="19" height="17" rx="4"/><path d="M20 41h9M20 53v8h-6m15-8v8h6M15 39l-6 9 7 2M34 40l6 4"/></g>' + props[prop];
    target.classList.add('has-section-robot');
    target.prepend(svg);
  }
  [['#work h2','toolbox'],['#projects h2','assembly'],['#publications h2','paper'],['#skills h2','laptop'],['.education h2','books'],['#recognition h2','trophy'],['#about h2','camera'],['#contact h2','wave']].forEach(([selector, prop]) => add(selector, prop));
  [['controls','controls'],['learning','learning'],['embedded','circuit'],['perception','camera'],['all','assembly']].forEach(([role, prop]) => add(`[data-project-role="${role}"]`, prop, true));
}
window.addEventListener('DOMContentLoaded', initializeSectionRobots);

function initializeFishingCast() {
  const robot = document.querySelector('.fishing-robot');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!robot || reduced.matches) return;
  const rod = robot.querySelector('.fishing-rod');
  const line = robot.querySelector('.fishing-line');
  const cord = line?.querySelector('path');
  const hook = robot.querySelector('.fishing-hook');
  if (!rod || !cord || !hook) return;
  const originalCord = cord.getAttribute('d');
  const originalHook = hook.getAttribute('d');
  let frame;
  let start;
  function restore() {
    cancelAnimationFrame(frame);
    rod.removeAttribute('transform');
    cord.setAttribute('d', originalCord);
    hook.setAttribute('d', originalHook);
    line.style.removeProperty('animation');
  }
  const ease = t => t * t * (3 - 2 * t);
  function cast(now) {
    if (reduced.matches || document.hidden) { restore(); return; }
    start ??= now;
    const t = Math.min((now - start) / 2200, 1);
    // Pull the rod back, cast forward, then pay out the line from its tip.
    const angle = t < .25 ? 55 * ease(t / .25)
      : t < .55 ? 55 - 67 * ease((t - .25) / .30)
      : -12 * (1 - ease((t - .55) / .45));
    const radians = angle * Math.PI / 180;
    const tipX = 111 - 86 * Math.cos(radians) + 47 * Math.sin(radians);
    const tipY = 70 - 86 * Math.sin(radians) - 47 * Math.cos(radians);
    const release = ease(Math.max(0, Math.min(1, (t - .25) / .75)));
    const length = 28 + 229 * release;
    const arc = -48 * Math.sin(Math.PI * release);
    const endX = tipX + arc;
    const endY = tipY + length;
    rod.setAttribute('transform', `rotate(${angle} 111 70)`);
    cord.setAttribute('d', `M${tipX} ${tipY} Q${tipX - 12 + arc} ${tipY + length * .32} ${endX + 2} ${tipY + length * .61} T${endX} ${endY}`);
    hook.setAttribute('d', `M${endX} ${endY}v5q0 6 5 3`);
    if (t < 1) frame = requestAnimationFrame(cast);
    else restore();
  }
  line.style.animation = 'none';
  frame = requestAnimationFrame(cast);
  reduced.addEventListener('change', () => { if (reduced.matches) restore(); });
}
window.addEventListener('DOMContentLoaded', initializeFishingCast);
