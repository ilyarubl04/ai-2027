// Only the public GA measurement ID belongs here. No advertising data or form values.
(() => {
  'use strict';
  const id = 'G-ZLB8NSSR1G';
  const site = 'https://ilyarubl04.github.io/ai-2027/';
  if (location.origin + location.pathname.replace(/index\.html$/, '') !== site) return;
  const byId = id => document.getElementById(id);
  const box = byId('measurement'), settings = byId('measure-settings');
  const no = byId('measure-no'), yes = byId('measure-yes');
  const pref = 'ir27.analytics.v1', disable = 'ga-disable-' + id;
  const cookiePrefix = 'ir27';
  const opts = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  const once = new Set();
  let enabled = false, attached = false, choice = '';
  try { choice = localStorage.getItem(pref) || ''; } catch {}
  const tags = new URLSearchParams(location.search);
  const qa = tags.get('utm_source') === 'qa' && tags.get('utm_medium') === 'test'
             && tags.get('utm_campaign') === 'essay_2027';
  // Pass only campaign fields used by this project. Exclude query strings, hashes and referrers.
  const page = new URL(site);
  const allowed = {
    utm_source:/^(instagram|qa|telegram|youtube|tiktok)$/,
    utm_medium:/^(direct|test|social|organic|story|stories|bio|profile|reels)$/,
    utm_campaign:/^essay_2027$/,
    utm_content:/^(?:(?:reels?|stories|story|carousel|post|bio|test|video|dm|profile|live)(?:_[a-z0-9]{1,16}){0,3}|direct)$/
  };
  for (const [key, format] of Object.entries(allowed)) {
    const value = tags.get(key);
    if (value && format.test(value)) page.searchParams.set(key, value);
  }
  function gtag(){ window.dataLayer.push(arguments); }
  function send(name, fields = {}, key = name) {
    if (!enabled || window[disable] || once.has(key)) return;
    once.add(key);
    gtag('event', name, {send_to:id, ...fields, ...(qa ? {debug_mode:true} : {})});
  }
  // Per opening, in memory only. Report thresholds, never raw times or text.
  let resetReading = () => {};
  function observeReading() {
    const chapters = Array.from(document.querySelectorAll('article .chapter'))
      .filter(c => /^ch(?:[0-9]|10)$/.test(c.id));
    const last = byId('ch10')?.querySelector(':scope > p:last-of-type');
    const qualified = new Set(), videos = Array.from(document.querySelectorAll('video'));
    let current = '', since = 0, prev = 0, atEnd = 0;
    function clear() { current = ''; since = prev = atEnd = 0; }
    resetReading = () => { clear(); qualified.clear(); };
    window.addEventListener('blur', clear);
    window.addEventListener('pagehide', clear);
    document.addEventListener('visibilitychange', clear);
    document.addEventListener('click', e => {
      if (!enabled) return;
      if (e.target.closest('[data-popup]')) clear();
      const link = e.target.closest('#index a[data-nav]');
      if (!link) return;
      clear();
      const chapter = chapters.find(c => '#' + c.id === link.getAttribute('href'));
      if (chapter) send('essay_toc_click', {chapter_id:chapter.id}, 'toc_' + chapter.id);
    }, true);
    setInterval(() => {
      if (!enabled || document.hidden || !document.hasFocus() || byId('reader').open ||
          videos.some(v => v.controls && !v.paused && !v.ended)) return clear();
      const t = performance.now(), h = innerHeight;
      const section = chapters.find(c => {
        const r = c.getBoundingClientRect();
        const visible = Math.min(h, r.bottom) - Math.max(0, r.top);
        return r.height > 0 && r.top <= h/2 && r.bottom > h/2 &&
          visible >= 0.5 * Math.min(h, r.height);
      });
      if (!section) return clear();
      const id = section.id;
      if (current !== id || t - prev > 1000) {
        current = id;
        since = t;
        atEnd = 0;
      }
      prev = t;
      const dwell = t - since;
      if (dwell >= 2000) send('essay_chapter_view', {chapter_id:id}, 'view_' + id);
      if (dwell >= 15000 && !qualified.has(id)) {
        qualified.add(id);
        send('essay_chapter_engaged', {chapter_id:id}, 'engaged_' + id);
      }
      const bottom = id === 'ch10' && last ? last.getBoundingClientRect().bottom : Infinity;
      if (bottom < 0.5*h || bottom > 0.95*h) { atEnd = 0; return; }
      if (!atEnd) atEnd = t;
      if (t - atEnd >= 2000 && Array.from({length:10}, (_, i) => 'ch' + (i+1))
        .every(code => qualified.has(code))) send('essay_complete');
    }, 500);
  }
  function observe() {
    observeReading();
    let frame = 0;
    const depth = () => {
      frame = 0;
      if (!enabled || document.hidden || byId('reader').open) return;
      const available = document.documentElement.scrollHeight - innerHeight;
      if (available <= 0 || scrollY < 1) return;
      const ratio = 100 * scrollY / available;
      for (const p of [25,50,75,90]) if (ratio >= p) send('essay_depth_' + p);
    };
    window.addEventListener('scroll', () => {
      if (enabled && !frame) frame = requestAnimationFrame(depth);
    }, {passive:true});
    document.addEventListener('input', e => {
      if (e.target.matches('#r0,#r1,#r2')) send('essay_calculator');
    });
    document.addEventListener('click', e => {
      if (e.target.closest('[data-quiz]')) send('essay_quiz');
      if (e.target.closest('a.write[href="https://ig.me/m/ilyharub"]')) send('essay_mentor_click');
    }, true);
    document.querySelectorAll('section.film video').forEach(video => {
      const film = video.closest('.film'), code = film.id, play = film.querySelector('.play');
      const names = {film1:'studio', film2:'learning', film3:'assistant'};
      const fields = {video_title:names[code]};
      let started = false;
      video.addEventListener('playing', () => {
        // The cover silently samples part of each clip. Only manual activation exposes controls.
        if (!enabled || !video.controls || !play.hidden) return;
        started = true;
        send('essay_video_play', fields, 'play_' + code);
      });
      video.addEventListener('ended', () => {
        if (started) send('essay_video_end', fields, 'end_' + code);
      });
    });
  }
  function start() {
    if (enabled) return;
    enabled = true;
    window[disable] = false;
    if (attached) { gtag('consent','update',{...opts,analytics_storage:'granted'}); return; }
    attached = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent','default',{...opts,analytics_storage:'denied'});
    gtag('consent','update',{...opts,analytics_storage:'granted'});
    const config = {
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
      page_location:page.href, page_referrer:'', cookie_prefix:cookiePrefix,
      cookie_path:'/ai-2027/', cookie_domain:'none', cookie_flags:'SameSite=Lax;Secure',
      cookie_expires:15552000, ...(qa ? {debug_mode:true} : {})
    };
    // Apply privacy fields before the Google tag initialises its default destination.
    gtag('set', config);
    gtag('js', new Date());
    gtag('config', id, config);
    send('page_view', {page_location:page.href, page_referrer:'', page_title:document.title});
    observe();
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function stop() {
    resetReading();
    enabled = false;
    window[disable] = true;
    if (attached) gtag('consent','update',{...opts,analytics_storage:'denied'});
    try {
      for (const pair of document.cookie.split(';')) {
        const name = pair.split('=')[0].trim();
        if (!/^ir27_+ga(?:_|$)/.test(name)) continue;
        for (const path of ['/ai-2027/','/ai-2027','/'])
          document.cookie = name + '=; Path=' + path + '; Max-Age=0; Secure; SameSite=Lax';
      }
    } catch {}
  }
  function apply(value) {
    choice = value;
    const wasOpen = !box.hidden && box.contains(document.activeElement);
    box.hidden = true;
    settings.hidden = false;
    settings.textContent = 'Аналитика' + (choice === 'yes-v2' ? ' включена' : ' выключена');
    settings.setAttribute('aria-expanded','false');
    if (wasOpen && box.parentElement.id === 'measure-bottom') settings.focus({preventScroll:true});
    if (choice === 'yes-v2') start(); else stop();
  }
  function decide(value) {
    try { localStorage.setItem(pref,value); } catch {}
    apply(value);
  }
  yes.onclick = () => decide('yes-v2');
  no.onclick = () => decide('no');
  settings.onclick = () => {
    if (!box.hidden && box.parentElement.id === 'measure-bottom') {
      box.hidden = true;
      settings.setAttribute('aria-expanded','false');
      return;
    }
    byId('measure-bottom').append(box);
    no.setAttribute('aria-pressed',choice === 'no');
    yes.setAttribute('aria-pressed',choice === 'yes-v2');
    box.hidden = false;
    settings.setAttribute('aria-expanded','true');
    box.focus({preventScroll:true});
    box.scrollIntoView({block:'center',behavior:'instant'});
  };
  window.addEventListener('storage', e => {
    if (e.key === pref || e.key === null) apply(e.newValue === 'yes-v2' ? 'yes-v2' : 'no');
  });
  // Opening the page never loads Google until a reader has opted in.
  settings.hidden = false;
  if (choice === 'yes-v2' || choice === 'no') apply(choice);
  else {window[disable] = true;box.hidden = false;}
})();
