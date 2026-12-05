/*! UserSpy tracker v0.7 – https://www.userspy.app */
(function (w, d) {
  'use strict';
  var s = d.currentScript;
  if (!s || w.__userspy) return;
  w.__userspy = 1;
  if (w.name === 'userspy-player' || /[?&]usp_view=/.test(location.search)) {
    w.userspy = function () {};
    var docH = function () { return Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0); };
    var tell = function () { try { w.parent.postMessage({ usp: 'ready', h: docH(), w: w.innerWidth }, '*'); } catch (e) {} };
    // Cookie banners: the player frame has no storage, so the page always thinks "no consent yet" and covers itself.
    // In the player they are hidden (inline styles, so it also works with a strict CSP); the player can show them again.
    // Site owners can mark their own elements with data-userspy-hide or use the html class "userspy-view".
    try { d.documentElement.classList.add('userspy-view'); } catch (x) {}
    var cmpShow = false, cmpHit = [];
    var cmpSel = '[data-userspy-hide],#CybotCookiebotDialog,#CybotCookiebotDialogBodyUnderlay,#usercentrics-root,#usercentrics-cmp-ui,#uc-banner,' +
      '#onetrust-consent-sdk,#BorlabsCookieBox,#BorlabsCookieBoxWrap,.cmplz-cookiebanner,.cmplz-soft-cookiewall,#cookie-law-info-bar,.cky-consent-container,.cky-overlay,' +
      '#moove_gdpr_cookie_info_bar,#cookie-notice,#cmpbox,#cmpbox2,.cmpboxBG,.klaro,#real-cookie-banner,[id^="real-cookie-banner"],#iubenda-cs-banner,#cookiescript_injected,' +
      '.cc-window,.cc-banner,#cc-main,#ccc,#didomi-host,#qc-cmp2-container,#sp_message_container,.fc-consent-root,#truste-consent-track,#tarteaucitronRoot,#gdpr-cookie-message';
    var cmpWord = /cookie|consent|einwilligung|gdpr|dsgvo|tracking-banner|privacy-banner/i;
    var cmpText = /cookie|einwilligung|consent|datenschutzeinstellung|privacy settings/i;
    var setHide = function (el, on) {
      if (on) {
        if (!el.__usp) { el.__usp = 1; cmpHit.push(el); }
        if (el.style.getPropertyValue('display') !== 'none' || el.style.getPropertyPriority('display') !== 'important') el.style.setProperty('display', 'none', 'important');
      }
      else el.style.removeProperty('display');
    };
    var isCmp = function (el) {
      if (el === d.body || el === d.documentElement || !el.getBoundingClientRect) return false;
      var label = (el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' + (el.getAttribute('aria-label') || '');
      var role = el.getAttribute('role') || '', cs = w.getComputedStyle(el);
      var floats = cs.position === 'fixed' || cs.position === 'sticky' || role === 'dialog' || role === 'alertdialog';
      if (!floats) return false;
      if (cmpWord.test(label)) return true;
      var t = el.textContent || '';
      return t.length < 4000 && cmpText.test(t) && (role === 'dialog' || role === 'alertdialog' || +cs.zIndex >= 100);
    };
    var cmpScan = function () {
      if (cmpShow || !d.body) return;
      try {
        d.querySelectorAll(cmpSel).forEach(function (el) { setHide(el, true); });
        d.querySelectorAll('body > *, body > * > *, [role="dialog"], [role="alertdialog"], [aria-modal="true"]').forEach(function (el) { if (!el.__usp && isCmp(el)) setHide(el, true); });
        // modal banners often lock scrolling; the player has to scroll
        if (cmpHit.length) ['documentElement', 'body'].forEach(function (k) { if (d[k].style.getPropertyValue('overflow') !== 'auto' && w.getComputedStyle(d[k]).overflowY === 'hidden') d[k].style.setProperty('overflow', 'auto', 'important'); });
      } catch (x) {}
    };
    var scanT = 0, mo = w.MutationObserver ? new MutationObserver(function () { clearTimeout(scanT); scanT = setTimeout(cmpScan, 40); }) : null;
    var startScan = function () { cmpScan(); if (mo) { mo.observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); setTimeout(function () { mo.disconnect(); }, 15000); } };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', startScan); else startScan();

    // Replayed clicks: the player sends the visitor's clicks so menus, tabs and multi-step forms follow along.
    // Safety first: in the player nothing may leave the page – no form submits, no navigation, no POST requests or beacons.
    try {
      var of = w.fetch;
      if (of) w.fetch = function (u, o) { var mt = String((o && o.method) || (u && u.method) || 'GET').toUpperCase(); return mt === 'GET' || mt === 'HEAD' ? of.apply(this, arguments) : Promise.reject(new Error('UserSpy player')); };
      var XP = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
      if (XP) {
        var xo = XP.open, xs = XP.send;
        XP.open = function (mt) { this.__uspM = String(mt || 'GET').toUpperCase(); return xo.apply(this, arguments); };
        XP.send = function () { if (this.__uspM !== 'GET' && this.__uspM !== 'HEAD') { try { this.abort(); } catch (x) {} return; } return xs.apply(this, arguments); };
      }
      if (navigator.sendBeacon) navigator.sendBeacon = function () { return true; };
      var FP = w.HTMLFormElement.prototype;
      FP.submit = function () {}; if (FP.requestSubmit) FP.requestSubmit = function () {};
    } catch (x) {}
    d.addEventListener('submit', function (e) { e.preventDefault(); }, true);
    var replaying = false, lastY = 0, cq = [], cBusy = false;
    d.addEventListener('click', function (e) {
      if (!replaying) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a && (a.getAttribute('href') || '').charAt(0) !== '#') e.preventDefault(); // page changes come from the recording itself
    }, true);
    // the recording never contains typed text, so form checks for required fields would stop every step
    var relax = function () { try { d.querySelectorAll('[required],[pattern],[minlength]').forEach(function (el) { el.removeAttribute('required'); el.removeAttribute('pattern'); el.removeAttribute('minlength'); }); } catch (x) {} };
    var inCmp = function (x, y) {
      var hit = false;
      cmpHit.forEach(function (el) { if (!cmpShow) el.style.removeProperty('display'); });
      var t = d.elementFromPoint(x, y);
      cmpHit.forEach(function (el) { if (t && el.contains(t)) hit = true; if (!cmpShow) el.style.setProperty('display', 'none', 'important'); });
      return hit;
    };
    var doClick = function (m) {
      try { d.documentElement.style.scrollBehavior = 'auto'; } catch (x) {}
      w.scrollTo(0, +m.sy || 0);
      var x = +m.x || 0, y = +m.y || 0;
      if (inCmp(x, y)) return; // never press consent buttons in the player (that would load e.g. Google Analytics)
      var el = d.elementFromPoint(x, y);
      if (!el || el === d.documentElement || el === d.body) return;
      if (el.closest('input[type="submit"],input[type="image"],button[type="submit"],form button:not([type])')) return; // never "send" anything
      relax();
      replaying = true;
      try { el.click(); } catch (x) {}
      replaying = false;
      relax();
    };
    var back = function () { w.scrollTo(0, lastY); };
    var pump = function () {
      if (!cq.length) { cBusy = false; back(); setTimeout(back, 350); setTimeout(back, 900); return; }
      cBusy = true; doClick(cq.shift()); back();
      setTimeout(pump, cq.length ? 160 : 0); // a little time between bursts of clicks, so step animations can settle
    };
    w.addEventListener('message', function (e) {
      var m = e.data;
      if (!m || typeof m !== 'object') return;
      if (m.usp === 'click') { cq.push(m); if (!cBusy) pump(); }
      if (m.usp === 'scroll') { lastY = +m.y || 0; try { d.documentElement.style.scrollBehavior = 'auto'; } catch (x) {} w.scrollTo(0, lastY); }
      if (m.usp === 'ping') tell();
      if (m.usp === 'cmp') { cmpShow = !!m.show; if (cmpShow) cmpHit.forEach(function (el) { setHide(el, false); }); else { cmpHit.forEach(function (el) { setHide(el, true); }); cmpScan(); } tell(); }
    });
    var n = 0, iv = setInterval(function () { tell(); if (++n > 20) clearInterval(iv); }, 500);
    tell();
    return;
  }
  var key = s.getAttribute('data-key') || s.getAttribute('data-site') || '';
  // served through a first-party proxy file? then the proxy itself is the endpoint
  var api = s.getAttribute('data-api') || (/\.php$/.test(s.src.split('?')[0]) ? s.src.split('?')[0] : new URL('/c', s.src).href);
  // run work when the browser is idle, so the page itself is never slowed down (good for INP / Core Web Vitals)
  var idle = w.requestIdleCallback ? function (f) { w.requestIdleCallback(f, { timeout: 2000 }); } : function (f) { setTimeout(f, 50); };
  var ls = function (k, v) { try { if (v === undefined) return w.localStorage.getItem(k); if (v === null) w.localStorage.removeItem(k); else w.localStorage.setItem(k, v); } catch (e) { return null; } };
  var q = (w.userspy && w.userspy.q) || [];

  // opt out for the site owner: open any page with ?userspy_ignore=1 (and =0 to undo)
  var m = /[?&]userspy_ignore=(\d)/.exec(location.search);
  if (m) ls('us_ignore', m[1] === '1' ? '1' : null);
  // "do not count own visits": signed link from the dashboard (Code-Schnipsel) marks this browser; the server decides with the current setting
  var om = /[?&]userspy_own=([0-9]+\.[a-f0-9]{20}|0)(?:&|#|$)/.exec(location.search);
  if (om) ls('us_own', om[1] === '0' ? null : om[1]);
  var off = !key || ls('us_ignore') === '1' || navigator.webdriver ||
    (/^(localhost|127\.|\[::1\])/.test(location.hostname) && !s.hasAttribute('data-local'));

  var V = { lcp: 0, cls: 0, inp: 0, ttfb: 0, sent: 0 };
  var st = { tk: '', mode: '', ck: 1, t0: 0, act: 0, vis: !d.hidden, scr: 0, clicks: [], last: [], path: '', er: [] };
  // session recording: only positions, clicks, scrolling and sizes – never page content or typed text
  // recording: idle pauses longer than 3 s are squeezed to 1 s, so dt is ACTIVE time; it stops when the visit's budget (rpl, default 10 min) is used
  var R = { on: 0, tk: '', q: 0, p0: 0, ev: [], lm: 0, ls: 0, lk: 0, mx: -1, my: -1, off: 0, la: 0, left: 600000 };
  function docH() { return Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0); }
  function rec(type, a, b) {
    if (!R.on) return;
    var now = Date.now();
    if (R.la && now - R.la > 3000) R.off += now - R.la - 1000;
    R.la = now;
    var dt = now - R.p0 - R.off;
    if (dt > R.left || R.q > 400) { R.on = 0; recFlush(); return; }
    R.ev.push(b === undefined ? (a === undefined ? [dt, type] : [dt, type, a]) : [dt, type, a, b]);
    if (R.ev.length >= 300) recFlush();
  }
  function recFlush() {
    if (!R.tk || !R.ev.length) return;
    post({ t: 'rp', tk: R.tk, q: R.q++, p0: R.p0, w: w.innerWidth, h: w.innerHeight, dh: docH(), e: R.ev.splice(0, R.ev.length) });
  }
  var consent = ls('us_consent') === '1';

  function post(body, cb) {
    var data = JSON.stringify(body);
    if (!cb && navigator.sendBeacon) {
      try { if (navigator.sendBeacon(api, new Blob([data], { type: 'text/plain' }))) return; } catch (e) {}
    }
    try {
      fetch(api, { method: 'POST', body: data, keepalive: data.length < 60000, headers: { 'Content-Type': 'text/plain' }, credentials: 'omit' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (cb && j) cb(j); })['catch'](function () {});
    } catch (e) {}
  }
  function activeMs() { return st.act + (st.vis && st.t0 ? Date.now() - st.t0 : 0); }
  function scrollPct() {
    var h = Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0) - w.innerHeight;
    return h <= 0 ? 100 : Math.min(100, Math.round((w.scrollY || w.pageYOffset) / h * 100));
  }
  function flush(fin) {
    if (!st.tk) return;
    var b = { t: 'end', tk: st.tk, d: activeMs(), s: st.scr, cl: st.clicks.splice(0, 60) };
    // Web Vitals of the first page load: sent once, when the page is left or hidden
    if (fin && !V.sent && (V.lcp || V.ttfb)) { V.sent = 1; b.vt = { lcp: Math.round(V.lcp), cls: Math.round(V.cls * 1000), inp: Math.round(V.inp), ttfb: Math.round(V.ttfb) }; }
    post(b);
  }
  function pageview() {
    if (off) return;
    var path = location.pathname + location.search + location.hash;
    if (path === st.path) return;
    if (st.tk) { formsLeave(); flush(1); }
    recFlush(); R.on = 0; R.tk = ''; R.q = 0; R.ev = []; R.p0 = Date.now(); R.off = 0; R.la = 0;
    st.path = path; st.act = 0; st.t0 = Date.now(); st.scr = scrollPct();
    var now = new Date(), body = {
      t: 'pv', k: key, u: location.href, r: st.tk ? '' : d.referrer, ti: d.title, tk: st.tk,
      sw: screen.width, sh: screen.height, tp: navigator.maxTouchPoints || 0,
      tz: (w.Intl && Intl.DateTimeFormat().resolvedOptions().timeZone) || '', l: navigator.language || '',
      dw: now.getDay(), hr: now.getHours(), c: consent ? 1 : 0, g: navigator.globalPrivacyControl ? 1 : 0,
      pl: (d.documentElement.lang || '').slice(0, 5) // page language: multilingual sites on one URL get the survey translated
    };
    var vid = ls('us_vid');
    if (vid) body.v = vid;
    var own = ls('us_own');
    if (own) body.o = own;
    post(body, function (j) {
      st.tk = j.tk || ''; st.mode = j.m; st.ck = j.ck; st.er = j.er || [];
      if (j.rp === 1 && st.tk) { R.on = 1; R.tk = st.tk; R.left = j.rpl > 0 ? j.rpl : 600000; R.off = Date.now() - R.p0; R.la = 0; rec('r', w.innerWidth, w.innerHeight); rec('s', Math.round(w.scrollY || 0)); }
      if (j.m === 'full') { if (!ls('us_vid')) ls('us_vid', rnd()); }
      else if (vid) ls('us_vid', null); // mode no longer allows an ID: remove it
      while (q.length) run.apply(null, q.shift());
      if (j.sv) survey(j.sv);
      if (om && om[1] !== '0' && j.own) { ownNote(); om = null; }
    });
  }
  function ownNote() { // confirmation after opening the link from the dashboard
    var n = d.createElement('div');
    n.textContent = /^de/i.test(navigator.language || '') ? 'UserSpy: Deine eigenen Besuche auf dieser Webseite werden nicht mitgezählt.' : 'UserSpy: your own visits on this website are not counted.';
    n.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483647;background:#0b1220;color:#fff;font:14px/1.4 system-ui,sans-serif;padding:10px 16px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.3);max-width:90vw';
    (d.body || d.documentElement).appendChild(n);
    setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 5000);
  }
  function rnd() {
    var a = new Uint8Array(16); (w.crypto || w.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function sel(el) {
    var out = [], n = el, i = 0;
    while (n && n.nodeType === 1 && i < 4 && n !== d.body) {
      var p = n.tagName.toLowerCase();
      if (n.id && !/\d{3,}/.test(n.id)) { out.unshift(p + '#' + n.id); break; }
      var c = (typeof n.className === 'string' ? n.className : '').trim().split(/\s+/).filter(function (x) { return x && !/\d{3,}|:/.test(x); }).slice(0, 2);
      out.unshift(p + (c.length ? '.' + c.join('.') : ''));
      n = n.parentElement; i++;
    }
    return out.join('>').slice(0, 200);
  }
  function interactive(el) {
    var n = el;
    for (var i = 0; n && i < 6; i++, n = n.parentElement) {
      if (n.nodeType !== 1) continue;
      if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY|VIDEO|AUDIO)$/.test(n.tagName) || n.hasAttribute('onclick') || n.getAttribute('role') === 'button' || n.isContentEditable) return n;
      try { if (w.getComputedStyle(n).cursor === 'pointer') return n; } catch (e) {}
    }
    return null;
  }
  function onClick(e) {
    if (off || !st.tk) return;
    var el = e.target; if (!el || el.nodeType !== 1) return;
    rec('c', Math.round(e.clientX), Math.round(e.clientY));
    // only copy the numbers now; the analysis runs later in idle time
    var c = { target: el, pageX: e.pageX, pageY: e.pageY, clientX: e.clientX, t: Date.now(), vw: w.innerWidth };
    idle(function () { handleClick(c); });
  }
  function handleClick(e) {
    var el = e.target, act = interactive(el), now = e.t;
    var a = el.closest ? el.closest('a[href]') : null;
    if (a && a.hostname && a.hostname !== location.hostname && /^https?:/.test(a.protocol)) run('event', 'Outbound', { url: a.hostname + a.pathname });
    else if (a && /\.(pdf|zip|docx?|xlsx?|pptx?|csv|mp3|mp4|dmg|exe)$/i.test(a.pathname)) run('event', 'Download', { file: a.pathname.split('/').pop() });
    else if (a && /^tel:/i.test(a.href)) run('event', 'Phone');
    else if (a && /^mailto:/i.test(a.href)) run('event', 'Email');
    // own events without code: data-userspy-event="Name" on any element, or click rules from the dashboard (CSS selector)
    var de = el.closest ? el.closest('[data-userspy-event]') : null;
    if (de) run('event', de.getAttribute('data-userspy-event'));
    for (var i = 0; i < st.er.length; i++) {
      try { if (el.closest(st.er[i][0])) run('event', st.er[i][1]); } catch (x) {}
    }
    if (!st.ck) return;
    st.last = st.last.filter(function (c) { return now - c.t < 800 && Math.abs(c.x - e.pageX) < 30 && Math.abs(c.y - e.pageY) < 30; });
    st.last.push({ t: now, x: e.pageX, y: e.pageY });
    var tgt = act || el, lbl = '';
    if (act && /^(A|BUTTON)$/.test(act.tagName)) lbl = (act.innerText || act.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    st.clicks.push({ x: Math.round(e.clientX / e.vw * 1000), y: Math.round(e.pageY), w: e.vw, s: sel(tgt), l: lbl, r: st.last.length >= 3 ? 1 : 0, dd: act ? 0 : 1 });
    if (st.clicks.length >= 40) flush();
  }
  // ---------- on-site survey (defined in the dashboard; shown in its own shadow DOM, the page's CSS cannot touch it) ----------
  var svOpen = 0;
  function survey(sv) {
    if (svOpen || !sv || !sv.q || !sv.q.length || !d.body || !d.body.attachShadow) return;
    var dk = 'us_sv_' + sv.id, last = +ls(dk) || 0;
    if (last && (!sv.a || Date.now() - last < sv.a * 864e5)) return;
    var narrow = w.matchMedia && w.matchMedia('(max-width: 800px)').matches;
    if ((sv.v === 'mobile' && !narrow) || (sv.v === 'desktop' && narrow)) return;
    var sk = 'us_svp_' + sv.id, roll = null;
    try { roll = w.sessionStorage.getItem(sk); if (roll === null) { roll = Math.random() * 100 < sv.p ? '1' : '0'; w.sessionStorage.setItem(sk, roll); } } catch (e) { roll = '1'; }
    if (roll !== '1') return;
    var shown = 0, fire = function () { if (shown) return; shown = 1; cleanup(); showSurvey(sv, dk); };
    var tm = 0, onScr = null, onOut = null;
    var cleanup = function () { clearTimeout(tm); if (onScr) w.removeEventListener('scroll', onScr); if (onOut) d.removeEventListener('mouseout', onOut); };
    if (sv.w === 'scroll') { onScr = function () { if (scrollPct() >= sv.s) fire(); }; w.addEventListener('scroll', onScr, { passive: true }); }
    else if (sv.w === 'exit' && !narrow) { onOut = function (e) { if (!e.relatedTarget && e.clientY <= 0) fire(); }; d.addEventListener('mouseout', onOut); }
    else tm = setTimeout(fire, (sv.w === 'exit' ? 20 : sv.d) * 1000); // no mouse on phones: "exit" falls back to 20 seconds
  }
  function showSurvey(sv, dk) {
    svOpen = 1;
    var de = /^de/i.test(d.documentElement.lang || navigator.language || '');
    var T = de ? { send: 'Senden', skip: 'Überspringen', close: 'Schließen', thanks: 'Vielen Dank für dein Feedback!', lo: 'Unwahrscheinlich', hi: 'Sehr wahrscheinlich', ph: 'Deine Antwort …' }
               : { send: 'Send', skip: 'Skip', close: 'Close', thanks: 'Thank you for your feedback!', lo: 'Not likely', hi: 'Very likely', ph: 'Your answer …' };
    if (sv.ui) for (var uk in sv.ui) if (sv.ui[uk]) T[uk] = sv.ui[uk]; // translated by UserSpy into the page language
    var col = /^#[0-9a-f]{6}$/i.test(sv.c) ? sv.c : '#0d9e82', ci = parseInt(col.slice(1), 16), fg = ((ci >> 16) * 299 + ((ci >> 8) & 255) * 587 + (ci & 255) * 114) / 1000 > 165 ? '#1b2333' : '#fff', resp = rnd().slice(0, 16), qi = 0;
    var host = d.createElement('div');
    host.style.cssText = 'position:fixed;z-index:2147483000;bottom:16px;' + (sv.pos === 'bl' ? 'left' : 'right') + ':16px;';
    var root = host.attachShadow({ mode: 'open' });
    var css = ':host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
      '.c{width:340px;max-width:calc(100vw - 32px);background:#fff;color:#1b2333;border-radius:14px;box-shadow:0 12px 40px rgba(10,20,40,.22);padding:18px 18px 16px;position:relative;animation:in .25s ease}' +
      '@keyframes in{from{transform:translateY(12px);opacity:0}}' +
      '.x{position:absolute;top:8px;right:8px;width:30px;height:30px;border:0;background:none;font-size:20px;line-height:1;color:#6b7385;cursor:pointer;border-radius:8px}.x:hover{background:#f1f3f7}' +
      '.q{font-size:15px;font-weight:600;line-height:1.4;margin:0 28px 12px 0}' +
      '.row{display:flex;flex-wrap:wrap;gap:5px}.row.g{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px}.n{min-width:0;padding:0;height:34px;border:1px solid #d6dae3;background:#fff;border-radius:7px;font-size:13px;cursor:pointer;color:#1b2333}' +
      '.n:hover,.o:hover{border-color:' + col + ';background:' + col + '14}.lh{display:flex;justify-content:space-between;font-size:11px;color:#6b7385;margin-top:5px}' +
      '.st{font-size:30px;line-height:1;border:0;background:none;cursor:pointer;color:#c9ced8;padding:0 3px}.st.on{color:#f5a623}' +
      '.o{display:block;width:100%;text-align:left;padding:9px 12px;margin-bottom:6px;border:1px solid #d6dae3;background:#fff;border-radius:9px;font-size:14px;cursor:pointer;color:#1b2333}' +
      'textarea{width:100%;min-height:80px;border:1px solid #d6dae3;border-radius:9px;padding:9px;font-size:14px;resize:vertical;color:#1b2333}textarea:focus{outline:2px solid ' + col + ';border-color:transparent}' +
      '.b{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}.s{background:' + col + ';color:' + fg + ';border:0;border-radius:9px;padding:8px 16px;font-size:14px;font-weight:600;cursor:pointer}.k{background:none;border:0;color:#6b7385;font-size:13px;cursor:pointer}' +
      '.p{display:flex;gap:4px;margin-top:12px}.p i{height:3px;flex:1;border-radius:2px;background:#e4e7ee}.p i.on{background:' + col + '}.t{font-size:15px;font-weight:600;text-align:center;padding:10px 0}';
    root.innerHTML = '<div class="c" role="dialog" aria-live="polite"><button class="x" type="button">×</button><div class="body"></div><div class="p"></div></div>';
    // styles as a constructed stylesheet: allowed even where the page forbids inline <style> (CSP style-src 'self')
    var styled = 0;
    try { if ('adoptedStyleSheets' in root && w.CSSStyleSheet) { var sh = new CSSStyleSheet(); sh.replaceSync(css); root.adoptedStyleSheets = [sh]; styled = 1; } } catch (e) { }
    if (!styled) { var se = d.createElement('style'); se.textContent = css; root.insertBefore(se, root.firstChild); }
    var body = root.querySelector('.body'), prog = root.querySelector('.p'), x = root.querySelector('.x');
    x.setAttribute('aria-label', T.close); x.title = T.close;
    var done = function (closed) {
      ls(dk, String(Date.now()));
      if (closed) post({ t: 'svs', tk: st.tk, id: sv.id, a: 'closed' });
      if (host.parentNode) host.parentNode.removeChild(host);
      svOpen = 0;
    };
    x.addEventListener('click', function () { done(qi === 0); });
    var answer = function (v, txt) { post({ t: 'sva', tk: st.tk, id: sv.id, r: resp, q: qi, v: v, x: txt, ln: sv.ln || (d.documentElement.lang || '').slice(0, 2) }); next(); };
    var next = function () {
      qi++;
      if (qi < sv.q.length) return render();
      body.innerHTML = '<div class="t"></div>'; body.firstChild.textContent = sv.th || T.thanks; prog.innerHTML = '';
      ls(dk, String(Date.now()));
      setTimeout(function () { done(false); }, 3500);
    };
    var btn = function (cls, label, fn) { var b = d.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.addEventListener('click', fn); return b; };
    var render = function () {
      var q = sv.q[qi], h = d.createElement('div');
      h.className = 'q'; h.textContent = q.q;
      body.innerHTML = ''; body.appendChild(h);
      var row = d.createElement('div'); row.className = 'row';
      if (q.t === 'nps') {
        row.className = 'row g';
        for (var i = 0; i <= 10; i++) (function (v) { row.appendChild(btn('n', String(v), function () { answer(v); })); })(i);
        body.appendChild(row);
        var lh = d.createElement('div'); lh.className = 'lh'; lh.innerHTML = '<span></span><span></span>'; lh.firstChild.textContent = T.lo; lh.lastChild.textContent = T.hi; body.appendChild(lh);
      } else if (q.t === 'rating') {
        for (var r = 1; r <= 5; r++) (function (v) {
          var b = btn('st', '★', function () { answer(v); }); b.setAttribute('aria-label', v + ' / 5');
          b.addEventListener('mouseenter', function () { row.querySelectorAll('.st').forEach(function (s, k) { s.classList.toggle('on', k < v); }); });
          row.appendChild(b);
        })(r);
        row.addEventListener('mouseleave', function () { row.querySelectorAll('.st').forEach(function (s) { s.classList.remove('on'); }); });
        body.appendChild(row);
      } else if (q.t === 'choice') {
        (q.o || []).forEach(function (o, k) { body.appendChild(btn('o', o, function () { answer(k); })); });
      } else {
        var ta = d.createElement('textarea'); ta.maxLength = 1000; ta.placeholder = T.ph; body.appendChild(ta);
        var bb = d.createElement('div'); bb.className = 'b';
        bb.appendChild(btn('k', T.skip, next));
        bb.appendChild(btn('s', T.send, function () { if (ta.value.trim()) answer('', ta.value.trim()); else next(); }));
        body.appendChild(bb);
        setTimeout(function () { try { ta.focus({ preventScroll: true }); } catch (e) { } }, 50);
      }
      prog.innerHTML = sv.q.length > 1 ? sv.q.map(function (_, k) { return '<i' + (k <= qi ? ' class="on"' : '') + '></i>'; }).join('') : '';
    };
    render();
    d.body.appendChild(host);
    post({ t: 'svs', tk: st.tk, id: sv.id, a: 'shown' });
  }
  function run(cmd, a, b) {
    if (cmd === 'consent') { consent = !!a; ls('us_consent', consent ? '1' : null); if (!consent) ls('us_vid', null); return; }
    // revenue: userspy('revenue', 49.90, { order: 'A-1001', currency: 'EUR' }) – counted as the event "Purchase" with a value
    if (cmd === 'revenue') { var rv = parseFloat(a); if (rv > 0) run('event', 'Purchase', Object.assign({}, b && typeof b === 'object' ? b : {}, { value: Math.round(rv * 100) / 100 })); return; }
    if (cmd === 'event') {
      if (!st.tk) { q.push([cmd, a, b]); return; }
      var pr = b && typeof b === 'object' ? b : undefined, val = pr ? parseFloat(pr.value != null ? pr.value : pr.revenue) : 0;
      post({ t: 'ev', tk: st.tk, n: String(a || '').slice(0, 64), p: pr, v: val > 0 ? val : undefined });
      return;
    }
    if (cmd === 'pageview') { st.path = ''; pageview(); }
  }

  w.userspy = function () { run.apply(null, arguments); };
  if (off) return;

  var hp = history.pushState, hr = history.replaceState;
  history.pushState = function () { var r = hp.apply(this, arguments); setTimeout(pageview, 0); return r; };
  history.replaceState = function () { var r = hr.apply(this, arguments); setTimeout(pageview, 0); return r; };
  w.addEventListener('popstate', pageview);
  w.addEventListener('hashchange', function () { if (/^#\//.test(location.hash)) pageview(); });
  var scrollQueued = false;
  w.addEventListener('scroll', function () {
    if (scrollQueued) return;
    scrollQueued = true;
    setTimeout(function () { scrollQueued = false; var p = scrollPct(); if (p > st.scr) st.scr = p; }, 300);
  }, { passive: true });
  d.addEventListener('click', onClick, { capture: true, passive: true });
  // form sent: only which form (id, name or target path) – never what was typed
  d.addEventListener('submit', function (e) {
    var fm = e.target; if (!fm || fm.tagName !== 'FORM' || fm.hasAttribute('data-userspy-ignore')) return;
    var act = ''; try { act = new URL(fm.getAttribute('action') || location.href, location.href).pathname; } catch (x) {}
    run('event', 'Form', { form: (fm.id || fm.getAttribute('name') || act).slice(0, 80) });
  }, { capture: true, passive: true });
  // recording listeners: cheap, throttled, passive
  // throttled, but the end position of every movement is always kept (trailing timer)
  var mvT = 0, scT = 0;
  w.addEventListener('pointermove', function (e) {
    if (!R.on) return;
    var now = Date.now(), x = Math.round(e.clientX), y = Math.round(e.clientY), k = e.pointerType === 'touch' ? 'f' : 'm';
    if (Math.abs(x - R.mx) < 2 && Math.abs(y - R.my) < 2) return;
    clearTimeout(mvT);
    if (now - R.lm < 50) { mvT = setTimeout(function () { R.lm = Date.now(); R.mx = x; R.my = y; rec(k, x, y); }, 60); return; }
    R.lm = now; R.mx = x; R.my = y;
    rec(k, x, y);
  }, { passive: true, capture: true });
  w.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') rec('d', Math.round(e.clientX), Math.round(e.clientY)); }, { passive: true, capture: true });
  w.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') rec('u', Math.round(e.clientX), Math.round(e.clientY)); }, { passive: true, capture: true });
  w.addEventListener('scroll', function () {
    if (!R.on) return;
    var now = Date.now();
    clearTimeout(scT);
    if (now - R.ls < 100) { scT = setTimeout(function () { R.ls = Date.now(); rec('s', Math.round(w.scrollY || w.pageYOffset || 0)); }, 120); return; }
    R.ls = now; rec('s', Math.round(w.scrollY || w.pageYOffset || 0));
  }, { passive: true });
  w.addEventListener('resize', function () { rec('r', w.innerWidth, w.innerHeight); }, { passive: true });
  // "is typing" marker only – the key or text is never read
  d.addEventListener('input', function () { var now = Date.now(); if (R.on && now - R.lk > 1000) { R.lk = now; rec('k'); } }, { passive: true, capture: true });
  setInterval(function () { if (R.on && R.ev.length) recFlush(); }, 5000);
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) { st.act = activeMs(); st.vis = false; rec('v', 1); formsLeave(); flush(1); recFlush(); }
    else { st.vis = true; st.t0 = Date.now(); rec('v', 0); }
  });
  w.addEventListener('pagehide', function () { formsLeave(); flush(1); recFlush(); });
  setInterval(function () { if (!d.hidden && st.tk) flush(); }, 30000);


  // ---------- JavaScript errors (message, file and line only – never page content) ----------
  var errSeen = {}, errN = 0;
  function jsErr(msg, src, line) {
    msg = String(msg || '').replace(/\s+/g, ' ').slice(0, 300);
    if (!msg || /^Script error\.?$/i.test(msg) || errN >= 10) return;
    src = String(src || '').split(/[?#]/)[0].slice(0, 300);
    var k = msg + '|' + src + '|' + line;
    if (errSeen[k]) return;
    errSeen[k] = 1; errN++;
    var send = function () { if (st.tk) post({ t: 'err', tk: st.tk, m: msg, s: src, l: +line || 0 }); else setTimeout(send, 1500); };
    idle(send);
  }
  w.addEventListener('error', function (e) { if (e && e.message) jsErr(e.message, e.filename, e.lineno); }, true);
  w.addEventListener('unhandledrejection', function (e) { var r = e && e.reason; jsErr('Unhandled promise: ' + (r && r.message ? r.message : String(r)), r && r.fileName, 0); });

  // ---------- Core Web Vitals (LCP, CLS, INP, TTFB) via the browser's own measurements ----------
  try {
    var nav = w.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav) V.ttfb = Math.max(0, nav.responseStart);
    if (w.PerformanceObserver) {
      var po = function (type, fn, opt) { try { new PerformanceObserver(function (l) { l.getEntries().forEach(fn); }).observe(Object.assign({ type: type, buffered: true }, opt || {})); } catch (x) {} };
      po('largest-contentful-paint', function (en) { V.lcp = en.startTime; });
      po('layout-shift', function (en) { if (!en.hadRecentInput) V.cls += en.value; });
      po('event', function (en) { if (en.interactionId && en.duration > V.inp) V.inp = en.duration; }, { durationThreshold: 40 });
    }
  } catch (x) {}

  // ---------- form analytics: per field only times and counters (focus, hesitation, corrections, left empty) – never the text ----------
  var F = {};
  function fKey(fm) { var a = ''; try { a = new URL(fm.getAttribute('action') || location.href, location.href).pathname; } catch (x) {} return (fm.id || fm.getAttribute('name') || a || 'form').slice(0, 80); }
  function fName(el, fm) {
    var n = el.getAttribute('name') || el.id || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '';
    if (!n) n = (el.type || el.tagName).toLowerCase() + '-' + (Array.prototype.indexOf.call(fm.elements, el) + 1);
    return n.replace(/\[\]$/, '').slice(0, 80);
  }
  function fField(e) {
    var el = e.target;
    if (!el || !el.form || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || /^(hidden|submit|button|image|reset)$/.test(el.type) || el.form.hasAttribute('data-userspy-ignore')) return null;
    var fm = el.form, k = fKey(fm);
    var f = F[k] || (F[k] = { k: k, t0: Date.now(), f: {}, o: 0, last: '', sent: 0 });
    var n = fName(el, fm);
    return { f: f, x: f.f[n] || (f.f[n] = { p: ++f.o, n: n, foc: 0, hes: 0, tm: 0, c: 0, b: 0, typed: 0 }), el: el };
  }
  d.addEventListener('focusin', function (e) { var r = fField(e); if (!r) return; r.x.foc = Date.now(); r.x.typed = 0; r.f.last = r.x.n; }, { capture: true, passive: true });
  d.addEventListener('input', function (e) {
    var r = fField(e); if (!r || !r.x.foc) return;
    if (!r.x.typed) { r.x.typed = 1; r.x.hes += Date.now() - r.x.foc; }
    if (e.inputType && /^delete/.test(e.inputType)) r.x.c++;
  }, { capture: true, passive: true });
  d.addEventListener('focusout', function (e) {
    var r = fField(e); if (!r || !r.x.foc) return;
    r.x.tm += Date.now() - r.x.foc; r.x.foc = 0;
    var el = r.el, empty = el.type === 'checkbox' || el.type === 'radio' ? !el.checked : !(el.value && el.value.length);
    r.x.b = empty ? 1 : 0;
  }, { capture: true, passive: true });
  function formSend(f, sub) {
    if (f.sent || !st.tk) return;
    f.sent = 1;
    var list = [];
    for (var n in f.f) { var x = f.f[n]; list.push([x.n, x.p, Math.min(600000, x.hes), Math.min(600000, x.tm), x.c, x.b]); if (list.length >= 40) break; }
    if (list.length) post({ t: 'fm', tk: st.tk, k: f.k, s: sub ? 1 : 0, d: Math.min(3600000, Date.now() - f.t0), lf: sub ? '' : f.last, f: list });
  }
  function formsLeave() { for (var k in F) formSend(F[k], 0); F = {}; }
  d.addEventListener('submit', function (e) { var fm = e.target; if (fm && fm.tagName === 'FORM' && F[fKey(fm)]) { formSend(F[fKey(fm)], 1); delete F[fKey(fm)]; } }, { capture: true, passive: true });

  // consent from common banners via a custom event: document.dispatchEvent(new CustomEvent('userspy:consent', {detail: true}))
  d.addEventListener('userspy:consent', function (e) { run('consent', e.detail !== false); });

  // first page view after the page has finished loading, in idle time
  var start = function () { idle(pageview); };
  if (d.readyState === 'complete') start(); else w.addEventListener('load', start);
})(window, document);
