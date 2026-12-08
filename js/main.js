import './config.js';

(() => {
  'use strict';
  const config = window.PEDRO_M_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro = $('#intro');
  const skip = $('#intro-skip');
  const menu = $('#menu');
  const toggle = $('.menu-toggle');
  const closeMenu = () => { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Abrir menu'); };
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeMenu(); if (!intro.hidden) finishIntro(); } });
  window.matchMedia('(min-width: 721px)').addEventListener('change', closeMenu);
  let introTimer;
  let exiting = false;
  function finishIntro() {
    if (intro.hidden || exiting) return;
    exiting = true;
    clearTimeout(introTimer);
    intro.classList.add('is-leaving');
    intro.setAttribute('aria-hidden','true');
    skip.tabIndex = -1;
    if (document.activeElement === skip) $('.skip-link').focus({preventScroll:true});
    setTimeout(() => { intro.hidden = true; }, 700);
    if (config.intro?.oncePerSession) { try { sessionStorage.setItem('pedro-m-intro-v9','seen'); } catch (_) {} }
  }
  let seen = false;
  try { seen = sessionStorage.getItem('pedro-m-intro-v9') === 'seen'; } catch (_) {}
  if (config.intro?.enabled && !reducedMotion && !(seen && config.intro.oncePerSession) && !location.hash) {
    intro.hidden = false;
    intro.setAttribute('aria-hidden','false');
    skip.tabIndex = 0;
    introTimer = setTimeout(finishIntro, Math.min(5000, Math.max(0, Number(config.intro.duration) || 2100)));
    skip.addEventListener('click', finishIntro);
    // Se a pessoa começar a navegar pelo teclado, não a bloqueie com a abertura.
    document.addEventListener('focusin', e => { if (!intro.contains(e.target)) finishIntro(); });
  }
  const grid = $('#category-grid');
  (config.categories || []).forEach((category, index) => {
    const card = document.createElement('a');
    card.className = 'category reveal';
    card.href = '#contato';
    card.setAttribute('aria-label', `Consultar ${category.name}`);
    if (category.image) {
      const photo = document.createElement('img');
      photo.src = category.image; photo.alt = ''; photo.loading = 'lazy';
      photo.addEventListener('error', () => photo.remove());
      card.append(photo);
    }
    const number = document.createElement('span'); number.className = 'category-index'; number.textContent = String(index+1).padStart(2,'0');
    const mark = document.createElement('span'); mark.className = 'category-mark'; mark.setAttribute('aria-hidden','true');
    const bottom = document.createElement('div'); bottom.className = 'category-bottom';
    const copy = document.createElement('div');
    const title = document.createElement('h3'); title.textContent = category.name;
    const description = document.createElement('small'); description.textContent = category.description;
    const arrow = document.createElement('span'); arrow.className = 'category-arrow'; arrow.textContent = '↗'; arrow.setAttribute('aria-hidden','true');
    copy.append(title, description); bottom.append(copy, arrow); card.append(number, mark, bottom); grid.append(card);
    card.addEventListener('click', () => {
      if (validPhone) $('#whatsapp-link').href = whatsappUrl(`Olá! Gostaria de consultar a categoria ${category.name} da Pedro M.`);
    });
  });
  const phone = String(config.whatsapp || '').replace(/\D/g,'');
  const validPhone = /^[1-9]\d{9,14}$/.test(phone);
  const whatsappUrl = message => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  if (validPhone) {
    ['#whatsapp-link','#whatsapp-float'].forEach(selector => { const link = $(selector); link.href = whatsappUrl(config.whatsappMessage || 'Olá!'); link.target = '_blank'; link.rel = 'noopener noreferrer'; link.hidden = false; });
    $('#contact-pending').hidden = true;
  }
  if (config.instagram) {
    try { const url = new URL(config.instagram); if (url.protocol === 'https:' && ['instagram.com','www.instagram.com'].includes(url.hostname)) { const link = $('#instagram-link'); link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.hidden = false; } } catch (_) {}
  }
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.remove('is-pending'); entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(element => { if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add('is-pending'); observer.observe(element); });
  }
  $('#year').textContent = new Date().getFullYear();
})();
