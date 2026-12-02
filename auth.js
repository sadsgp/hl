'use strict';
(function () {
  const authKey = 'housing-demo-auth-v75';
  const accessKey = 'housing-demo-access-v182';
  const restrictedPages = new Set(['erd.html', 'acceptance.html', 'fields.html']);
  const limitedIndexPages = new Set([
    'prototype.html', 'forms.html', 'quick-test.html', 'bpmn.html'
  ]);
  function targetPage(link) {
    return new URL(link.getAttribute('href'), location.href).pathname.split('/').pop();
  }
  function applyVisibility(access) {
    if (location.pathname.split('/').pop() !== 'index.html') return;
    if (!document.getElementById('limited-card-style')) {
      const style = document.createElement('style');
      style.id = 'limited-card-style';
      style.textContent = '.landing-tab-list a.project-link.access-locked{position:relative!important;overflow:hidden;cursor:not-allowed;isolation:isolate}.access-locked>*{filter:blur(3px);opacity:.45;pointer-events:none}.landing-tab-list a.project-link.access-locked::after{content:"📝";position:absolute;inset:0;display:grid;place-items:center;padding-bottom:26px;font-size:34px;line-height:1;background:#eef2ff55;z-index:5}.landing-tab-list a.project-link.access-locked::before{content:"در دست تدوین";position:absolute;inset:auto auto auto 50%;top:calc(50% + 8px);transform:translateX(-50%);white-space:nowrap;border-radius:8px;padding:2px 9px;background:#fff;color:#334155;font-size:14px;font-weight:700;line-height:1.6;z-index:6}';
      document.head.append(style);
    }
    document.querySelectorAll('.landing-tab-list a.project-link').forEach(function (link) {
      const locked = access !== 'full' && restrictedPages.has(targetPage(link));
      const hide = access === 'limited' && !limitedIndexPages.has(targetPage(link));
      link.hidden = hide;
      if (hide) link.style.setProperty('display', 'none', 'important');
      else link.style.removeProperty('display');
      link.classList.toggle('access-locked', locked);
      if (locked) {
        link.setAttribute('aria-disabled', 'true');
        link.setAttribute('aria-label', link.textContent.trim() + ' — در دست تدوین');
        link.title = 'در دست تدوین';
      } else {
        link.removeAttribute('aria-disabled');
        link.removeAttribute('aria-label');
        link.removeAttribute('title');
      }
      if (!link.dataset.lockHandler) {
        link.addEventListener('click', function (event) {
          if (link.classList.contains('access-locked')) { event.preventDefault(); event.stopImmediatePropagation(); }
        }, true);
        link.dataset.lockHandler = 'true';
      }
    });
  }
  function setupPageChrome() {
    if (!document.getElementById('housing-page-chrome')) {
      const style = document.createElement('style');
      style.id = 'housing-page-chrome';
      style.textContent = `#logout-button{background:#c62828!important;color:white!important;border-color:#a51e1e!important}#logout-button:hover{background:#a51e1e!important}#logout-button:focus-visible{outline:3px solid #ef9a9a;outline-offset:3px}.shell>.project-credit{text-align:center;margin:40px 0 20px;padding:22px 16px;border-top:1px solid #cbd5e1;color:#334155;font-size:15px;font-weight:700;line-height:2;background:#f1f5f9;border-radius:0 0 16px 16px}.project-credit .release-line{font-size:11px;line-height:1.8;margin-top:8px;color:#64748b}`;
      document.head.append(style);
    }
    const cardPages = new Set(['index.html','prototype.html','bpmn.html','erd.html','forms.html','fields.html','project-analysis.html','developer-analysis.html','quick-test.html','acceptance.html']);
    const host = cardPages.has(location.pathname.split('/').pop() || 'index.html') && document.querySelector('body > main.landing');
    if (host && !host.querySelector('footer.project-credit')) {
      const footer = document.createElement('footer');
      footer.className = 'project-credit';
      footer.innerHTML = '<div dir="ltr" lang="en">Powered by Alireza Mokhtari | © 2026</div><div class="release-line" dir="rtl">آخرین به‌روزرسانی: نسخهٔ ۴۲۰ · <bdi dir="ltr">۱۴۰۵/۰۹/۱۱</bdi></div>';
      host.append(footer);
    }
  }
  function setupNavigation() {
    setupPageChrome();
    const aside = document.querySelector('aside');
    const home = aside?.querySelector('a.nav[href="index.html"]');
    if (home) aside.insertBefore(home, aside.querySelector('.nav'));
    if (document.getElementById('logout-button')) return;
    const button = document.createElement('button');
    button.type = 'button'; button.id = 'logout-button'; button.textContent = 'خروج';
    if (aside && home) {
      button.className = 'nav'; aside.insertBefore(button, aside.querySelector('.sidefoot'));
    } else {
      const row = document.querySelector('.home-return-row') || document.querySelector('main') || document.body;
      button.className = 'home-return-link'; button.style.cssText = 'cursor:pointer;margin-inline:8px;font:inherit;align-self:center';
      const back = row.querySelector('.home-return-link');
      if (back) back.after(button); else row.prepend(button);
    }
    button.addEventListener('click', function () {
      sessionStorage.removeItem(authKey); sessionStorage.removeItem(accessKey); location.replace('start.html');
    });
  }
  function check() {
    let authenticated = false;
    let access = null;
    try {
      authenticated = sessionStorage.getItem(authKey) === 'authenticated';
      access = sessionStorage.getItem(accessKey);
    } catch (e) {}
    if (!authenticated || !['full', 'limited'].includes(access)) {
      document.documentElement.style.visibility = 'hidden';
      location.replace('start.html');
      return;
    }
    if (access === 'limited' && restrictedPages.has(location.pathname.split('/').pop())) {
      document.documentElement.style.visibility = 'hidden';
      location.replace('index.html');
      return;
    }
    applyVisibility(access);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { applyVisibility(access); setupNavigation(); }, { once: true });
    } else setupNavigation();
    document.getElementById('auth-cloak')?.remove();
    document.documentElement.style.visibility = '';
  }
  check();
  window.addEventListener('pageshow', check);
})();
